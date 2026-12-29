// Exercise the real Nunjucks templates one setting at a time. The test deliberately
// fixes asset version hashes and the iCalendar timestamp. Neither is guest content.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import nunjucks from "nunjucks";
import { parse } from "yaml";
import configure from "../eleventy.config.js";
import calendarFor from "../src/_data/calendar.js";
import schema from "../netlify/editor/schema.gen.mjs";
import { applyOps } from "../netlify/editor/ops.mjs";
import { validateContent } from "../netlify/editor/validate.mjs";
import { buildIndex, checkLocal, controlFor, locate, opFor } from "../src/admin/find.js";
import { pages, names, guidance, titleFor, previewTarget } from "../src/admin/context.js";

const read = (file) => fs.readFileSync(file, "utf8");
const data = () => Object.fromEntries(Object.entries(schema.files).map(([k, v]) => [k, JSON.parse(read(v.path))]));
const keyOf = (file, p) => file + p.replace(/\/\d+(?=\/|$)/g, "/*");
const protectedSettings = new Set([
  "nav/essentials/*/url",
  "nav/essentials/*/rsvp",
  "nav/more/*/url",
  "nav/more/*/rsvp",
]);
const archived = new Set([
  "details/hero/label",
  "details/hero/subtitle",
  "details/ceremony/title",
  "details/ceremony/box_heading",
  "details/reception/label",
  "details/reception/subtitle",
  "details/reception/box_heading",
  "details/labels/venue",
  "travel/hero/label",
  "travel/hero/subtitle",
  "travel/room_block/label",
  "travel/room_block/badge",
  "travel/nearby/empty_text",
  "travel/airports/label",
  "travel/tips/label",
  "travel/tips/list/*/icon",
  "travel/labels/to_be_announced",
  "travel/labels/booking_link_coming_soon",
  "faq/list_header/label",
]);

function templates() {
  const env = new nunjucks.Environment(new nunjucks.FileSystemLoader("src/_includes"), { autoescape: true });
  configure({
    setTemplateFormats() {},
    setNunjucksEnvironmentOptions() {},
    addPassthroughCopy() {},
    on() {},
    addFilter(k, fn) {
      env.addFilter(k, fn);
    },
  });
  env.addFilter("srcset", (p) => p);
  env.addFilter("fingerprint", () => "same");
  const sources = { ...pages, "Theme CSS": "theme.css", "Guest script": "js/main.js" };
  const compiled = Object.entries(sources).map(([key, source]) => {
    const [, front, body] = read("src/" + source + ".njk").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const meta = parse(front);
    const tpl = nunjucks.compile(body, env);
    return [names[key] || key, (ctx) => tpl.render({ ...ctx, ...meta })];
  });
  return (ctx) => {
    const calendar = calendarFor(ctx);
    const values = { ...ctx, calendar };
    const out = Object.fromEntries(compiled.map(([k, render]) => [k, render(values)]));
    out.Calendar = calendar.ics.replace(/^DTSTAMP:.+$/m, "");
    return out;
  };
}

// Explicit guest states also keep coverage stable when the couple changes the
// actual menu, opens replies, confirms hotel details, or adds pictures.
function examples(current) {
  const waiting = structuredClone(current);
  waiting.party.show_party = waiting.rsvp.rsvp_open = waiting.afterparty.expanded = false;
  waiting.registry.coming_soon.enabled = true;
  waiting.home.section_order = ["welcome", "photos", "countdown", "save_the_date", "quick_links"];
  waiting.site.calendar.start_time = waiting.site.calendar.end_time = "";
  waiting.details.schedule.events.forEach((e) => (e.time = ""));
  waiting.details.ceremony.items.forEach((e) => (e.value = ""));
  Object.assign(waiting.travel.room_block, {
    hotel_name: "",
    booking_url: "",
    deadline: "",
    booking_note: "",
    hotel_details: "",
  });
  waiting.travel.nearby.hotels = [];
  const open = structuredClone(current);
  open.home.section_order = ["welcome", "countdown", "photos", "save_the_date", "quick_links"];
  open.home.welcome.illustration = "/images/new-hope-bridge.webp";
  open.registry.coming_soon.enabled = false;
  open.registry.photo = "/images/gallery1.jpg";
  open.registry.amazon.url = "https://example.org/gifts";
  open.registry.cash_fund = {
    ...open.registry.cash_fund,
    enabled: true,
    url: "https://example.org/fund",
    handles: [{ label: "Example", value: "Test" }],
  };
  open.registry.shipping_note.enabled = true;
  open.party.show_party = open.afterparty.expanded = open.rsvp.rsvp_open = true;
  open.afterparty.details.map_address = "Test address";
  open.rsvp.extra_questions.afterparty_show = open.rsvp.extra_questions.wedding_song_show = true;
  open.rsvp.deadline = "2028-07-01";
  open.site.calendar.start_time = "14:00";
  open.site.calendar.end_time = "21:00";
  open.details.schedule.events.forEach((e) => (e.time = "4 PM"));
  open.details.ceremony.items.forEach((e) => (e.value ||= "4 PM"));
  Object.assign(open.travel.room_block, { booking_url: "https://example.org/stay", deadline: "2028-07-15" });
  open.travel.nearby.hotels = [
    { name: "Test Inn", url: "https://example.org/hotel", address: "Test Street", distance: "1 mi", note: "Test" },
  ];
  open.travel.tips.list = [
    { title: "A", text: "First" },
    { title: "B", text: "Second" },
  ];
  Object.assign(open.travel.walk, { text: "The walk", landmark: "Test", map_label: "Map", story_label: "Chapter" });
  open.story.events.forEach((event, i) => (event.proposal = i === 0));
  const mapless = structuredClone(open);
  mapless.afterparty.details.map_address = "";
  return { current, waiting, open, mapless };
}

