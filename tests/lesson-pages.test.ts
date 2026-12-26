import test from "node:test";
import assert from "node:assert/strict";
import { lessonPages } from "../lib/lesson-pages.ts";

test("a full lesson splits into five pages and loses nothing", () => {
  const html = '<p>open</p>\n<h3 class="principle">A</h3>\n<h3>The evidence</h3>\n<h3>Check</h3>\n<p><strong>A thought for you</strong></p>\n<blockquote>q</blockquote>\n<h3>Scenario 1</h3>\n<h3>Almanac · only you</h3>';
  const pages = lessonPages(html);
  assert.equal(pages.length, 5);
  assert.equal(pages.map((p) => p.html).join(""), html);
  assert.ok(pages[3].html.startsWith("<p><strong>A thought for you"));
});

test("an outline without the headings stays one page", () => {
  assert.equal(lessonPages("<p>outline</p>").length, 1);
});
