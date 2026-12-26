import { test } from "node:test";
import assert from "node:assert/strict";
import { memoryStore } from "../netlify/editor/store.mjs";
import { invitationHandler } from "../netlify/functions/invitations.mjs";
import dashboard, { createRsvpHandler } from "../netlify/functions/rsvp-responses.mjs";

const origin = "https://wedding.example";
const guests = [
  { id: "1", name: "Example One", party: [{ name: "Example Two" }, { name: "" }] },
  { id: "2", name: "Example Three", party: [] },
];
const initial = { action: "save", version: "empty", guests };
const options = { rsvp_open: true, meal_options: [{ value: "meal" }], extra_questions: { afterparty_show: true } };
const yes = { attending: "yes", afterparty: "maybe", meal: "meal" };
const no = { attending: "no" };
const reply = (code, people, revision = "new") => ({ action: "reply", code, people, revision, email: "test@example.com" });

function request(input, from = origin) {
  return new Request(origin + "/api/invitations", { method: "POST",
    headers: { origin: from, "content-type": "application/json" }, body: JSON.stringify(input) });
}
async function fixture() {
  const store = memoryStore();
  const call = (input, overrides = {}) => invitationHandler({ store, options, signedIn: () => true, ...overrides })(
    request(input), { deploy: { context: "production" } });
  assert.equal((await call(initial)).status, 200);
  const book = await store.get("book");
  const [one, two] = book.guests.map(g => g.code);
  assert.notEqual(one, two);
  return { one, two, call, store, book };
}

test("preview, cross-origin and signed-out saves never touch the book", async () => {
  const handler = invitationHandler({ signedIn: () => false });
  const context = { deploy: { context: "deploy-preview" } };
  assert.equal((await handler(request(initial), context)).status, 403);
  assert.equal((await dashboard(new Request(origin), context)).status, 403);
  context.deploy.context = "production";
  assert.equal((await handler(request(initial, "https://other.example"), context)).status, 403);
  assert.equal((await handler(request(initial), context)).status, 401);
});

test("closed RSVPs reject both actions and a valid code returns just one party when open", async () => {
  const { one, call } = await fixture();
  const lookup = { action: "lookup", code: one.toLowerCase().replaceAll("-", " ") };
  for (const action of [lookup, reply(one, [no, no, no])]) {
    assert.equal((await call(action, { options: { rsvp_open: false } })).status, 403);
  }
  assert.equal((await call({ ...lookup, code: "1" })).status, 404);
  const result = await call(lookup);
  assert.match(result.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await result.json(), { names: ["Example One", "Example Two", ""], revision: "new" });
});

test("one answer per person, no extra seats, valid menu and an explicit name for an accepted plus one", async () => {
  const { one, call, store } = await fixture();
  for (const people of [[yes], [yes, no, no, no], [yes, {}, no], [yes, no, yes],
    [{ ...yes, meal: "missing" }, no, no], [{ ...yes, afterparty: "" }, no, no]]) {
    assert.equal((await call(reply(one, people))).status, 400);
  }
  assert.equal((await store.get("book")).submissions.length, 0);
  assert.equal((await call(reply(one, [no, { ...yes, name: "Override" }, no]))).status, 200);
  const { data } = (await store.get("book")).submissions[0];
  assert.equal(data.party_size, "1");
  assert.equal(data.guest_1_name, "Example Two");
  assert.equal(data.guest_1_meal, "meal");
  assert.equal(data.guest_2_attending, "no");
  assert.equal(data.meal, undefined);
});

test("concurrent replies persist, stale updates fail and guests can intentionally revise", async () => {
  const { one, two, call, store, book } = await fixture();
  const first = reply(one, [yes, no, { ...yes, name: "Another Example" }]);
  const results = await Promise.all([call(first), call(reply(two, [yes])), call(first)]);
  assert.deepEqual(results.map(r => r.status), [200, 200, 409]);
  const { revision, ...visible } = await (await call({ action: "lookup", code: one })).json();
  assert.deepEqual(visible, { names: ["Example One", "Example Two", ""] });
  assert.equal((await call(reply(one, [no, no, no], revision))).status, 200);
  const current = await store.get("book");
  assert.deepEqual(current.submissions.map(s => s.data.party_size), ["2", "1", "0"]);
  assert.equal((await call({ ...initial, version: book.version, guests: [] })).status, 409);
});

test("concurrent admin edits fail safely, unchanged codes survive, changed invitations get new codes", async () => {
  const { one, two, call, book, store } = await fixture();
  assert.equal((await call(initial)).status, 409);
  const changed = { ...initial, version: book.version, guests: [guests[0], { ...guests[1], name: "Updated Example" }] };
  assert.equal((await call(changed)).status, 200);
  const updated = await store.get("book");
  assert.equal(updated.guests[0].code, one);
  assert.notEqual(updated.guests[1].code, two);
  assert.equal((await call({ action: "lookup", code: two })).status, 404);
});

test("authenticated dashboard combines historical and private replies, and can work without Forms", async () => {
  const { two, call, store } = await fixture();
  await call(reply(two, [no]));
  const deps = { sessionApi: { hasSession: () => true }, now: Date.now, loadBook: () => store.get("book"),
    fetchSubmissions: async () => ({ submissions: [{ id: "old" }] }) };
  for (const connected of [true, false]) {
    const env = connected ? { NETLIFY_RSVP_TOKEN: "test" } : {};
    const result = await createRsvpHandler({ ...deps, env })(new Request(origin));
    const data = await result.json();
    assert.equal(data.submissions.length, connected ? 2 : 1);
    assert.equal(data.historyUnavailable, !connected);
    assert.equal(data.guests[1].code, two);
  }
});