function probe(entry) {
  const f = entry.field;
  if (entry.file === "theme") {
    // A one-step change avoids introducing artificial contrast failures.
    const blue = Number.parseInt(entry.value.slice(-2), 16);
    return entry.value.slice(0, -2) + (blue === 255 ? 254 : blue + 1).toString(16).padStart(2, "0");
  }
  if (f.name === "date_value") return "2029-06";
  if (entry.file === "rsvp" && f.name === "value") return "examplemeal";
  switch (f.type) {
    case "boolean":
      return !entry.value;
    case "list":
      return entry.value.slice(1);
    case "select":
      return f.multiple ? [...entry.value].reverse() : f.options.find((o) => o !== entry.value);
    case "image":
      return entry.value === "/images/gallery7.jpg" ? "/images/gallery1.jpg" : "/images/gallery7.jpg";
    case "date":
      return "2031-02-16";
    case "time":
      return "13:47";
    default:
      return f.name.endsWith("url")
        ? "https://example.org/review"
        : f.name === "email"
          ? "review@example.org"
          : "Changed wording";
  }
}

export function coverage() {
  const actual = data();
  const images = new Set(fs.readdirSync("src/images").map((name) => "/images/" + name));
  const files = fs
    .readdirSync("src/_data")
    .filter((n) => n.endsWith(".json"))
    .sort();
  assert.deepEqual(
    files,
    Object.values(schema.files)
      .map((d) => path.basename(d.path))
      .sort(),
    "New content file needs a mapping",
  );
  const rows = new Map();
  function walk(file, fields, obj, prefix, trail) {
    for (const k of Object.keys(obj || {}))
      assert(
        fields.some((f) => f.name === k),
        "Missing editor mapping for " + file + prefix + "/" + k,
      );
    for (const f of fields) {
      const p = prefix + "/" + f.name,
        key = keyOf(file, p),
        v = obj?.[f.name];
      const labels = [...trail, f.label];
      if (f.type !== "object" && !rows.has(key)) {
        const exception = archived.has(key) ? "Archived" : protectedSettings.has(key) ? "Protected" : "";
        assert.equal(f.type === "hidden", !!exception, "Document hidden field or restore control at " + key);
        rows.set(key, {
          key,
          file,
          path: p,
          admin: labels.join(" › "),
          type: f.type,
          exception,
          effects: new Set(),
          states: new Set(),
          condition: guidance(file, p, actual),
        });
      }
      if (f.type === "object") walk(file, f.fields, v, p, labels);
      if (f.type === "list" && f.fields) {
        const items = v?.length ? v : [{}];
        items.forEach((item, i) => walk(file, f.fields, item, p + "/" + i, [...labels, "Item"]));
      }
    }
  }
  for (const [key, def] of Object.entries(schema.files)) walk(key, def.fields, actual[key], "", [names[key]]);
  const render = templates();
  for (const [state, content] of Object.entries(examples(actual))) {
    const original = render(content);
    const tested = new Set();
    for (const e of buildIndex(schema, content)) {
      const key = keyOf(e.file, e.path),
        row = rows.get(key);
      const target = locate(schema, content, e.file, e.path);
      const [page, anchor] = previewTarget(e.file, e.path, content).split("#");
      const source = Object.keys(pages).find((k) => pages[k] + ".html" === page);
      assert(
        source && (!anchor || original[names[source]].includes('id="' + anchor + '"')),
        "Missing preview destination for " + key + " in " + state,
      );
      assert(row && !row.exception && target && controlFor(target), "No control for " + key);
      if (tested.has(key) || (e.type === "list" && !e.value.length)) continue;
      tested.add(key);
      const trail = e.trail.slice(1, -1).map((v, i) => (e.names?.includes(i + 1) ? "Item" : v));
      if (!key.includes("/*/")) row.admin = [names[e.file], ...trail, titleFor(e, content)].join(" › ");
      const action =
        e.type === "list" && e.value.length > 1 ? { type: "move", at: 0, to: 1 } : { type: "set", value: probe(e) };
      const changed = applyOps(content, [opFor(e, action)]);
      const value = locate(schema, changed, e.file, e.path).value;
      if (checkLocal(e.field, value)) continue;
      // Locked and dependent fields may be editable in a different state.
      // Meal codes are prepared before opening and seen after opening.
      const previous =
        key === "rsvp/meal_options/*/value" ? { ...content, rsvp: { ...content.rsvp, rsvp_open: false } } : content;
      if (validateContent({ [e.file]: changed[e.file] }, { schema, images, previous }).length) continue;
      const output = render(changed);
      for (const [page, value] of Object.entries(output))
        if (original[page] !== value) {
          row.effects.add(page);
          row.states.add(state);
        }
    }
  }
  return [...rows.values()].map((row) => ({ ...row, effects: [...row.effects], states: [...row.states] }));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const rows = coverage();
  const unused = rows.filter((r) => !r.exception && !r.effects.length);
  if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 2));
  else
    console.log(
      rows.length +
        " settings and item types · " +
        rows.filter((r) => r.exception).length +
        " documented exceptions · " +
        unused.length +
        " unused controls",
    );
  assert.deepEqual(
    unused.map((r) => r.key),
    [],
    "Missing control, invalid example, or no rendered effect. Add a working mapping or document an exception.",
  );
}
