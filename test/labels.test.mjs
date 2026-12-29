import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Check every guest page and the shared shell, including the open reply form.
const TEMPLATES = [
  "src/rsvp.njk",
  "src/_includes/layouts/base.njk",
  "src/_includes/detail-item.njk",
  "src/index.njk",
  "src/our-story.njk",
  "src/details.njk",
  "src/wedding-party.njk",
  "src/registry.njk",
  "src/travel.njk",
  "src/after-party.njk",
  "src/faq.njk",
  "src/gallery.njk",
  "src/404.njk",
  "src/_includes/add-to-calendar.njk",
];

// Fixed accessibility text, status warnings and choices tied to saved answer codes.
const ALLOWED = new Set([
  "and",
  "Our milestones",
  "Skip to main content",
  "— , home",
  "Menu",
  "We already have a reply for this invitation. Sending a new reply will replace it for everyone listed.",
  "(optional)",
  "Accepts",
  "Declines",
  "Guest details",
  "Choose a meal",
  "Choose an answer",
  "Yes",
  "Maybe",
]);

function visibleText(source) {
  return source
    .replace(/^---[\s\S]*?---/, "")
    .replace(/\{#[\s\S]*?#\}/g, " ")
    .replace(/\{%[\s\S]*?%\}/g, " ")
    .replace(/\{\{[\s\S]*?\}\}/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]*>/g, "\n")
    .replace(/&[a-z]+;/g, " ");
}

test("no hardcoded visible text in public templates", () => {
  const found = [];
  for (const file of TEMPLATES) {
    const text = visibleText(fs.readFileSync(path.join(ROOT, file), "utf8"));
    for (const line of text.split("\n")) {
      const s = line.trim().replace(/\s+/g, " ");
      if (!/[A-Za-z]{3}/.test(s) || ALLOWED.has(s)) continue;
      found.push(`${file}: ${s}`);
    }
  }
  assert.deepEqual(found, []);
});
