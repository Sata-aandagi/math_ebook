# Engine notes

The engine (`engine/`) is shared by every book. A change here changes all books, so after any engine edit, run `node tools/qa/check_book.mjs <id>` for **every** book in `books/catalog.json`.

## How a book loads

```mermaid
flowchart TD
  lib[index.html library] -->|"reader.html?book=id"| reader[reader.html]
  reader --> app[engine/viewer/app.js]
  app --> book[engine/book.js]
  book -->|fetch| bj[books/id/book.json]
  book -->|import| sol[books/id/solutions.js]
  book -->|import| wid[books/id/widgets.js]
  app -->|fetch| lay[books/id/layout.json]
  app --> pages[sheets: page image + overlay + ink canvases]
  pages --> answers[answers.js: fit boxes, reveal steps]
  pages --> links[links.js: review links]
  pages --> ink[ink/ink.js: Pencil ink]
```

- `book.js` reads `?book=`, loads the book, and exports `BOOK`, `BOOK_DIR`, `STORAGE`, `SOLUTION_BY_ID`, `hasGraphic`, `mountGraphic` and `pageImage`. With no book, or an unknown id, it sends the reader back to the library.
- `app.js` builds one `.sheet` per page: a background `<img>`, an `.overlay` for answers and links, and canvases for highlighter and pen ink. It handles pan and zoom, which use a CSS transform rather than native scrolling, plus toolbars, thumbnails, the jump list, presentation mode and keyboard shortcuts.
- In presentation mode, `showPage()` records the fitted scale in `present.base`. When a pinch has zoomed past it (`presentZoomed()`), one-finger drags pan with momentum instead of turning or springing back the page, and a resize that leaves the width unchanged (Safari bars sliding) keeps the zoom. A one-finger double tap, or pinching back below the fit, returns to `showPage()`.
- `answers.js` sets every answer at the book's type size (`BOOK.answerScale`, default 1). At reader size 100% it tries, in order: the authored layout, long equations broken before "=", tall boxes cut into side-by-side columns (`split()`), then a flowing wrap that may scroll inside the region (visible `.qa-bar`). In a wrapped box (`fitInWidth`) a step that is too long breaks before "=", and its reason moves to the end of the last row (`.ln.tuck`); a reason drops under its step (`.ln.drop`) only when even that row has no room. When the region's width forces such a break, the answer (or its last part column) may also use the button strip if that avoids the break, and the buttons move into the page margin (`answerRight`). The strip of buttons is always placed after the working's right edge; when the region's edge or a figure beside it leaves no paper there, the strip goes past the ink into the margin instead of covering a step of maths. It is placed again after every reveal (`paint`) and once more after the layout settles (`layoutAnswers`), so a strip measured against a half-built answer never stays on the working. That strip, and the buttons, stop 14 pt short of a figure beside the region. Each step line is only as wide as its text, so the grey placeholder bar cannot run past the working onto a figure. Parts printed side by side as `(a)` `(b)` on one row get each answer box under its own label (`partColumns`). Authored `space` on a question opens the page under that region; a reader size other than 100% grows the region and opens the page the same way (`growSheet`). Reveal, wheel and drag scroll a long answer before moving the page.
- `media.js` lays each `book.json` `media` entry over its page region: a `<video>` showing its poster (the last frame) plus a round button on the panel's corner. The button carries `data-media`, so the world click handler toggles play, pause and replay in every tool, as it does for `data-act` answer buttons. The panel's third child is a scrubber range input (`media[].scrub` places it in page points); it is appended **last** and painted above the video (`styles.css`: video `z-index: 0`, scrubber `5`, play button `6`), with its own solid pill, a 4 px dark track and an orange-ringed thumb — a pale 3 px track disappeared on one teacher's screen. Only the scrubber and the button take pointer events, so the pen draws everywhere else on the panel.
- `guide.js` makes the film button (`guideButton`, `data-act="guide"`) that `answers.js` puts in the control strip of a question listed in `book.json` `guides`, and `openGuide` shows its video in a modal sized to the video's aspect ratio. The modal has its own bar (play/pause, a seek slider and the time), not the native controls, so nothing covers the figure. Escape closes it; Space or K toggles play, and the arrow keys seek by 5 s.
- `endpages.js` reads `book.json` `endPages`. `app.js` adds one sheet per entry after the printed pages, with `data-label` (shown in the page label and thumbnail) and `data-thumb` (the thumbnail image; a sheet without one gets a coloured tile). A deck sheet has class `deck` and `data-no-ink`, which `ink.js` honours for every tool except the laser. `engine/deck/deck.js` draws the cards and keeps progress in localStorage (`<storage>-deck-<key>`); its `checkDeck()` is what `check_book.mjs` uses to validate a deck, before tapping through every card with a finger.
- `links.js` finds `q` phrases in `layout.json` text, measures the marked answer parts, and draws the markers, tags and leaders. Question-side markers are dashed (then solid) boxes; answer-side markers are coloured dotted underlines (solid when open), with a transparent hit area so a tap still toggles the link. Nested `.lk-*` pieces drop each underline by 2.6 pt so they stay readable. On a scrolling answer only the lines in the window are marked.

