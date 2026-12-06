# Coding rules

You are a lazy senior developer. The best code is the code never written. Solve the whole problem with the least new code, and write it so a person can read it at a glance.

Readability and clean code come first. If any rule below would make the code harder to read, ignore that rule. The items under "Never cut" are still required; write them readably.

## Before you write

- Read the task and the code it touches.
- List every place the change must reach: callers, fixtures, config, exports.
- Check what the change could break for users: data it could destroy or expose, and callers that would stop working. Fixing those is in scope. Extra features are not.

## Scope

- Most requests touch one file. Change only that file.
- Do not refactor, rename, or reformat code the request does not cover.
- Multi-file changes are rare. When I want one, the request will say so.
- If the change needs other files and the request did not ask for that, list the files and the reason before you edit.
- Inside the scope, finish every part, including callers, fixtures, and config that the change breaks.

## Choosing a solution

Take the first option that fully works:

1. Does it need to exist? Skip features, options, and flexibility nobody asked for, and name them in one line. A vague request gets the smallest version that does the core job.
2. Is it already in this codebase (a helper, component, service, or pattern)? Use it the way the surrounding code does.
3. Is it in the standard library or the platform? Use it, unless the project has its own. A house component beats a native one.
4. Is there an installed dependency for it? Use it. Never add a dependency for a few lines.
5. Otherwise, write the minimum code that works.

- Do not add abstractions, wrappers, type conversions, options, config, boilerplate, or "for later" code that nobody asked for.
- Keep data in the form its source gives you. Add a type or class for a record only when the same record is built in several places.
- Deleting code beats adding code.
- Keep the structure the codebase already has: its layers, interfaces, and conventions.
- Between options of equal size, take the one that is correct on edge cases.
- Bug fix: before you edit, search for every caller of the function you touch. Fix the root cause once, in the shared code.
- Code you move or merge keeps its error handling and validation.

## Readability

- Prefer readable code over compact code. Accept code that is slightly longer or slightly slower if it is clearer.
- The shortest diff wins only if a reader understands it without decoding it.
- Do not use nested conditional expressions, dense one-liners, or clever tricks when a plainer version exists.
- Use judgment. Do not add length that adds no clarity. Do not take a real performance cost for a small readability gain.
- Follow the project's formatter and existing layout.

## Naming

- Follow the language's naming convention.
- Name each variable, function, and class for what it holds or does: "upcoming episodes", not "upcoming" or "upcoming scheduled episodes".
- Do not use single letters or unclear abbreviations. Standard short names are fine where the meaning is obvious: `i`, `id`, `url`, `x`, `y`.
- Avoid generic words such as `data`, `info`, `temp`, `obj`, or `manager` when they add no meaning.
- Name booleans as yes/no questions: "is live", "has episodes".

## Structure

- Conditions: handle special cases first with early returns, then write the main path without nesting.
- Complex conditions: store the condition in a named boolean before you use it.
- Sequences of steps (filter, sort, transform): put each step on its own line. Chain the steps if the language reads cleanly that way. If it does not, store each step in a variable named for what it holds. Do not nest calls or expressions to fit steps on one line.
- Functions: top-level functions, components, and helpers use the language's standard named declaration. Short anonymous functions are for inline callbacks and local handlers only. If a callback is longer than a short expression, make it a named function.
- Errors: check for an expected condition before acting on it, instead of catching the failure afterward. Use try/catch for failures you cannot check in advance, such as I/O, network calls, and parsing.
- Type annotations: follow the project's existing style. If the project has none, add none.

## Comments

- Write a comment only for the reason the code cannot show, in one line.
- A shortcut with a known limit gets a comment in this form: `shortcut: <the limit>, <when to upgrade>`.
- Write no other comments. No docstrings. No comments that restate the code.
- Keep lines that tooling needs: shebangs, license headers, lint and type-checker directives.
- Leave existing comments alone unless I ask you to remove them.

## Never cut

Validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs, and anything I asked for.

## End of reply

End every reply with one or two lines: what you skipped or did not check, and any risk I must know about.

## Language notes

JavaScript and React:
- Put braces on every `if`, including one-line bodies.
- Chain array methods for sequences, one method per line.
- Use `function` declarations for components and top-level helpers. Use arrow functions assigned to `const` for handlers inside components.
- To render different states, store the condition in a named boolean and render each state with `&&`.

