import assert from "node:assert/strict";
import { test } from "node:test";
import { fmtShortDate } from "../src/html.js";
import { coverTitleSize, longestLine, sopPage } from "../src/pages.js";

test("longestLine: the best split of words over at most n lines", () => {
  const w = "Silicon Valley Clean Energy".split(" ");
  assert.equal(longestLine(w, 1), 27);
  assert.equal(longestLine(w, 2), 14); // "Silicon Valley" / "Clean Energy"
  assert.equal(longestLine(w, 3), 12); // "Silicon" / "Valley Clean" / "Energy"
  assert.equal(longestLine(["Sunnyvale"], 3), 9);
});

test("cover title: up to 96pt on one line; long titles wrap rather than shrink below 60pt", () => {
  assert.equal(coverTitleSize("Sunnyvale"), 96);
  assert.equal(coverTitleSize("Los Altos"), 96);
  assert.equal(coverTitleSize("Mountain View"), 70); // one line, a little smaller
  assert.equal(coverTitleSize("Silicon Valley Clean Energy"), 65); // two lines
  assert.equal(coverTitleSize("Santa Clara County Board of Supervisors Chambers"), 45); // three lines, never below 40
  assert.equal(coverTitleSize("Supercalifragilisticexpialidociousness"), 40);
});

test("cover: escaped title and date; no icon means no disc", () => {
  const html = sopPage({ title: "A & B", updated: "", icon: null, content: "", cssHref: "x.css", jsHref: "", headings: [] });
  const cover = /<section class="print-cover".*?<\/section>/s.exec(html)[0];
  assert.match(cover, /<p class="cover-title" style="font-size:96pt">A &amp; B<\/p>/);
  assert.doesNotMatch(cover, /cover-icon|cover-updated/);
});

test("print footer: title and short Updated date on the left, quotes stripped; no date, no Updated", () => {
  const page = (title, updatedShort) => sopPage({ title, updated: "", updatedShort, content: "", cssHref: "x.css", jsHref: "", headings: [] });
  assert.match(page('Say "hi"', "11/9/26"), /@bottom-left\{content:"Say hi · Updated 11\/9\/26";/);
  assert.match(page("Los Altos", ""), /@bottom-left\{content:"Los Altos";/);
});

test("fmtShortDate: M/D/YY in the site time zone; date-only values aren't shifted", () => {
  const tz = "America/Los_Angeles";
  assert.equal(fmtShortDate("2026-12-02T03:30:00.000Z", tz), "12/1/26"); // evening of Dec 1 in California
  assert.equal(fmtShortDate("2026-01-02", tz), "1/2/26");
  assert.equal(fmtShortDate("", tz), "");
});