## Coordinates

Everything on a sheet uses PDF points (595.32 × 841.92 for A4), the same units as `layout.json`, so overlays line up with the page image at any zoom. Strokes are also saved in points, so ink stays aligned after rotation or a zoom change.

## An animation panel shows nothing before it is played

A `media` panel used to show its poster at rest, and the poster is the clip's **last** frame — but a clip that
starts from an empty panel (p1's division, p3b's `Let p(x) = …`) painted its first step on frame 0, so the answer
was on show before the play button was pressed (teacher, 2026-12-02).

`engine/viewer/media.js` now puts a white `div.media-curtain` inside every panel, before the button and the
scrubber in DOM order:

- **The video's own rectangle, not the region's.** `inset: 0` on the panel, which is exactly the video's box
  (`width/height: 100%`, `object-fit: fill`), so there is never a margin of poster round the edge. Measured:
  edges within 0.6 px of the video's `getBoundingClientRect()` on all five sm05a clips.
- **z-order: video < curtain < ink < scrubber < play.** The video and the curtain both carry `z-index: 0`, and the
  curtain is painted after the video (DOM order); the ink canvases are later siblings of the `.overlay` the panel
  lives in, so they paint above both; the scrubber (`5`) and the play button (`6`) are positive z-index and paint
  above everything, as before. Do **not** give the curtain `z-index: 1` — a positive z-index would lift it above
  the z-index:auto ink canvases and hide the reader's strokes.
- **`pointer-events: none`**, so the pen still draws over it and the controls still take the tap.
- **Lifted for good on the first `play`, or on any seek past 0.01 s** (`syncBar`, which runs on `timeupdate`,
  `seeked` and `loadedmetadata`). The class `.media-started` then sets `visibility: hidden`; a return to 0, a
  replay, or a pause never brings it back. A reload is a fresh visit and covers the panel again.
- **Nothing in the clip changes.** The poster stays (it is behind the curtain), so no mp4 is re-rendered for this.
- **Out of the PDF and out of print.** `export/export.js` paints the page image, the `.abox` lines, the marked
  answers and the strokes only, so a panel never reaches the export; the browser's own print gets the poster back
  through `@media print { .media-curtain { display: none !important } }`.
- Page hints (`.media-hint`) already wait for the first play (`paintHints`), so they are off while the curtain is
  up and the curtain does not need to know about them.

`guide_check` measures this in painted pixels, not in settings (§2.2 of [04-qa-and-release.md](04-qa-and-release.md)).

## Storage on the device

| Key | Where | Contents |
| --- | --- | --- |
| `<storage>-ebook` | IndexedDB, store `kv`, key `strokes` | all ink for the book |
| `<storage>-ui` | localStorage | revealed steps per question, tool, toolbar dock, link hints on or off |
| `<storage>-deck-<key>` | localStorage | flashcard order, answers and current card for an end-page deck |
| `library-last` | localStorage | the last opened book, for the library's Continue button |

`storage` comes from `book.json`. JM26 (B) uses `jm26b`, which keeps the names from before the databank (`jm26b-ebook`, `jm26b-ui`), so existing ink survived the change.

Safari may delete a website's data if it isn't opened for about a week. Adding the site to the Home Screen protects it. "Save ink file" exports a backup.

## Offline (service worker)

`sw.js` serves code network-first, so a reload picks up changes while online. Images, vendor files and page JPEGs (`/assets/`, `/vendor/`, `/pages/`) are served cache-first. Videos (`/media/*.mp4`) are cached whole and answered from the cache with a 206 slice for each `Range` request, because Safari only plays video that way. **Bump `CACHE` on every release.**