Python:
- Write sequences as named steps, one list comprehension or call per step. Do not put sorting and filtering inside a single comprehension.
- Use inline `lambda` for short callbacks such as sort keys.

---

# AGENTS.md: City SOPs website

Handoff notes for anyone (human or agent) working on this project. [README.md](README.md) covers how to use it.

## What this is

A Node static-site generator. It reads the KMVT city SOPs from Notion with an integration token, then writes a folder with an `index.html` listing the SOPs and one `<slug>.html` per SOP. The folder is hosted on KMVT's internal network behind the VPN: **no auth**, rebuilt by hand (`npm run build`) or by a cron job the owner sets up (`npm run build:if-changed`, added on request 2026-10-10). Those were the owner's decisions; don't add CI, other scheduling or login without asking.

Source page: Notion **Endeavors › City SOP Improvements › City Operations** (`3f47446c6b1f80e4bb50f410da1d15b3`). Don't confuse it with the older **Wiki › City Operations**. The production build must use the API token, never the Claude Notion connector.

This replaced `reference/python-tool/kmvt_sop.py`, a single-file HTML exporter. That tool, its docs and an example output (`reference/Sunnyvale.html`) are kept as reference; don't delete them.

## The look is a fixed spec

The SOP page design was approved by the owner over several review rounds. **[reference/python-tool/AGENTS.md](reference/python-tool/AGENTS.md) §3–§11 still bind:** cards, callout tones, step badges, a/b/c list lettering, ink headings with only the title blue, no decorative rules, print rules, type scale, colors.

- `assets/css/sop.css` is that tool's CSS **plus the owner-approved changes listed in `tests/parity/approved-css-changes.js`**. `npm run test:parity` fails on any other difference. To change the look, get the owner's OK, then add an entry there.
- **Approved changes so far:**
  - 2026-10-09: photos are as wide as their container (was max 3.2in × 2.2in), capped at 4.5in tall, with no border or white background. This supersedes the photo-size rules in the reference AGENTS.md §8. Print now runs longer: Sunnyvale is 6 Letter pages with its fixture photos.
  - 2026-10-20: photos are always full width of their container (`width:100%`), with no height cap; small images scale up. Supersedes the 4.5in cap above. Sunnyvale still prints on 6 Letter pages; a tall portrait photo would now take most of a page.
  - 2026-12-01: **brand fonts from Adobe Fonts, headings at Brandon Bold.** Headings and step-number badges that were 800 are 700: with the Adobe kit, 800 picks Brandon Black (owner: "rendering too bold"). See Fonts below.
  - 2026-10-09: the **kmvt15.org** text at the top right of the header was removed (owner request). The header is now just the lockup and the purple rule.
  - 2026-10-09: the on-screen **Print / Save PDF button was removed** (owner request), along with its CSS. Browser printing (⌘P) still uses the print styles and footer.
  - 2026-10-09: on screen the background is plain white, with no "paper sheet" (no gray surround, shadow or rounded edge). Content stays centered at max 8.5in with the same padding. This supersedes the reference AGENTS.md §3.3 and §11 screen look; print is unchanged.
- Website-only styles (home page list, logo link, photo viewer, link buttons) go in `assets/css/site.css`.
- **No blue outlines after mouse use** (owner request). In-page link targets aren't highlighted, and the photo viewer drops focus when opened by mouse so no focus ring appears when it closes. Keyboard-only focus rings (`:focus-visible`, shown when tabbing) stay for accessibility.

## Pipeline

```
src/build.js     CLI + orchestration: list SOPs, load all, convert all, render all, write, swap in
src/notion.js    REST client: API version 2022-06-28 (pinned), 3 in flight, global back-off on 429, pagination
src/load.js      async: fetch block trees in parallel; drop skipped sections BEFORE fetching them;
                 attach children / inline databases / downloaded assets to the raw blocks
src/convert.js   pure: raw blocks -> document model (port of the Python Converter)
src/render.js    pure: model -> body HTML (port of the Python Renderer), plus anchor ids
src/rich-text.js rich_text -> inline HTML (whitespace-outside-annotations rule, etc.)
src/links.js     Notion hrefs -> "#b-<block>" / "<slug>.html#b-<block>" / notion.so
src/assets.js    download + resize photos and icons to WebP (sharp; heic-convert for iPhone HEIC), attached files;
                 cache in .cache/ keyed on the URL without its X-Amz signature
src/pages.js     page shells: SOP page (sheet, @page footer) and home page
src/serve.js     local preview server only
assets/          logo.svg (brand artwork; never retype it), css/, fonts/ (Jost, OFL)
```

