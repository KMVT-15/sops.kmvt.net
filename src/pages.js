// Full-page HTML shells: one per SOP, plus the home page that lists them.
import { readFileSync } from "node:fs";
import { esc } from "./html.js";
import { compact } from "./notion.js";

const LOGO = readFileSync(new URL("../assets/logo.svg", import.meta.url), "utf8").trim();
const EYEBROW = "Standard Operating Procedure";
const GENERATOR = "city-sops";
// KMVT's Adobe Fonts web project (Brandon Grotesque, Futura PT), the same one kmvt15.org uses. The license
// covers only Adobe's embed, so never self-host the Brandon or Futura files. Offline, pages fall back to
// fonts.css: an installed Brandon Bold for headings, else Jost.
const ADOBE_FONTS = "https://use.typekit.net/bqk6vot.css";

const head = (title, cssHref, extra = "") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="${GENERATOR}">
<title>${esc(title)}</title>
<link rel="icon" type="image/png" href="assets/favicon.png">
<link rel="stylesheet" href="${ADOBE_FONTS}">
<link rel="stylesheet" href="${esc(cssHref)}">${extra}
</head>`;

/**
 * Print footer ("Sunnyvale · Updated 11/9/26" / "Page 1"); it's per page because it needs the title and
 * date. Pages are numbered from 1 after the printed cover (site.css), with no "of N": Chrome's
 * counter(pages) always counts the cover, and CSS can't subtract from it.
 */
function pageCss(title, updated) {
  const safe = (s) => s.replace(/["\\<>]/g, "");
  const left = safe(title) + (updated ? " · Updated " + safe(updated) : "");
  return '@page{@bottom-left{content:"' + left + '";font:8pt/1 "futura-pt","Futura PT","Jost",sans-serif;color:#6f6a76}' +
    '@bottom-right{content:"Page " counter(page);font:8pt/1 "futura-pt","Futura PT","Jost",sans-serif;color:#6f6a76}}';
}

const TOC_ICON = '<svg class="toc-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" ' +
  'stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M8 12h12M8 18h12"/></svg>';

/**
 * The "On this page" outline, like Notion's: dashes at the right edge that open a card of headings.
 * On phones the same button is a round floating one. Styles in site.css, behavior in site.js.
 */
function toc(headings) {
  if (!headings.length) return "";
  const dashes = headings.map((h) => `<span class="toc-dash" style="--d:${h.depth}"></span>`).join("");
  const links = headings.map((h) => `<li><a class="toc-link" style="--d:${h.depth}" href="#b-${compact(h.id)}">${esc(h.text)}</a></li>`).join("\n");
  return `<nav class="toc" aria-label="On this page">
<button type="button" class="toc-btn" aria-label="On this page" aria-expanded="false"><span class="toc-rail" aria-hidden="true">${dashes}</span>${TOC_ICON}</button>
<div class="toc-card" tabindex="-1"><ul>
${links}
</ul></div>
</nav>
<div class="toc-scrim"></div>
`;
}

const COVER_MAX_PT = 96;
const COVER_MIN_PT = 40;
// Text width in pt (7in) over an average letter width of 0.55em, which is generous for bold Jost,
// the widest of the heading fonts, so a title sized by it fits on the line.
const COVER_FIT = (7 * 72) / 0.55;

/** Fewest characters the longest line can have when `words` are split over at most `lines` lines. */
export function longestLine(words, lines) {
  const len = (from, to) => words.slice(from, to).join(" ").length;
  if (lines <= 1 || words.length <= 1) return len(0, words.length);
  let best = Infinity;
  for (let i = 1; i < words.length; i++) best = Math.min(best, Math.max(len(0, i), longestLine(words.slice(i), lines - 1)));
  return best;
}

/**
 * Font size (pt) of the title on the printed cover: as large as fits on one line, up to 96pt; a long
 * title wraps onto 2 or 3 lines (balanced) rather than shrinking below 60pt.
 */
export function coverTitleSize(title) {
  const words = title.trim().split(/\s+/);
  let pt = COVER_MIN_PT;
  for (const lines of [1, 2, 3]) {
    pt = Math.min(COVER_MAX_PT, Math.floor(COVER_FIT / longestLine(words, lines)));
    if (pt >= 60) break;
  }
  return Math.max(COVER_MIN_PT, pt);
}

/**
 * The printed cover: the first page of a printout, never shown on screen (site.css). KMVT lockup on
 * white, the page icon on a white disc over a purple field, then the title and Updated date in white.
 */
function cover({ title, updated, icon }) {
  const art = icon?.cover ? `<img src="${esc(icon.cover)}" alt="">`
    : icon?.emoji ? `<span class="cover-emoji">${esc(icon.emoji)}</span>` : "";
  return `<section class="print-cover" aria-hidden="true">
