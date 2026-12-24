// RSVP responses for the admin dashboard (/admin/rsvps/).
//
// GET /api/rsvp-responses
//   Cookie: jp_admin=...   (set by the editor's sign-in at /admin/)
//
// Only someone signed in to the editor gets an answer. The
// submissions themselves are read from Netlify Forms with a Netlify personal
// access token kept in the NETLIFY_RSVP_TOKEN environment variable, so it never
// reaches the browser. See ADMIN-SETUP.md → "RSVP dashboard".
//
// Legacy Netlify Forms replies are read alongside the private invitation book.
import { readLedger } from "./invitations.mjs";
import * as sessionApi from "../editor/session.mjs";
import { siteIdFrom } from "../editor/site.mjs";

const SITE_ID = siteIdFrom(process.env);
const FORM_NAME = "rsvp";
const NETLIFY_API = "https://api.netlify.com/api/v1";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

async function netlify(path, token) {
  const res = await fetch(`${NETLIFY_API}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const err = new Error(`Netlify API ${path} → ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function fetchSubmissions(netlifyToken) {
  const forms = await netlify(`/sites/${SITE_ID}/forms`, netlifyToken);
  const form = forms.find((f) => f.name === FORM_NAME);
  if (!form) return { submissions: [], formId: null };

  const submissions = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await netlify(`/forms/${form.id}/submissions?per_page=100&page=${page}`, netlifyToken);
    submissions.push(...batch);
    if (batch.length < 100) break;
  }
  return {
    formId: form.id,
    // Only what the dashboard shows; Netlify's extra metadata (IP address,
    // user agent…) stays on the server.
    submissions: submissions.map((s) => ({
      id: s.id,
      number: s.number,
      created_at: s.created_at,
      data: Object.fromEntries(
        Object.entries(s.data || {}).filter(([k]) => !["ip", "user_agent", "referrer", "bot-field", "form-name"].includes(k)),
      ),
    })),
  };
}

const SAID = {
  notConnected: "The RSVP list isn't connected yet. Jeff can fix this — see the setup guide.",
  cantLoad: "I can't load the responses right now. Try again in a minute.",
};

// `log(event, fields)` records the cause by name only, never a message or a value.
// `loadGuests()` resolves to the guest list's entries.
export function createRsvpHandler({ sessionApi, env, now, fetchSubmissions: load, loadGuests = async () => [], loadBook, log = () => {} }) {
  return async (req) => {
    if (req.method !== "GET") return json(405, { error: "Method not allowed" });

    if (!sessionApi.hasSession(req.headers.get("cookie"), env, now())) {
      return json(401, { error: "Sign in to see RSVP responses.", signin: true });
    }

    const netlifyToken = env.NETLIFY_RSVP_TOKEN;
    if (!netlifyToken && !loadBook) {
      log("rsvp_setup", { missing: ["NETLIFY_RSVP_TOKEN"] });
      return json(500, { error: SAID.notConnected, setup: true });
    }

    try {
      if (loadBook) {
        const book = await loadBook();
        let history;
        try {
          if (netlifyToken) history = await load(netlifyToken);
        } catch {
          log("legacy_forms_unavailable", {});
        }
        return json(200, {
          formId: history?.formId ?? null, fetchedAt: new Date(now()).toISOString(),
          submissions: [...(history?.submissions || []), ...book.submissions],
          guests: book.guests, version: book.version, historyUnavailable: !history
        });
      }
      const { submissions, formId } = await load(netlifyToken);
      // Without the guest list the replies still show (as "not on the guest list"), so say so rather than fail.
      let guests = [];
      let guestsMissing = false;
      try {
        guests = await loadGuests();
        if (!Array.isArray(guests)) throw new TypeError("guest list is not a list");
      } catch (err) {
        guests = [];
        guestsMissing = true;
        log("rsvp_guests", { name: (err && err.name) || "Error" });
      }
      return json(200, { formId, fetchedAt: new Date(now()).toISOString(), submissions, guests, ...(guestsMissing ? { guestsMissing } : {}) });
    } catch (err) {
      // 401: the access key is wrong or has expired; 403: it cannot see this site.
      // Neither is fixed by trying again, so both get the setup answer.
      const rejected = Boolean(err && (err.status === 401 || err.status === 403));
      log("rsvp_error", { name: (err && err.name) || "Error", ...(Number.isInteger(err && err.status) ? { status: err.status } : {}) });
      return json(502, { error: rejected ? SAID.notConnected : SAID.cantLoad, setup: rejected });
    }
  };
}

export default async (req, context) => {
  if (context?.deploy?.context !== "production") return json(403, { error: "Open the dashboard on the live site." });
  return createRsvpHandler({
    sessionApi, env: process.env, now: () => Date.now(), fetchSubmissions, loadBook: readLedger,
    log: (event, fields) => console.error(JSON.stringify({ event, ...fields })),
  })(req);
};

export const config = { path: "/api/rsvp-responses" };