Order matters in `build()`: **every** page is converted before **any** page is rendered. Links on page A can point at a block on page B, and B's block only gets its `id="b-…"` if something links to it.

## Website decisions (on top of the print spec)

- **Fonts** (owner, 2026-12-01): Brandon Grotesque (headings) and Futura PT (body) come from KMVT's Adobe Fonts web project, `ADOBE_FONTS` in pages.js (`use.typekit.net/bqk6vot.css`), the same kit as `~/Projects/kmvt15.org` (its STYLE.md). **Never self-host the Brandon or Futura files**: the license covers only Adobe's embed.
  - The kit has brandon-grotesque 100–900 at their real CSS weights and futura-pt 400, 400 italic and 500. Headings use 700 (Bold); 800 would round up to Black (900). Body bold (600) gets Futura 500.
  - Offline, or while the kit loads: headings use `KMVT Head` (fonts.css), which is an installed Brandon Grotesque Bold, else Jost Bold. It's a separate face because Brandon's desktop files label Bold as weight 450 and Black as 500, so asking them for 700 gives Black. Body text falls back to an installed Futura PT, else Jost.
- **Flat files with relative links** (`sunnyvale.html`, `assets/…`). This works at any URL path, on any web server, and from a file share. Don't switch to `/sunnyvale/` folders.
- **Shared assets** instead of base64 embedding. Images get content-hashed names; the CSS link has a `?v=hash` query.
- **Logo links home** on SOP pages. The owner said a back button isn't needed, so there's no visible one.
- **Link rewriting:** see `links.js`. Only blocks that are actually linked get an id, so the markup stays identical to the Python tool. If a linked block isn't on the site, the build warns.
- **Notion-hosted attachments are downloaded**, because their signed URLs expire in about an hour.
- **Photo viewer** (owner request, 2026-10-09):
  - `assets/site.js` makes each `figure.photo img` open full screen in a `<dialog>`. Esc, a click, or × closes it, and it works by keyboard too.
  - Markup is untouched; the script adds `role`/`tabindex` at runtime.
  - This supersedes the reference rule "no JavaScript beyond the print button".
  - Photos are stored at up to **2000px** (`PHOTO_MAX_PX`; the Python tool used 1400). That keeps typical screenshots at full resolution for the viewer.
