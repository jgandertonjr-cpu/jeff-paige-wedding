// A single private wedding ledger. Conditional writes preserve simultaneous
// replies and the roster version prevents stale dashboard edits.
import { randomBytes, randomUUID } from "node:crypto";
import { blobStore } from "../editor/store.mjs";
import { hasSession } from "../editor/session.mjs";
import settings from "../../src/_data/rsvp.json" with { type: "json" };

export const ledger = blobStore("wedding-invitations");
export const readLedger = async () => (await ledger.get("book")) || { guests: [], version: "empty", submissions: [] };
const json = (status, body) => Response.json(body, { status, headers: {
  "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow"
} });
class Invalid extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
function field(value, max = 120, required = false) {
  const s = value ?? "";
  if (typeof s !== "string" || s.length > max || (required && !s.trim())) throw new Invalid("Check the names and required fields.");
  return s.trim();
}
function newCode() {
  // 80 random bits. No 0, 1, I or O on printed invitations.
  return Array.from(randomBytes(16), b => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[b & 31]).join("").match(/.{4}/g).join("-");
}
function saveRoster(book, input) {
  if (input.version !== book.version) throw new Invalid("The invitation list changed. Refresh and try again.", 409);
  if (!Array.isArray(input.guests) || input.guests.length > 500) throw new Invalid("Check the invitation list.");
  const previous = new Map(book.guests.map(g => [g.id, g]));
  const next = new Map();
  for (const g of input.guests) {
    const id = field(g?.id, 16, true);
    if (!/^\d+$/.test(id) || next.has(id) || !Array.isArray(g.party) || g.party.length > 11) {
      throw new Invalid("Use unique invitation numbers and up to 12 people on each invitation.");
    }
    const party = g.party.map(p => ({ name: field(p?.name) }));
    const name = field(g.name, 120, true);
    const old = previous.get(id);
    const unchanged = old && old.name === name && JSON.stringify(old.party) === JSON.stringify(party);
    next.set(id, unchanged ? old : { id, name, party, code: newCode() });
  }
  for (const { data } of book.submissions) {
    if (next.get(data.guest_id) !== previous.get(data.guest_id)) throw new Invalid("An invitation already has a response. Refresh the dashboard first.", 409);
  }
  return { ...book, guests: [...next.values()], version: randomUUID() };
}
function findInvitation(book, code) {
  const key = field(code, 48).toUpperCase().replace(/[\s-]/g, "");
  const guest = /^[2-9A-HJ-NP-Z]{16}$/.test(key) && book?.guests.find(g => g.code.replaceAll("-", "") === key);
  if (!guest) throw new Invalid("We couldn’t find that code. Check your invitation or email us.", 404);
  const latest = book.submissions.findLast(s => s.data.guest_id === guest.id);
  return { guest, revision: latest?.id || "new" };
}
function responseData(guest, input, options) {
  const people = [guest, ...guest.party];
  const answers = input.people;
  if (!Array.isArray(answers) || people.length !== answers.length) throw new Invalid("Please reply for everyone on your invitation.");
  const email = field(input.email, 254, true);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Invalid("Please check your email address.");
  const data = { guest_id: guest.id, email, reply_version: "2", note: field(input.note, 800) };
  const extra = options.extra_questions;
  let count = 0;
  people.forEach((person, i) => {
    const answer = answers[i];
    const prefix = i ? "guest_" + i + "_" : "";
    if (!["yes", "no"].includes(answer?.attending)) throw new Invalid("Please choose a response for each person.");
    const yes = answer.attending === "yes";
    data[prefix + "name"] = person.name || (yes ? field(answer.name, 120, true) : "Guest of their choice");
    data[prefix + "attending"] = answer.attending;
    if (!yes) return;
    count++;
    if (options.meal_options.length) {
      if (!options.meal_options.some(m => m.value === answer.meal)) throw new Invalid("Choose a meal for each attending guest.");
      data[prefix + "meal"] = answer.meal;
    }
    if (extra.afterparty_show) {
      if (!["yes", "no", "maybe"].includes(answer.afterparty)) throw new Invalid("Please answer the after party question.");
      data[prefix + "afterparty"] = answer.afterparty;
    }
  });
  data.party_size = String(count);
  if (count) {
    data.dietary_restrictions = field(input.dietary_restrictions, 800);
    data.song_request = field(input.song_request, 200);
    if (extra.wedding_song_show) data.wedding_song = field(input.wedding_song, 200);
  }
  return data;
}

export function invitationHandler({ store = ledger, options = settings, signedIn = req =>
  hasSession(req.headers.get("cookie"), process.env, Date.now()) } = {}) {
  return async (req, context) => {
    if (context?.deploy?.context !== "production") return json(403, { error: "Invitations are available on the live site only." });
    if (req.method !== "POST") return json(405, { error: "Use POST." });
    if (req.headers.get("origin") !== new URL(req.url).origin || !/^application\/json(;|$)/i.test(req.headers.get("content-type") || "")) {
      return json(403, { error: "Please reload this page." });
    }
    try {
      const raw = await req.text();
      if (raw.length > 1000000) throw new Invalid("That list is too large.");
      const input = JSON.parse(raw);
      if (input?.action === "save") {
        if (!signedIn(req)) return json(401, { error: "Please sign in again." });
        await store.update("book", current => saveRoster(current || { version: "empty", guests: [], submissions: [] }, input));
      } else {
        if (!options.rsvp_open) return json(403, { error: "RSVPs are closed." });
        if (input?.action === "lookup") {
          const { guest, revision } = findInvitation(await store.get("book"), input.code);
          return json(200, { names: [guest.name, ...guest.party.map(p => p.name)], revision });
        }
        if (input?.action !== "reply") throw new Invalid("Invalid request.");
        await store.update("book", book => {
          const { guest, revision } = findInvitation(book, input.code);
          if (input.revision !== revision) throw new Invalid("A reply has already been saved. Look up your invitation again to make changes.", 409);
          const data = responseData(guest, input, options);
          const entry = { id: randomUUID(), created_at: new Date().toISOString(), data };
          return { ...book, submissions: [...book.submissions, entry] };
        });
      }
      return json(200, { ok: true });
    } catch (err) {
      if (err instanceof Invalid) return json(err.status, { error: err.message });
      if (err instanceof SyntaxError) return json(400, { error: "Please check the request." });
      return json(503, { error: "Please try again in a minute or email us." });
    }
  };
}
export default invitationHandler();
export const config = { path: "/api/invitations" };