<div class="cover-lockup">${LOGO}</div>
<div class="cover-field"></div>
${art ? `<div class="cover-icon">${art}</div>\n` : ""}<div class="cover-titles">
<p class="cover-eyebrow">${esc(EYEBROW)}</p>
<p class="cover-title" style="font-size:${coverTitleSize(title)}pt">${esc(title)}</p>
</div>
${updated ? `<p class="cover-updated">Updated ${esc(updated)}</p>\n` : ""}</section>
`;
}

/**
 * @param {object} p
 * @param {string} p.title
 * @param {string} p.updated  formatted "Updated" date, or ""
 * @param {string} [p.updatedShort]  the same date as M/D/YY, for the print footer
 * @param {object|null} [p.icon]  the page icon from Assets#icon(), for the printed cover
 * @param {string} p.content  rendered body HTML
 * @param {string} p.cssHref
 * @param {string} p.jsHref  photo viewer script
 * @param {Array} p.headings  outline() of the page
 */
export function sopPage({ title, updated, updatedShort = "", icon = null, content, cssHref, jsHref, headings }) {
  const meta = updated ? `<p class="doc-meta">Updated ${esc(updated)}</p>` : "";
  const extra = `\n<style>${pageCss(title, updatedShort)}</style>` + (jsHref ? `\n<script src="${esc(jsHref)}" defer></script>` : "");
  return `${head(`${title} · KMVT SOP`, cssHref, extra)}
<body>
${toc(headings)}${cover({ title, updated, icon })}<main class="sheet">
<header class="doc-head"><a class="home-link" href="index.html" aria-label="All SOPs">${LOGO}</a></header>
<div class="title-block">
<p class="eyebrow">${esc(EYEBROW)}</p>
<h1 class="doc-title">${esc(title)}</h1>
${meta}
</div>
${content}
</main>
</body>
</html>
`;
}

const CHEVRON = '<svg class="sop-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

function iconHtml(icon, title) {
  if (icon?.src) return `<span class="sop-icon"><img src="${esc(icon.src)}" alt=""></span>`;
  if (icon?.emoji) return `<span class="sop-icon emoji" aria-hidden="true">${esc(icon.emoji)}</span>`;
  const initial = [...title.trim()][0] || "?";
  return `<span class="sop-icon mono" aria-hidden="true">${esc(initial.toUpperCase())}</span>`;
}

/**
 * @param {object} p
 * @param {string} p.title  e.g. "City Operations" (the Notion parent page's title)
 * @param {Array<{title: string, slug: string, updated: string, icon: object|null}>} p.sops
 * @param {string} p.builtAt  formatted build time
 * @param {string} p.cssHref
 */
export function homePage({ title, sops, builtAt, cssHref }) {
  const items = sops.map((s) => `<li><a class="sop-link" href="${esc(s.slug)}.html">${iconHtml(s.icon, s.title)}` +
    `<span class="sop-text"><span class="sop-name">${esc(s.title)}</span>` +
    (s.updated ? `<span class="sop-meta">Updated ${esc(s.updated)}</span>` : "") +
    `</span>${CHEVRON}</a></li>`).join("\n");
  const list = sops.length ? `<ul class="sop-list">\n${items}\n</ul>` : '<p class="empty">No SOPs have been published yet.</p>';
  return `${head(`${title} · KMVT SOPs`, cssHref)}
<body class="home">
<main class="sheet">
<header class="doc-head">${LOGO}</header>
<div class="title-block">
<p class="eyebrow">Standard Operating Procedures</p>
<h1 class="doc-title">${esc(title)}</h1>
</div>
${list}
<p class="site-foot">Built from Notion on ${esc(builtAt)}.</p>
</main>
</body>
</html>
`;
}