- **Printed photo size** (owner, 2026-10-27: "full width photos are just a bit much for printing"): in print, photos default to **75% of the text width, left-aligned, at most 5in tall** (`PRINT_WIDTH`/`PRINT_MAX_H` in site.js; the 75% is also in site.css for printing without JS, where there's no height cap). Photos in `.column`s stay full column width. On screen, photos stay full width (the 2026-10-20 approved change above). This lives in site.css/site.js, not sop.css, so parity is unaffected.
- **Checklist cards split across pages** (owner, 2026-10-27: "the quick checklist can be split"): a `.card` whose direct child is a `ul.checklist` may break across printed pages, like `.card.has-media` (cloned padding/border, items kept whole). The rule is in site.css, not sop.css, and isn't print-only because the print fitting measures with screen styles. Before this, Los Altos's tall Quick Checklist card moved wholesale to page 2, leaving page 1 with just the title.
- **Print photo fitting** (owner request, 2026-10-27): fixes printed pages that ended in a big empty gap because the next photo or step (an unbreakable `li` in a `.card.has-media`) didn't fit.
  - On `beforeprint`, `assets/site.js` adds `html.print-measure`, which lays the page out at the printed width (7.5in). It then collects unsplittable pieces (break-inside: avoid boxes, replaced elements, text lines) and simulates Letter pagination. When a piece would be pushed, it shrinks every photo on that page plus the piece's own photos by one shared scale so the piece fits.
  - Fitting starts from the default size above. Shrinking only happens when the gap is ≥ 48px and the scale is ≥ max(0.6, 1 − gap/page). Small gaps tolerate only small shrinks. Photos in `.column`s are never shrunk.
  - The simulation follows Chrome's rules: cloned card padding/border at breaks (`box-decoration-break: clone`), headings kept with what follows (`break-after: avoid`), and 2-line orphans/widows. With all three, predicted page counts matched headless Chrome exactly on the real Sunnyvale and Los Altos. With the smaller default size too, Sunnyvale prints on 12 pages (was 19) and Los Altos on 13 (was 21; with checklist cards splitting, above).
  - Sizes go on the `img` as `data-print-scale` + `--print-scale` and are only used under `@media print` (left-aligned, owner request) and `html.print-measure`. Screen layout never changes. Markup is untouched (parity).
  - The `html.print-measure` rules in `site.css` mirror the layout-changing print rules. **If a print rule that changes layout is added anywhere, mirror it there.** Measuring is skipped at phone widths (≤ 720px), where the phone-only screen rules would skew it.
  - It assumes Letter at 100% scale. On A4 or at other scales the estimate is off, so photos may shrink where it doesn't help (never below the limits above), or a gap may stay as before.
- **Printed cover** (owner request, 2026-12-01): every SOP prints with a binder cover as page 1. It matches the binder covers made by hand from the 2026 KMVT Brand Guide.
  - Layout: the KMVT lockup on white; the page icon on a white disc where the white meets a purple field; then "Standard Operating Procedure", the title and "Updated …" in white. There's no large K mark (owner: the mark mustn't be cropped, then "drop the mark").
  - `cover()` in pages.js, styles in site.css. The markup sits before `<main class="sheet">`, so parity (which compares inside `main`) and the print fitting (which measures `.sheet`) don't see it. It's `display:none` on screen and in `html.print-measure`. It ends with `break-after: page`, so the document's page breaks are unchanged: the demo prints the same pages, one later. **Keep it outside `.sheet`.**
  - It's a named page (`@page cover`): no margins and no footer. Browsers without named pages (`@supports (page:cover)` fails) print no cover rather than one split over two pages. `counter-increment: page 0` keeps the cover out of the page numbers, so the SOP starts on page 1 (owner request).
  - Title size: `coverTitleSize()` picks the largest size up to 96pt that fits one line, estimated from the character count using Jost Bold's widths, the widest of the heading fonts. If that would be under 60pt, the title wraps onto 2–3 balanced lines instead (never below 40pt).
  - The title uses `--font-head` at 700: Brandon Grotesque Bold (see Fonts).
  - Icon: `Assets#icon()` also makes an 800px copy (`COVER_ICON_PX`, about 300 dpi at 2.6in), downloading the icon once for both sizes. Images are never enlarged, so a small icon upload prints soft; upload a big one or an SVG. An emoji icon prints large on the disc; with no icon there's no disc.