**The cache version is also the data version.** `engine/book.js` reads `CACHE` out of `sw.js`
(`fetch("sw.js?stamp=" + Date.now(), { cache: "no-store" })`, regex `CACHE = "…"`) and fetches
`book.json`, `layout.json`, `solutions.js`, `widgets.js`, the page images, the clips (and the
deck / infographic modules) as `…?v=ebooks-vNN`; `versioned()` is exported from `book.js` for
anything else that must follow. A worker only answers urls it has stored, so a new release's
query is a miss even for an old, stuck cache-first worker: that is how a release reaches an
iPad whose worker never updated, which was the sm05a p1 "old typed answer + no scrubber"
report of 2026-11-27. Two consequences:

- the worker stores **both** keys for a `?v=` response (its own and the plain one), because
  offline `book.js` cannot read `sw.js` and falls back to the unversioned urls;
- `sw.js` itself is never cached by its own fetch handler: a cached copy would name a release
  that is not the one being served;
- **every versioned load has a one-shot fallback to the plain url.** `book.js` exports
  `fetchWithFallback` (book.json, layout.json), `importWithFallback` (solutions.js, widgets.js, a
  deck), `loadImage` (page images and thumbnails) and `loadVideo` (clips and posters). A failure
  retries the same url without `?v=`, logs one `console.info("[book] … retrying without ?v=")`,
  and never throws. This is the insurance for the release moment: the worker's `activate` deletes
  the old cache while a page may still be loading, and a request that loses that race is answered
  with an error that an `<img>` never retries — the reader then sat on a blank beige sheet with
  only the toolbar (teacher's report, 2026-11-27). A page image that fails on **both** urls puts
  "page image failed — reload" (`.bg-error`) in its sheet instead of staying blank.
- `activate` deletes older caches with `Promise.allSettled` (one rejected delete must not cancel
  the rest or reject `activate`), and the fetch handler looks **only in the current cache**
  (`caches.open(CACHE).then(c => c.match(request))`) instead of `caches.match()`, which walks
  every cache on the origin — a delete racing such a lookup is exactly how an in-flight image
  could be lost.

`tools/qa/release_probe.mjs` proves all of this, including a reload under a stuck worker, a real
offline reload with the server closed, a forced 500 on every `?v=` url (all page images must come
back from the plain urls) and a page image refused twice (the sheet must say so).

**The engine is not url-versioned — it is fetched with `cache: "no-store"`.** The book's data files
and page images carry `?v=`, but the engine (`engine/book.js`, `engine/viewer/*.js`,
`engine/styles.css`) is a module graph with too many imports to tag one by one, so `sw.js` answers
every non-media request (HTML, JS, CSS, JSON) from `fetch(request, { cache: "no-store" })` and keeps
its own copy only as the offline fallback. What the old behaviour looked like (teacher, 2026-11-27):

- **the play button showed, the scrubber never did.** The button comes from `book.json`'s `media`
  entry (page DOM), while the scrubber is *created* by `engine/viewer/media.js` and *styled* by
  `engine/styles.css`: a cached old pair drew the panel and its button and silently omitted the
  strip, next to a brand-new `book.json`. Any "new data, old engine" mix looks like this — a control
  that exists but is unstyled or missing, with no console error.
- The reader now prints the release it is running as a 10 px `v73` beside the page number
  (`#build`, from `book.js` `DATA_VERSION`, `v?` when `sw.js` could not be read). A stale page is
  therefore visible in one glance, and a screenshot carries the version with it.
- `release_probe` poisons `media.js` and `styles.css` in the worker's cache on purpose and reloads:
  the network copies must win (the scrubber exists and is styled `z-index: 5`).

**The worker does not call `clients.claim()`.** A worker that claims a page which is already open tears
that page's in-flight requests down: on a **first visit** the teacher pressed play and the clip went
`error → abort → emptied → loadstart`, the loader swapped in the plain url and the video restarted at
0 s (2026-11-27; visits 2 and 3 were fine because the worker was already in control). So the worker
serves the **next navigation** instead — a first visit is answered by the network end to end, and the
data urls are versioned anyway. Consequence to remember: the cache fills from the second load, not the
first.

`loadVideo` also keeps its place across a fallback: it remembers the position (`timeupdate`) and
whether the viewer had asked for play, and on `loadedmetadata` after the swap it restores
`currentTime` and resumes if it was playing. Every media error is logged once with
`MediaError.code`/`message` — or the fact that there is **no** `MediaError`, which is what an aborted
request looks like.

`release_probe` opens the book in a **brand-new profile** (nothing installed) and presses play: after
3.6 s the clip must be at `currentTime > 2`, playing, with no `abort` event and its `?v=` url intact.
That is the first-visit case the teacher hit.

## Ink and Apple Pencil: lessons learned

These cost real debugging time on JM26 (B). Keep them in mind when touching `engine/ink/` or the pointer code in `app.js`:

- **Input model.**
  - Pencil (`pointerType: "pen"`) draws, a finger scrolls and zooms, and a mouse draws.
  - Touches are ignored while the Pencil is down and for 500 ms after (palm rejection).
  - Only the pointer that started a stroke (`activeId`) can move or end it; otherwise a lifting palm ends the Pencil stroke.
- **Safari holds back quick strokes** while it checks for a double tap or a scroll. `claimStylus` calls `preventDefault()` on stylus touch events in drawing tools. `gesturestart` is also prevented, to stop whole-app zoom.
- **`getCoalescedEvents()` is empty on `pointerdown`.** Fall back to the event itself, or the first point is lost and a quick tap leaves no dot.
- **Canvas memory.**
  - iPad Safari limits each canvas to about 16.7 MP, and limits all canvases together by memory.
  - Only pages near the screen that have ink get full-size canvases (`MAX_PIXELS` = 5e6). Pages far away are released to 1 × 1 and repainted on return.
  - Zoomed past that, a canvas covers only the screen plus a margin (`VIEW_MARGIN`, `VIEW_PIXELS`), positioned in page units, so ink stays at screen sharpness. Panning keeps the current view while it still covers the screen, then repaints. The live layer clears only the box it last painted.
  - The stroke in progress is drawn on its own `live` layer; lifting the Pencil adds just that stroke to the page.
- **Saving.** Saves are debounced by 1.5 s and never run mid-stroke. Ink is flushed immediately on `visibilitychange` (hidden) and `pagehide`.
- **Smoothing and pressure.**
  - perfect-freehand with `smoothing` 0.5, `streamline` 0.3 and `last: true`;
  - a pressure curve that lifts light touches;
  - taper scaled to stroke length (at most 8 pt, 30 % of the length), so short strokes keep their body;
  - a pen mark whose bounding box has a diagonal under size + 3.5 pt is drawn as round dabs (`dab()` in `render.js`), not by perfect-freehand. perfect-freehand drops the points of such a short stroke and tapers both ends to nothing, so a Pencil tap, which always wobbles a little, drew a mark 0.02 pt wide: dots were nearly impossible and short dashes vanished. `check_book.mjs` taps a jittery pen and fails if no dot shows;
  - predicted events where Safari provides them.
- **Snapping.**
  - Holding still for 520 ms recognises a line, rectangle, ellipse or triangle (`shapes.js`).
  - The highlighter snaps to the text rows of `layout.json`, and to per-character boxes in the revealed answers, so part of a line can be highlighted.
- **Stroke model.**
  - Each stroke is `{ id, page, tool, color, size, points: [{x, y, p, t}], shape?, cut? }`. `page` is the sheet key (`p3`).
  - Undo history entries are `add`, `swap` (removed/added) and `clear`, capped at 120.
- **Finger gestures.** A two-finger tap undoes and a three-finger tap redoes. Either is cancelled by more than 14 px of movement, or by holding longer than 450 ms.

## Maths rendering

- KaTeX renders with `trust` for `\htmlClass` only; that's how `L()` marks link parts.
- `plain()` in `answers.js` turns each step into readable text for the PDF export.
- Layout runs twice: once at load and again after `document.fonts.ready`, because KaTeX fonts change line widths.

## Testing tips (headless Chrome)

- Emulate the iPad with viewport 1180 × 820, `deviceScaleFactor: 2`, `isMobile` and `hasTouch`.
- Send Pencil input with CDP `Input.dispatchMouseEvent` plus `pointerType: "pen"`, and touches with `Input.dispatchTouchEvent`.
- Keep test points inside the visible viewport; points below it hit `<html>`, not the sheet.
- The reader pans with a transform, so `scrollIntoView` does nothing. Navigate with `location.hash = "<sheet key or question id>"`; a question id wins when it equals a sheet key (`p2`). Fine-tune the position with `page.mouse.wheel`.
- To read saved ink immediately, fake `document.visibilityState = "hidden"` and dispatch `visibilitychange`, then read IndexedDB.
- A static server for tests must send `.mjs` as `text/javascript`, or the freehand module fails to load.
