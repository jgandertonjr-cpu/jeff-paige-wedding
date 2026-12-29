import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import schema from "../netlify/editor/schema.gen.mjs";
import { validateContent } from "../netlify/editor/validate.mjs";
import { buildIndex, search, applyLocal, checkLocal, locate } from "../src/admin/find.js";
import { pageOrder, previewTarget, combined, ceremony, roomReady } from "../src/admin/context.js";
import { coverage } from "../scripts/editor-coverage.mjs";

const data = Object.fromEntries(Object.entries(schema.files).map(([k, v]) => [k, JSON.parse(fs.readFileSync(v.path))]));
const index = buildIndex(schema, data);
const images = new Set(fs.readdirSync("src/images").map((name) => "/images/" + name));
test("each active setting has an editor control and changes the rendered site in at least one state", () => {
  const rows = coverage();
  assert.deepEqual(
    rows.filter((r) => !r.exception && !r.effects.length).map((r) => r.key),
    [],
  );
  const results = (k) => rows.find((r) => r.key === k).effects;
  assert.ok(results("site/calendar/pending_note").includes("Calendar"));
  assert.ok(results("site/labels/copied").includes("Guest script"));
  assert.ok(results("story/events/*/proposal").includes("Travel & Stay"));
  assert.ok(results("rsvp/form_intro/label").includes("Home"));
  assert.ok(results("home/hero/focus").includes("Home"));
});
test("search gives the intended field first and never offers a retired control", () => {
  for (const [query, key] of Object.entries({
    "cover photo": "home/hero/photo",
    bridge: "home/welcome/illustration",
    "river walk": "travel/walk/text",
    "hotel deadline": "travel/room_block/deadline",
    "hotel booking link": "travel/room_block/booking_url",
    "ceremony time": "details" + ceremony(data).row,
    parking:
      "details/ceremony/items/" +
      data.details.ceremony.items.findIndex((item) => /parking/i.test(item.label)) +
      "/value",
  })) {
    const e = search(index, query)[0];
    assert.equal(e.file + e.path, key, query);
  }
  assert.ok(!index.some((e) => e.field.preserved || e.field.type === "hidden"));
});
test("page links, schedule pairing, and preview destinations follow draft order", () => {
  const d = structuredClone(data);
  d.nav.essentials.reverse();
  assert.equal(pageOrder(d)[1], d.nav.essentials[0].url.replace(/\.html$/, ""));
  d.home.section_order = ["welcome", "photos", "countdown", "save_the_date", "quick_links"];
  assert.ok(combined(d));
  assert.equal(previewTarget("home", "/countdown/label", d), "index.html#cta-heading");
  d.home.section_order.reverse();
  assert.ok(!combined(d));
  assert.equal(previewTarget("home", "/countdown/title", d), "index.html#countdown-heading");
  assert.equal(previewTarget("story", "/events/4/story", d), "our-story.html#moment-5");
  d.details.ceremony.items.reverse();
  const e = locate(schema, d, "details", ceremony(d).row);
  assert.ok(e.trail.includes("Time"));
  Object.assign(d.travel.room_block, {
    hotel_name: "",
    booking_url: "",
    deadline: "",
    booking_note: "",
    hotel_details: "",
  });
  assert.equal(roomReady(d), false);
  d.travel.room_block.booking_url = "https://example.org/rooms";
  assert.equal(roomReady(d), true);
});
test("protected content, crops and omitted options survive a one-field edit", () => {
  const edited = applyLocal(data, [{ op: "set", file: "home", path: "/welcome/text", value: "A short update" }]);
  assert.notEqual(edited.home.welcome.text, data.home.welcome.text);
  edited.home.welcome.text = data.home.welcome.text;
  assert.deepEqual(edited, data);
});
test("invalid links, duplicate proposal chapters and orphan end times fail before publication", () => {
  const field = locate(schema, data, "travel", "/room_block/booking_url").field;
  for (const bad of ["http://example.org", "https://", "https://bad:port"]) {
    assert.ok(checkLocal(field, bad));
    const d = structuredClone(data);
    d.travel.room_block.booking_url = bad;
    assert.ok(validateContent(d, { schema, images, previous: data }).some((i) => i.path === "/room_block/booking_url"));
  }
  const d = structuredClone(data);
  d.story.events[0].proposal = d.story.events[1].proposal = true;
  Object.assign(d.site.calendar, { start_time: "", end_time: "17:00" });
  const errors = validateContent(d, { schema, images, previous: data });
  assert.ok(errors.some((i) => i.path === "/events"));
  assert.ok(errors.some((i) => i.path === "/calendar/end_time"));
});
test("posting a ceremony time removes the pending calendar note without inventing a start time", async () => {
  const { default: calendarFor } = await import("../src/_data/calendar.js");
  const d = structuredClone(data);
  d.site.calendar.pending_note = "Waiting on the ceremony";
  d.site.calendar.start_time = "";
  d.details.ceremony.items = [{ label: "Time", value: "" }];
  d.details.schedule.events = [{ title: "Ceremony", time: "" }];
  assert.match(calendarFor(d).ics, /Waiting on the ceremony/);
  d.details.ceremony.items[0].value = "4 PM";
  assert.doesNotMatch(calendarFor(d).ics, /Waiting on the ceremony/);
  assert.ok(calendarFor(d).allDay);
  d.details.ceremony.items[0].value = "";
  d.details.schedule.events[0].time = "4 PM";
  assert.ok(!decodeURIComponent(calendarFor(d).googleUrl).includes("Waiting+on+the+ceremony"));
  assert.doesNotMatch(calendarFor(d).ics, /Waiting on the ceremony/);
});
test("retired controls cannot silently overwrite the preserved hotel message", () => {
  const d = structuredClone(data);
  d.travel.nearby.empty_text = "This message would never appear";
  const issues = validateContent(d, { schema, images, previous: data });
  assert.ok(issues.some((i) => i.path === "/nearby/empty_text"));
});
test("absence of a walk falls back to the Travel page and previews never point at missing content", () => {
  const d = structuredClone(data);
  d.travel.walk.text = "";
  assert.equal(previewTarget("travel", "/walk/text", d), "travel.html#main-content");
  d.story.events = [];
  assert.equal(previewTarget("story", "/events", d), "our-story.html#timeline-heading");
  assert.equal(previewTarget("home", "/labels/card_wedding_party", d), "index.html#quicklinks-heading");
});