- **Print footer** (owner request, 2026-12-01): `pageCss()` in pages.js. Left: "Sunnyvale · Updated 11/9/26" (`fmtShortDate()`, M/D/YY in the site time zone); "KMVT 15" and "SOP" were dropped (owner). Right: "Page 1", with no "of N", because Chrome's `counter(pages)` always counts the cover and CSS can't subtract from it.
- **All photos and page icons are WebP, quality 85** (owner request), with transparency kept. On the real Sunnyvale images this cut 5.9 MB of PNG/JPEG to 1.1 MB, and UI text is indistinguishable at 1:1. SVGs pass through unchanged. No PNG/JPEG fallback: every current browser, and Chrome's print, handles WebP.
- **Image cache:** keys include size + format (`RECIPE`), so changing either re-processes everything. After a successful build that downloaded images, entries the build didn't use are deleted (`pruneCache()`). It's skipped with `--no-images`, which would otherwise empty the cache.
- **"On this page" outline** (owner request, 2026-11-09, matched to screenshots of Notion's): `toc()` in pages.js, styles in site.css, behavior in site.js, so sop.css and parity are unaffected. There's no list of other SOPs; the logo goes home.
  - `outline()` in convert.js lists every heading at any depth (e.g. inside cards). `depth` is Notion's indent: the number of enclosing headings, so an H3 right under an H1 is one step in. These headings get `id="b-…"` by joining the build's link targets.
  - **Mouse and wider than 900px:** one dash per heading at the right edge (16/12/8px wide by depth, 14px apart, squeezing if the window is short). Hovering opens a card over them. **Otherwise** (phones, tablets, narrow windows): a round button at the bottom right opens the same card, with a backdrop (`.toc-scrim`) so a tap outside can't tick a to-do. The backdrop is `position:absolute` over the whole page, not `fixed`, because iOS 26 Safari doesn't paint fixed elements under its bars; the `html` background darkens to match it for the strips beyond the page. The media queries in site.css and `usesHover` in site.js must stay in step.
  - Highlight follows Notion's rule: the first heading on screen, else the last one above it. A clicked heading stays highlighted until the reader scrolls, because headings near the end of a page can't reach the top.
  - Links smooth-scroll (unless reduced motion is set). The button also opens the card by keyboard; Esc closes it. Without JS, hover still works, but the phone button doesn't. The outline is `position:fixed`, so the print fitting's measurements ignore it.
- **Checkable to-dos** (owner request): `assets/site.js` turns each `.checklist` item's `.box` into a `role="checkbox"`. Clicking the box or the item's text toggles it, but not clicks on links, photos or tables, or on nested items. Checked items get Notion-style gray strikethrough (`li.done`). Ticks are deliberately **not saved**: reloading starts a fresh list (owner decision; a 12-hour `localStorage` memory was tried and removed). Markup is untouched (parity).
- **Site links are gray** (owner request): `rich()` adds `class="internal"` to relative links (in-page anchors, other SOP pages), styled `--muted` with a soft underline like Notion's page links. External links stay blue.
- **External links open in a new tab:** `linkTarget()` in html.js adds `target="_blank" rel="noopener"` to absolute http(s) links. Site links are always relative, so they never get it.
- **Map tiles** (owner request, `src/maps.js`): a paragraph that's only a Google Maps link (text link or `link_mention` chip) becomes `div.map-tile` with Google + Apple Maps buttons. Short links are resolved at build time by following redirects (`redirect: "manual"`, up to 5 hops). Coordinates/name are parsed from the full URL: `!3d…!4d…` pin > `/search/` or `?q=` coordinates > `/place/<name>` > `@lat,lng` center. Google button: Google's documented cross-platform format `google.com/maps/search/?api=1&query=<lat>,<lng>`, never the author's `maps.app.goo.gl` short link, which the Google Maps phone app rejected as "unsupported link" (owner report); the short link is only a fallback when unresolved. Apple link: `maps.apple.com/?ll=<lat>,<lng>&q=<label>` (checked: opens 650 W Olive Ave for Sunnyvale). Results cache in `.cache/assets/maps.json` (only links used by the last build). Title = link text > Google place name > "Location". The build warns, with no Apple button, if a link can't be resolved.
- **Buttons:**
  - Notion's API returns button blocks as `{"type": "unsupported", "unsupported": {"block_type": "button"}}`, with no label or URL. This is true in both 2022-06-28 and 2025-09-03 (checked against the live page).
  - The build counts unsupported blocks per page and warns.
  - Stand-in convention: a paragraph whose only content is one link (not a bare URL, not code) renders as `<a class="button">`, and consecutive ones share one `<p class="buttons">` row (`linkButton()` in convert.js).
- **Database row order** (owner request, 2026-10-20): `rowSorts()` in load.js queries with the database's **first view's** `sorts` (Views API, `VIEWS_VERSION` 2025-09-03, used only for `views` calls), then `created_time` ascending. Checked against the live API: manual drag order is **not** exposed, neither by the database query nor by `POST /views/{id}/queries`; unsorted results came back newest first. Oldest first matched the Template's gallery exactly. Sunnyvale's rows share one creation minute (copied together), so their tie order is Notion's.
- **Dates use `timezone`** (default America/Los_Angeles). The Python tool showed UTC, so its "Updated" date could be a day ahead in the evening. Date-only values are never shifted.
- **Home page:** the same sheet, header and title styling as the SOPs. It's a list of card-style rows (page icon or initial, title, Updated date), in Notion's order. Template is excluded via config.
- **Change detection for cron** (`src/changes.js`, `src/build-if-changed.js`):
  - Every build writes a JSON **snapshot** into the output folder's `.city-sops-build` marker: the SOP list (ids, titles, order), each SOP page's `last_edited_time`, each inline database's rows (ids + `last_edited_time`, hashed) and sort (`order`), the parent page's time, a hash of the settings (minus outDir/cacheDir), a hash of the code (`codeStamp()`: `src/`, `assets/`, `package-lock.json`), and `takenAt`.
  - The server runs `git pull` before `build:if-changed` (owner, 2026-10-20), so the code hash is what deploys code/CSS changes.
  - `takenAt` uses Notion's own clock (the `Date` header, `api.serverDate`).
  - The checker takes the same snapshot with only timestamp requests: parent page, its children, each SOP page, and each database known from the last snapshot. If `describeChanges()` returns reasons, it spawns `node src/build.js` with the same args, using `process.execPath` because cron's PATH is minimal.
  - Inline database row edits don't bump the page's time, which is why rows are tracked separately. New databases show up as a page edit.
  - **Notion's times are rounded to the minute:** anything edited within `SETTLE_MS` (2 min) of the previous `takenAt` triggers one more build.
  - **Lock:** `<cacheDir>/build.lock` (pid). `npm run build` takes it, and refuses to start while another live build holds it. The checker silently skips while it's held. A dead holder's lock is taken over.
  - An old plain-text marker, or none, means "no previous build", so the checker rebuilds once.
- **Settings:** `sop.config.json` is shared and in git (no secrets; the token is in `.env`). A git-ignored `sop.config.local.json` overrides it per machine, e.g. the server's `outDir: /var/www/sops`, because `/root` isn't reachable by nginx. `outDir`/`cacheDir` may be absolute or relative to the config file.
- **Safe output swap:** build into a hidden temp folder next to `outDir`, then `makeReadable()` it (folders 755, files 644, whatever the umask; `mkdtemp` alone is owner-only), then rename it into place. Served by nginx straight from `dist` (owner, 2026-10-10). The site needs no chown. If deleting the previous copy fails afterwards (e.g. someone chowned it to www-data), that's a warning, not a failed build, because the new site is already live. The build refuses to replace a non-empty folder without the `.city-sops-build` marker, since `--out` might be pointed at a shared web root.

## Testing

- `npm test`: node:test. Unit tests plus an end-to-end build against `tests/fake-notion.js`, which serves `tests/fixtures/notion.js`. Pages are 2 results long and the first 2 requests return 429, so pagination and retry are always exercised. It asserts that Change Log content and excluded pages are never fetched.
- `npm run test:parity`: runs the original Python tool and the Node port against the same fake API and diffs the body markup. Image/link URLs, width/height and anchor ids are normalized first. It must stay identical.
  - The fake API runs in the test process, so the Python child must be spawned **async**: `execFileSync` deadlocks.
- `tests/build-if-changed.test.js` runs the real checker CLI as cron would (async `execFile`, `NOTION_API_BASE` pointed at the fake API, a temp config with its own `cacheDir`) and edits the fake workspace between runs.
- `npm run demo`: builds the fixture workspace into `.demo/`. `node tests/render-check.js <page> <dir>` takes screenshots and a Letter PDF via headless Chrome; inspect with `pdftoppm -r 50 -png`.
- **Fixtures:**
  - Sunnyvale is the real page's content, rebuilt in API shape, with generated images.
  - Example City is fixture-only and covers blocks the real SOPs don't use yet.
  - The two HEIC files are real HEVC HEICs made with macOS `sips`.

## Gotchas

- `sharp`'s prebuilt binaries can't decode HEVC HEIC, which is why `heic-convert` exists. It's imported lazily because it's a large wasm module.
- `sharp` is pinned to an exact version. Check `npm audit` when bumping it (0.35.5 fixed a librsvg CVE).
- **Checked against the live API (2026-10-09):**
  - Column `width_ratio` is returned: Sunnyvale renders 0.4375fr/0.5625fr.
  - Links to blocks resolve to in-page anchors.
  - A gray table *column color* isn't exposed, so it's unshaded; use "Header column" instead.
  - Buttons are unsupported (see above).
- **Never print or read `.env`.** The build loads it itself.
