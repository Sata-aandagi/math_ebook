# SM05 (A) More about Polynomials (`sm05a`)

| | |
| --- | --- |
| Form | S5 |
| Book id / storage | `sm05a` (never rename) |
| Source | `books/sm05a/source/` — QUE 15 pages, ANS 14 pages, offset −1 |
| Status | live (local) |
| Live | `reader.html?book=sm05a` |

## Source facts

- Page structure: p1 cover; **Section 1 Long Division** p2 (summary + Practice 1), p3–p4 (Q1–Q6, Challenge Zone Q7); **Section 2 Division Algorithm** p5 (summary + Example 2, printed), p6–p8 (Practice 2, Practice 3, Q8–Q16); **Section 3 Remainder Theorem** p9 (summary), p10 (Practice 3a, 3b), p11–p14 (Q17–Q29); p15 Challenge Zone Q30.
- Answers in the ANS are printed in a red frame, laid out as a long-division grid or an aligned `=` chain; final answers underlined. Example 2 is a printed worked example (no red frame).
- MC answers from the ANS: P3b **B**, Q24 **D**, Q25 **D**, Q26 **D**, Q27 **D**, Q28 **C**, Q29 **B**, Q30 **D**. The printed answer squares sit at the right margin on QUE p10, p13, p14, p15.

## Question map

| Section | Questions | Pages | Notes |
| --- | --- | --- | --- |
| Long Division | Practice 1, Q1–Q6 | 2–4 | Divisions written as a KaTeX `array` grid, sentence beside it, as the key does |
| Division Algorithm | Example 2, Practice 2, Practice 3, Q8–Q16 | 5–8 | Example 2 is printed → `printed: true`; Q12 has parts (a) and (b) |
| Remainder Theorem | Practice 3a, 3b, Q17–Q20, Q22–Q29 | 10–14 | Q17 = 5 boxes, Q18 = 3 boxes; MC working placed right of the options |
| Challenge | Q7, Q30 | 4, 15 | Q30 keeps the key's handwritten order (put x = 0, then x = −1) |

## Special cases

- `extract.footer: 786` — the printed page number sits at y ≈ 791; the starter default (822) put regions over it.
- MC overrides: region moved to `x0 = 140` (right of the options) and `square` set to the printed answer box on QUE p10 (P3b), p13 (Q24–Q26) and p14 (Q27–Q29), p15 (Q30); `letter` filled from the ANS.
- `space` opened under long answers so they show whole instead of scrolling: p1, q1, q2, q4, q5, q6, q7, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18, q20, q22, q23, q27, q28, q29, p2, p3, p3b. Every cut falls at the region's own bottom edge, above the footer.
- Question 21 does not exist in the worksheet; numbering follows the paper.

## Long division (`DIV()` / `divLines()` in `solutions.js`)

> The generalised rules now live in [03-authoring-style.md](../03-authoring-style.md) §9 (Long
> division and aligned equation blocks). This section stays as the record of how they were found.

- One array, one cell per line of the sum, so every line shares the same power
  slots: a term sits under the same power, a sign under the same sign, and a
  bare `x` is padded so it lines up with the `x` of a wider coefficient.
- The divisor and its bracket (`\Big)`) stand **in the dividend's own line**, so
  they share its baseline.
- The rule is a zero-width `\mathrlap` overline, lifted by a `\rule{0pt}{1.18em}`
  strut to the bracket's tip, drawn `0.54 em` to the left of the cursor that
  follows the bracket (`ruleOver()`): the `\mkern` pair sits **outside** the
  rlap, because a negative kern inside one moves the dividend's line itself.
  The overline pads its own right end by 3mu, the same as the `\,` after the
  bracket, so widening by 0.54 em alone ends the rule level with the bars.
- Every bar is `\underline{...}` of that line, padded out to the grid's right
  edge, minus one thin space (KaTeX pads an underline by 0.2 em); a line whose
  first sign comes after the first slot opens the underline with `{}` so the
  sign keeps binary spacing and the line does not shift left.
- A sum whose leading term is negative carries a phantom `-` in the other
  lines' slot-0 filler, so digits still line up, and its own `-` opens with `{}`
  (the rule's rlap is an ord atom, so a bare `-` after it would take binary
  space in the dividend's line only).
- Q7 has no numeric coefficients, so its grid is written out by hand
  (`Q7DIV`): the three working lines start under the dividend's `+kx`
  (`\hphantom{x^{3}-kx^{2}+{}}`), and the widest of them
  (`x^{3}-kx^{2}+kx-k^{2}`) sets the rule's width and every bar's right end.

## Equation blocks

- `eqBlock(rows)` — equals in one column (`\begin{array}{rl}`, `&{}=`).
- `eqSym(rows)` — the same with a ∵/∴ at the left margin, as the key's P3b/Q29.
- `eqOr(rows)` — adds the `or` branch, its own equals column, as P3a/Q19/Q20.
- P3b and Q29 use four/five separate blocks, each with its own `=` column,
  exactly as the key sets them.
- Practice 3 and Q16 compare coefficients in two `eqBlock`s (`0 = 10m-10` /
  `m = 1`, `-11 = n-80` / `n = 69`), so each pair's `=` sits in one column; the
  key's red and green circles mark exactly those two pairs.
- `eqParts(width, groups)` sets one block as the run of parts the reader reveals
  one step at a time: one group per step, a group being a list of rows and
  optionally a line of prose. `width` is the block's widest left-hand side; every
  row is padded to it with `\smash{\hphantom{…}}` and its own wording laid over
  that with `\mathllap`, so each part keeps the equals column of the whole block.
  `&{}\mathrel{=}` rather than `&{}=` keeps a bare `=` at brace depth 0 out of the
  reader's `=`-breaking fallback, which would otherwise cut the array.
- The parts, as the key's marks have them: Practice 3a, Q19 and Q20 in 5 (the
  prose joining the first equation), Q22 in 10, Q23 in 9, and Q24–Q28 in
  7/7/5/7/7. A part ends where the working changes tack: statement, substitution,
  simplification, factorising, solving.
- An MC answer's letter box (`.mcl`) appears with the last part, not as a part of
  its own — it is not a step.

## Graphics

None. `book.json` sets `"widgets": false` and `widgets.js` is the empty template, so
no question shows a graphic button at all (the old demo button came from the
template's registry and survived in browsers that had cached `widgets.js`).

## Review links

None. This chapter is algebra only: no word problem has a phrase that maps to one step, so per the style guide no links were added.

## Solution guide (Practice 1)

Practice 1's answer **is** the clip. There are no typed answer boxes for p1 (`printed: true`, and its
steps live in `export const P1_STEPS` rather than in `SOLUTIONS`, so no stale file can draw them), and
`book.json` puts `media/guide-p1.mp4` on p1's answer space on page 2 —
`[36.5, 524.0, 563.0, 785.28]`, 526.5 × 261.28 pt. The reader's controls are the panel's own round
button on the region's top-right corner and a **scrubber** in the white band below the working; the
panel takes no pointer events (a stroke across the scrubber seeks, anywhere else it inks), so the pen
draws on the video (the ink canvases sit above the overlay). No dialog, no film button in a strip.
The scrubber is an opaque pill (`rgba(255,255,255,.94)`, 1 px border, 4 px `rgba(17,17,17,.38)` track,
orange-ringed thumb), the panel's **last child**, painted above the video (video `z-index: 0`,
scrubber `5`, play button `6`) — a pale 3 px track had been invisible on the teacher's screen, so
`guide_check` now clips its pixels and demands the track and thumb colours.

| | |
| --- | --- |
| `books/sm05a/media/guide-p1.mp4` | 968 KB (991 126 B), H.264 high, yuv420p, **1600 × 794**, 30 fps, **2031 frames**, **67.70 s**, no audio |
| `books/sm05a/media/guide-p1.jpg` | 22 KB (22 599 B), 1600 × 794 — frame 0, the plain sum of part (a) at 1:1 |
| `books/sm05a/media/guide-p1.html` | the stage (≈45 KB); it imports p1's tex as `P1_STEPS` from `../solutions.js` |
| `book.json` | `"media": [{ "page": 2, "region": [36.5, 524, 563, 785.28], "src": "media/guide-p1.mp4", "poster": "media/guide-p1.jpg", "title": "Play the solution of Practice 1", "scrub": { "left": 386, "width": 120, "top": 239.6, "height": 14 } }]` — no `guides` entry |
| `layout.json` | p1's region is the same `[36.5, 524, 563, 785.28]` (also an `extract.overrides.p1.region`, so a re-extract keeps it); its old `space` is gone, so page 2 is the printed page |

**The region is the printed frame's interior, minus the question belt — and 8 pt more.** Measured in
`pages/p02.jpg` (3.00 px/pt): the frame's lines are x 35.8–563.5, y 477.7–786.8 pt, but the top 38 pt
of that frame is the two printed questions — `(a)` at 483.9–497.9, `(b)` at 501.9–515.9 (ink to
**515.0**). The teacher wants the **panel itself** at least 8 pt under that ink (2026-12-01: the first
highlight was touching the question), so the panel starts at **524.0** — 9.0 pt clear — and stops just
above the frame's bottom rule (785.28): 526.5 × 261.28 pt, which is **1600 × 794 px** (0.01 % skew).
A panel that took the whole frame instead would hide the questions the answer belongs to.

**Both parts side by side, at 1:1** (teacher, 2026-11-27: "final solution 用 100% 字級，唔准縮";
the 0.81 pull-back was rejected). (a) on the left and (b) on the right on **one top line**, each label
over its own division and each division followed by its own one-sentence conclusion — the answer
sheet's own arrangement. The type is the book's: `.abox` metrics (12.5 px serif, `line-height` 1.32,
KaTeX 1.04em) at 3.0389 px per page point, so 12.5 pt of type is 38 px of the 1600 px frame. The stage
**is** the frame — there is no camera and no pull-back; the last frame is the typed answer.

Measured at 12.5 px after `document.fonts.ready`: (a) **237.8 pt** wide, (b) **246.8**, a **24 pt**
gutter, margins **8.95 pt** each, **9 pt** from the frame's top to the labels. Heights: (a) **183.9**,
(b) **152.7** in 261.28 pt of region, so 77 pt of white is left below for the callouts. A stacked pair at
100 % could not fit: the two divisions need 240.0 pt and the two conclusions 33.2 — **273.2 pt with no
labels at all** — inside 261.28 pt. Side by side needs only the taller of the two.

Row-by-row against the reader's own typed box (the same tex in `engine/styles.css` `.abox` at `--k: 1`,
rendered at 12.5 px): every one of (a)'s 8 rows and (b)'s 6 rows sits within **0.00 pt** of the reader's
(the largest deviation is 0.00 pt, tolerance 1), and the block heights are identical to the reader's
content box (183.9 / 152.7 pt). The stage pads `.block` and `.concl` with the reader's `.ln` line box
(0.06em above, 0.5em below), so there is no staging leading to accuse.

**The device** (the teacher's): every operation lights **all** the terms it involves at the same
moment; SUBTRACT has no callout at all (the product row is bracketed in place with a red minus);
BRING DOWN takes the whole intact tail at once with downward arrows to its landing; and each part ends
with the answer's own conclusion, its quotient tied to the division's quotient row in **blue** and its
remainder to the last remainder in **green**. **Every beat holds 3 s** (3.0 ± 0.15 s), with its own
entry and exit animation inside the beat — the 3.4/3.6 s of the first cut were rejected as too slow,
and a 2 s cut as too quick to read.

**Where each callout goes** (teacher, 2026-11-27 — supersedes the side column and every leader): at the
**lower left of the step it belongs to**, its left edge on the left edge of the beat's leftmost
highlighted ink, its top **8 pt under the bottom of the beat's lowest row** (the rows it highlights and
the row it writes), so the box never comes within 8 pt of its own step (it was 4 pt; the teacher asked
for the gap). It may lie over anything else — a finished row, the other column, a conclusion, the
page's printed text — but never over the step itself, and the audit measures that overlap in px² and
demands zero. Every measured gap is **8.0–8.3 pt** (floor 8). **No leaders, no arrow heads:** the box
is the whole pointer. BRING DOWN keeps its two (one in (b)) downward arrows from the intact tail to
the landing terms; its box has no leader either.
One box had to be clamped: (b) BRING DOWN wanted its left edge on the `+5` at the far right, so it was
slid **46.7 pt** left to stay inside the frame (type untouched); the (b) 0-coefficient remark is slid
**3.4 pt** left for the same right edge. No other beat needed clamping, and no box leaves the frame.

**The zero coefficient** (teacher, 2026-11-27; a general rule, see
[03-authoring-style.md](../03-authoring-style.md) §10.2). (b)'s key writes the missing x as `0x`.
Two standalone remarks say so, each **3.0 s**, and during a remark nothing else on that part is lit:

- `b1` **"Give each missing power a 0 coefficient"** — lights **the divisor's `0x`** only.
- `b4` **"Add a 0 coefficient for missing power"** — lights **only the product row's `0x²`** (of
  `−8x³ + 0x² − 12x`), not the divisor's `0x` (teacher, 2026-12-01: by then the divisor's `0x` is
  already on the page, and this step only refills the product). The sentence used to carry a second
  clause; the teacher trimmed it to this one sentence on 2026-11-27.

Neither remark shows a label word any more: the box is its sentence plus the `n / N` counter
(teacher, 2026-12-01); the ordering beat of q2/q4, by contrast, is labelled `Rearrange`.

**The 19 moves.** `lights` is what is tinted together in one beat; `writes` is the row the move
produces. Every beat is 3.0 s.

| # | label | callout arithmetic | lights (same moment) | writes |
| --- | --- | --- | --- | --- |
| a1 | DIVIDE | 4x³ ÷ x = 4x² | 4x³ (dividend lead), x (divisor), 4x² | quotient 4x² |
| a2 | MULTIPLY | 4x²(x−3) = 4x³−12x² | x−3, 4x², the product row | 4x³−12x² |
| a3 | SUBTRACT | — (bracket + red minus) | 4x³−8x², 4x³−12x², 4x² | 4x² |
| a4 | BRING DOWN | −9x + 28 | the dividend's −9x and +28, and their landing terms | 4x²−9x+28 |
| a5 | DIVIDE | 4x² ÷ x = 4x | 4x², x, 4x | quotient 4x |
| a6 | MULTIPLY | 4x(x−3) = 4x²−12x | x−3, 4x, the product row | 4x²−12x |
| a7 | SUBTRACT | — | 4x²−9x+28, 4x²−12x, 3x+28 | 3x+28 |
| a8 | DIVIDE | 3x ÷ x = 3 | 3x, x, 3 | quotient 3 |
| a9 | MULTIPLY | 3(x−3) = 3x−9 | x−3, 3, the product row | 3x−9 |
| a10 | SUBTRACT | — | 3x+28, 3x−9, 37 | 37 |
| b1 | (no label) | "Give each missing power a 0 coefficient" | the divisor's `0x` | — |
| b2 | DIVIDE | −8x³ ÷ 2x² = −4x | −8x³, 2x², −4x | quotient −4x |
| b3 | MULTIPLY | −4x(2x²+3) = −8x³−12x | 2x²+0x+3, −4x, the product row | −8x³+0x²−12x |
| b4 | (no label) | "Add a 0 coefficient for missing power" | only the product's `0x²` | — |
| b5 | SUBTRACT | — | −8x³+6x²+10x, −8x³+0x²−12x, 6x²+22x | 6x²+22x |
| b6 | BRING DOWN | +5 | the dividend's +5 and its landing | 6x²+22x+5 |
| b7 | DIVIDE | 6x² ÷ 2x² = 3 | 6x², 2x², 3 | quotient 3 |
| b8 | MULTIPLY | 3(2x²+3) = 6x²+9 | 2x²+0x+3, 3, the product row | 6x²+0x+9 |
| b9 | SUBTRACT | — | 6x²+22x+5, 6x²+0x+9, 22x−4 | 22x−4 |

**Conclusions** (the answer's own `t()` steps, tinted ties at the end of each part):

- (a) `∴ Quotient = 4x²+4x+3, Remainder = 37.` — blue: the sentence's quotient ↔ the quotient row
  `4x²+4x+3`; green: `37` ↔ the last `37`.
- (b) `∴ Quotient = −4x+3, Remainder = 22x−4.` — blue: `−4x+3` ↔ the quotient row; green: `22x−4` ↔
  the last `22x−4`.

**Timeline.** Frame 0 (the poster) is the plain (a) sum at 1:1, in the left column. (a) runs 0 → 34.9 s:
ten 3 s beats, the first at 0.9 and the last ending at 30.9; conclusion 31.4, blue 32.1, green 33.1,
hold. (b) fades in beside it from 35.0 (no camera move), and its nine beats run 36.7 → 63.7 — b1
36.7, b2 39.7, b3 42.7, b4 45.7, b5 48.7, b6 51.7, b7 54.7, b8 57.7, b9 60.7 — conclusion 64.2,
blue 64.9, green 65.9, hold to **67.70 s** (2031 frames).

- **One whole tail per bring-down.** `P1A` prints the 28 in two rows (`[null,4,-9,28]`,
  `[null,null,3,28]`). This cut brings `−9x + 28` down **once**, at a4, into the working row; the
  next subtraction therefore reads `(4x²−9x+28) − (4x²−12x) = 3x+28` (a7) and the last one
  `(3x+28) − (3x−9) = 37` (a10). There is no separate `+28` beat.
- **Terms are read back from the rendered array**, never from a second copy: innermost KaTeX atoms,
  `\phantom` atoms skipped by their transparent colour, a row split at `+`/`−`. A term is shown by
  fading its atoms where they already stand, so the division never moves.
- **Callout geometry is measured, not drawn.** Per beat: box left = the beat's leftmost highlighted
  ink, box top = the beat's lowest row's ink bottom + 8 pt, both slid back inside the frame if needed.
  The audit reports the rect in page points, the overlap with the beat's own rows (0 px² required) and
  with everything else (allowed, area printed), plus the clamp shift. It also proves that `GUIDE` draws
  no leader at all and that arrows appear only on the two BRING DOWN beats.
- **The bring-down arrows** start under the dividend's terms and end on the landing terms; the
  subtraction bars span the whole row in this book, so the arrows pass that one rule — the audit checks
  them against glyph ink only (0 hits) and reports the rule separately.
- **The zero-padded product rows** of (b) are the key's own (`−8x³+0x²−12x`, `6x²+0x+9`); the callouts
  give the product itself and the audit compares them ignoring `+0x²`/`+0x` on either side.
- **The scrubber** is a range input inside the panel, `pointer-events: auto`, at
  `{left: 386, width: 120, top: 239.6, height: 14}` — the white band under the working, below the callout
  band (which ends at 251.7 pt on (a)) and clear of both conclusions. It covers **1.2 %** of the panel;
  the pen still draws on the rest, and `input` is already in the ink module's ignore list, so a stroke on
  it seeks and leaves no ink. `guide_check` proves both.
- **Built with the HTML stage route** (no Manim in this starter): `node tools/render_guide.mjs sm05a p1
  --scale 2` screenshots 2031 frames at 3200 × 1588 and ffmpeg downscales to 1600 × 794; the poster is
  frame 0 written from the same run. Rules for the next clip:
  [03-authoring-style.md](../03-authoring-style.md) §10–§10.2.
- **Checked:** `node tools/qa/guide_audit.mjs sm05a p1` — 17/17 moves' results match the rows they
  write, both remarks light exactly their named terms and stand alone, **no box covers its own step
  (0 px² on every beat)**, **no leader is drawn**, no box leaves the frame, only BRING DOWN has arrows
  and they cross no glyph, captions follow the label rule, and the panel sits **9.00 pt** under the
  question's ink (log: `reference/guides/audit-p1.txt`). `node tools/qa/guide_check.mjs sm05a p1` — **39 checks**: the panel
  is exactly the region, starts below the printed question lines (524 vs 515.9) and **8.1 pt** under it,
  the page holds the
  panel and **no answer elements at all** (`.media` 1, `.qa` 0, `.abox` 0, `.ln` 0), the video's edges
  sit on the panel, aspect 2.0151 vs 2.0151, ▶ / ❚❚ / ↻ work, the scrubber is inside the panel, 1.2 %
  of it, seeks on drag and on a pen stroke without drawing, the poster is pure white at the corner, and
  a pen stroke over the video is still there after a reload, above the video. `check_book.mjs sm05a
  --shots` — clean; `sm05b` — clean (2 pre-existing scroll warnings). Frames pulled back out of the MP4
  at a1/a2/a3/a4/a7, the two remarks, b3, both conclusions and the end are in
  `reference/guide-stills/`; the page-2 proof (the printed questions above, the panel in the answer
  box) is `reference/guides/sm05a-p1-inline-playing.png`.
- **The leftover typed (b) answer the teacher saw** (`06-pb-leftover-old-solution.png`) came from a
  browser holding an older `solutions.js`: `printed: true` is only a flag, and `buildOverlay` draws a
  non-printed solution's boxes, so the old file still drew them under the clip. The flag is no longer
  the only guard — p1's steps were moved out of `SOLUTIONS` into `P1_STEPS` (2026-11-27), so there is no
  file that could draw them. A fresh profile shows `.qa` 0, `.abox` 0, `.ln` 0 and no
  Quotient/Remainder text anywhere on page 2.
- **Printing:** the PDF export rasterizes the page image plus ink, so the printed/exported page keeps
  the blank answer space for p1 — the answer is screen-only by design. Reverting is the `printed: true`
  line (and p1's steps back into `SOLUTIONS`), the `media` entry and p1's `space`.

## Solution guides (Q2 and Q4)

Q2's and Q4's answers are clips too — `printed: true`, `boxes: []`, and their tex lives in
`Q2_STEPS` / `Q4_STEPS` (outside `SOLUTIONS`, like `P1_STEPS`, so no stale file can draw them). Both
use one stage module, `media/onediv.js` (the p1 device for a single division: the same tints, red-minus
bracket, remark boxes, callout rules and audit), with a thin page per question telling it the region and
the beats: `media/guide-q2.html`, `media/guide-q4.html`.

| | q2 | q4 |
| --- | --- | --- |
| region (page 3) | `[66, 260.2, 546, 408.4]` = **480 × 148.2 pt** | `[66, 620, 546, 782]` = **480 × 162 pt** |
| clip | 1600 × 494, 1047 frames, **34.90 s**, 499 247 B | 1600 × 540, 957 frames, **31.90 s**, 406 576 B |
| poster | 16 666 B | 18 327 B |
| beats at 3.0 s | **10** (1 ordering remark + 3 × DIVIDE/MULTIPLY/SUBTRACT) | **9** (3 remarks + 2 × DIVIDE/MULTIPLY/SUBTRACT) |
| scrub | left 352, top 130.2 (120 × 14) | left 352, top 143.2 (120 × 14) |

**Both fit at 1:1, nothing scaled.** The frame is 1600 px for 480 pt, so the book's 12.5 pt type is
41.67 px. Measured against the reader's own 12.5 px rendering of the same tex, **every row baseline is
within 0.01 pt** — q2's 8 rows and q4's 6 rows — and the division blocks are 142.6 pt (q2) and 111.4 pt
(q4) tall in both. The reader sets the answer block 22.2 pt in from the region's left edge with the
conclusion beside it (x 240 for q2, 258 for q4), so the stage does the same: the last frame **is** the
typed answer, and q2's 148.2 pt frame holds its 142.6 pt division, with the working 4 pt down from the
panel top so the first highlight's tint stays inside the frame.

**Beats.** q2: `Rearrange` "Order the terms of the dividend and divisor by decreasing degree." (lights
the whole divisor and the whole dividend), then DIVIDE `12x³÷(−4x)=−3x²`, MULTIPLY
`−3x²(−4x+1)=12x³−3x²`, SUBTRACT, DIVIDE `8x²÷(−4x)=−2x`, MULTIPLY `−2x(−4x+1)=8x²−2x`, SUBTRACT,
DIVIDE `−4x÷(−4x)=1`, MULTIPLY `1(−4x+1)=−4x+1`, SUBTRACT → `6`. q4: `Rearrange` "Order the terms of
the dividend by decreasing degree." (whole dividend only), a **label-less** remark "Give each missing
power a 0 coefficient" (the divisor's `0x`), DIVIDE `4x³÷4x²=x`, MULTIPLY
`x(4x²+0x−3)=4x³+0x²−3x`, a **label-less** remark "Add a 0 coefficient for missing power" (only the
product row's `0x²`), SUBTRACT, DIVIDE `8x²÷4x²=2`, MULTIPLY `2(4x²+0x−3)=8x²+0x−6`, SUBTRACT → `−x−1`.
Then each part's own conclusion with its quotient in blue and its remainder in green.

**Callouts.** Lower left of the step, 8 pt under its lowest row, no leaders and no arrows (neither
question has a bring-down). `guide_audit` measures a gap of **8.04–8.17 pt** (q2) and **8.12–8.17 pt**
(q4), **0 px² over the beat's own step on every one of the 19 beats**, and no box outside the frame.
One box had to go **above** its row instead of below: q2's last MULTIPLY (row 6 sits at 107–119 pt of a
148.2 pt frame, and a 44 pt box does not fit under it) — the flip keeps the same 8 pt clearance and
still covers only finished rows (now a general rule in
[03-authoring-style.md](../03-authoring-style.md) §10.1).

**Nothing printed is covered — and the panel keeps 8 pt off the question.** q2's panel starts at
**260.2**, 8.2 pt under the question's ink (which ends at 252.0), and its first highlight 9.15 pt under;
q4's at **620**, 10.3 pt under 609.67, first highlight 13.2 pt under. Neither region contains printed
text, and q2's panel still ends 7.9 pt above q3's question ink (416.33).

## Practice 2 and 3 (page 6): the answer frames

Both typed answers had outgrown their printed boxes: p2's last line `= x² − 2` and p3's `n = 69` sat
outside the frame. The frames are **full PDF rectangles** (`get_drawings`: 36.0–563.7 × 88.2–293.6 and
36.0–563.7 × 322.2–546.0, 0.5 pt stroke), so the runtime `space` mechanism alone cannot grow them: a cut
inserts blank paper but cannot draw the left and right rules, and the box would open at the sides.
So the two gaps were **baked into `pages/p06.jpg`** and both frames redrawn closed, then `layout.json`
page 6 was shifted to match (teacher, 2026-12-01, option A):

| | p2 | p3 |
| --- | --- | --- |
| frame bottom | 293.6 → **333.5** | 546.0 → **663.5** |
| frame top | 88.2 (unchanged) | 322.2 → 362.0 (moved with the p3 block) |
| answer ink bottom | 318.6 | 609.6 → **649.6** (moved +40) |
| ink → frame bottom | **14.9 pt** | **13.9 pt** |
| answer box (region) | 132.1–333.5 = 201.4 | 406.2–663.5 = 257.3 |
| box slack below the last line box | 2.1 pt | 1.9 pt |

- **The frame must contain the answer's line boxes, not just its ink.** `place()` adds the key's
  underline and the `.ln` padding (0.5 em) below the glyphs, so p2 needed 331.4 and p3 661.5 of box
  height; a frame that only cleared the ink by 8 pt would have made the reader add a scrollbar.
- **"Practice 3:" stays outside the box**: its top 343.6 vs the p2 frame bottom 333.5 — 10.1 pt clear.
  The p3 frame top 362.0 vs the title's bottom 356.6 — 5.4 pt.
- **q8 starts 13.7 pt under the p3 frame** (text top 677.2 vs 663.5); q9's question 17.7 pt under
  q8's last line (767.2 answer line box bottom → 789.9).
- **Page 6 grew from 841.92 to 957.98 pt** (+116.0: +40.0 under p2, +76.0 under the p3 frame), image
  `p06.jpg` 1786 × 2526 → **1786 × 2874**. With q9's own `space: 70` the sheet is 1027.98 pt — 29 pt
  **shorter** than the previous 1056.92.
- **What changed where:** the two old bottom rules and their side stubs were erased and redrawn (same
  0.5 pt ink, same x 36.0–563.7, copied from the original rules so the antialiasing matches); the left
  and right rules were extended down to the new bottoms; `layout.json` page 6 height, all six question
  regions, the anchors and every text row were shifted by +40 (294.0 ≤ y < 553.3) and +116 (y ≥ 553.3);
  p2/p3 `space` was removed (the room is now real paper) and their regions, q8's and q9's are pinned in
  `extract.overrides`.
- **Do not re-run `extract_pages.py` for sm05a without redoing this bake** — a re-extract re-renders
  p06.jpg from the untouched PDF and would put the old 2526 px page back under the new coordinates.
- Checked: `check_book sm05a --shots` — clean, **no p2/p3 scroll warning** (both answers now fit their
  boxes with 2 pt to spare); screenshot `reference/p6-after.png` shows both new rules, the old ones
  gone and the title outside the box.

## "Challenge Zone" on page 4: moved down to sit over Q7

The green title sat 16.0 pt above Q7's ink, with the gap to Q6's answer space above it — the teacher asked
for it to sit just over Q7 (2026-12-02). The title block (**green text + its underline**, ink
x 36.0–154.7 pt, y 475.0–490.7 pt — 1425–1472 px on the 3 px/pt page image) was **copied down 21 px =
7.0 pt** (a plain cut-and-paste of the pixels; the paper there is pure `#ffffff`, so the old position is
filled white) to **y 482.0–497.7 pt**, leaving **9.0 pt** to Q7's ink top at 506.67 pt.

- Nothing else on the page moved: the question ink, the page height (841.92 pt) and every region/anchor in
  `layout.json` are untouched — only the title's own text row in `layout.json` moved by the same 7.0 pt
  (470.6–491.4 → 477.6–498.4), so search and links stay on the ink.
- Proof: `reference/cz-after.png` (2×) shows the title in its new place with 9 pt to Q7 and no trace of the
  old one. `check_book sm05a --shots` clean, `sm05b` clean (2 old warnings).
- Like page 6, **do not re-run `extract_pages.py` for sm05a** without redoing this crop: it re-renders
  p04.jpg from the PDF and puts the title back where it was.

## Practice 3a (page 10): the reveal clip

Practice 3a is not a division: its answer is the key's chain of aligned rows. The clip keeps every row
exactly where the reader drew it and reveals them one beat at a time, with the thinking beside them
(`media/reveal.js` + `reveal.css`, page `guide-p3a.html`; the rule is now
[03-authoring-style.md](../03-authoring-style.md) §10.3).

**Every row is the reader's row.** The stage renders `P3A_STEPS` (moved out of `SOLUTIONS`, which now
carries `printed: true, boxes: []`) with the reader's own markup and metrics. Against the reading saved in
`reference/guides/p3a-baselines.json` — taken before the typed answer disappeared —
`baseline_probe.mjs sm05a p3a` reports **0.01 px** on every line box and every KaTeX row (5 line boxes,
9 rows; tolerance 1 px). Block: **367.3 × 203.0 pt**.

**The frame.** The printed box is 35.67–563.33 × 86.67–361.0 (0.5 pt stroke). The answer area is
`[66, 132.7, 546, 360.7]` = **480 × 228 pt** → clip **1600 × 760** (3.333 px/pt, 12.5 pt type = 41.67 px,
0 % skew). Two corrections to the region first measured:

- **Top 130.7 → 132.7.** The question's text box ends at 124.7, so 130.7 was only 6.0 pt under it and
  would have failed the 8 pt rule; 132.7 is exactly 8.0 pt under the box and 9.37 pt under the ink
  (123.33). The block is drawn at `topPt: -2` so the rows keep their reader baselines — only 2 pt of
  transparent top padding falls outside the frame.
- **Bottom 365.6 → 360.7.** 365.6 lies 4.6 pt **below** the box's own bottom rule (361.0–361.33), so an
  opaque panel there would have erased the middle of that rule. 360.7 stops 0.3 pt above it and still
  leaves 25 pt under the last line.

**Beats** (2.0 s each, entry/exit inside the beat; the first beat is the highlights, teacher 2026-12-02):

| # | t | what lands | beside it |
| --- | --- | --- | --- |
| 1 | 0.0 | `Let f(x) = (x+k)(x+k−7)+2(k−39).` | **blue band** on `f(x) … 2(k−39)` in the clip + **red band** on the printed question's `divided by x − 3` |
| 1b | 2.0 | — | bubble line 1 (`Find the remainder when f(x)÷(x−3).`, blue and red) |
| 1c | 4.0 | — | bubble line 2 (`Set divisor = 0 → x = 3.`, red) |
| 1d | 6.0 | — | bubble line 3 (`Remainder = f(3).`, `f( )` blue, `3` red) |
| 1e | 8.0–9.0 | — | bubble shrinks to line 3 (1 s) **and both bands fade out** in the same second |
| 2 | 9.0 | `By the remainder theorem,` / `f(3) = 0` | note `It is also given that remainder = 0` |
| 3 | 11.0 | `(3+k)(3+k−7)+2(k−39) = 0` | — |
| 4 | 13.0 | `(3+k)(k−4)+2k−78 = 0`, `3k+k²−12−4k+2k−78 = 0`, `k²+k−90 = 0` | remark `simplify` |
| 5 | 15.0 | `(k−9)(k+10) = 0`, `k+10 = 0 or k−9 = 0`, `k = −10 or k = 9` | note `solve quadratic equation`, kept |

Clip **19.2 s / 576 frames / 396 266 B**, poster 25 072 B (frame 0 = row 1 only, the bands still at
opacity 0).

**The printed question's band** is a page overlay, not part of the clip: `book.json` `media[].hints` puts a
`.media-hint` at **x 256.5–340.7, y 94.1–106.5 pt** — the ink of "divided by x − 3" (x 257.66–339.5,
y 95.33–105.33) plus a 1.2 pt margin, stopping before the comma. It is driven by the clip's own clock in
`engine/viewer/media.js` (rAF while playing, `timeupdate`/`seeked` otherwise), hidden at rest on frame 0,
opacity 0.42 in red with `mix-blend-mode: multiply` so the printed words stay black, and gone after its
fade (8–9 s). It sits in the page overlay — above the paper, under the ink layer, and never drawn by the
PDF export. `hint_probe.mjs` proves all of that, including the return on a seek back.

**Notes and bubble are set at the book's own 12.5 pt**, and the notes never cover their own step (`own`
0 px² on all 5 beats, nothing clamped): `It is also given…` at **334.5, 181.0** (176.7 × 21.9, 8 pt under
the shrunk bubble), `simplify` at 334.5, 234.4 (50.1 × 21.9), and `solve quadratic equation` 130.5 × 21.9
at **x 243.9, y 131.1–153.0** — its **middle on the 142.2 seam** between `k²+k−90 = 0` and
`(k−9)(k+10) = 0`, 12 pt right of the lower row's ink (231.9) and 6.9 pt above the `or k−9 = 0` line
beneath it (159.9); the module's `boundary` rule centres the box on that seam and the audit prints the
−11.7 pt gap.
The bubble is **a plain rectangle that hugs its text** (teacher, 2026-12-02): a single SVG `rect` with
**no corner radius**, white fill, **pure black `#000`** edge of 3.2 stage px held by
`vector-effect: non-scaling-stroke`, drawn half an edge inside the box so its ink is the box exactly.
`buildCloud()` measures the lines' own ink and adds **3.5 pt on every side**: **192.02 × 52.80 pt** for the
three lines and **97.00 × 20.80 pt** once shrunk to the last one, 3.50 pt of padding on all four sides in
both states (probe: `cloud_path_probe.mjs`). The marker band inside the clip runs on the working's first
row from the `f(x)` span (x 26.85) to the closing bracket (x 244.10), the row's ink height plus 0.6 pt.
No leader, no arrow.

## Feedback log

| Date | Request | What changed |
| --- | --- | --- |
| 2026-11-24 | First build from QUE + ANS PDFs | Book created, 35 solutions written, QA clean |
| 2026-11-24 | Long division must match the ANS grid: rule over the dividend, term/operator columns, bars from the term start to the grid's right edge | Grids rebuilt: `divGrid()` pads every power column to the widest coefficient and underlines the whole row, so terms and signs line up; the quotient rule is the array's `\hline`; the bracket is `\Bigg)` |
| 2026-11-24 | Equals must line up as in the key | `align()` on every chain; `\phantom` prefixes in p3b/q29; `eqBlock()` (two-column array) in q22–q28 |
| 2026-11-24 | Q1 graphic, Q6 last line over "Challenge Zone", Q7 (b) extra lines | `widgets.js` emptied; Q6 quotient and remainder now one line side by side; Q7(b) reduced to "The quotient is x² + k, so Quotient = x² − 1 or x² + 3." |
| 2026-11-24 | Division: divisor on the dividend's line, bracket a little taller than x³ with its tip on the rule, a gap between the rule and the dividend, bars not starting left of the line's own first sign; P3a/P3b/Q19/Q20/Q29 equals per group; Q29's two missing "∵" lines; Q1 graphic still showing | `DIV()` rewritten (see above): bracket and divisor in the dividend row, rule as a lifted zero-width overline from the bracket's tip, bars trimmed to end with the rule; `eqOr`/`eqSym`/`eqBlock` now group the equals as the key does; Q29 gained "∵ When p(x) is divided by x + 3, the remainder is −40." and "∵ p(x) is divisible by x − 7."; `space` raised for p1 (110) and added for q20 (75); `"widgets": false`; cache `ebooks-v51` |
| 2026-11-24 | Q7's `kx − 3` must sit under the dividend's `kx − 3`, a step `k² − 3 = 2k` before `k² − 2k − 3 = 0`; Q16's red and green equals each aligned; the bracket still a hair short of the rule | `Q7DIV` rebuilt: working lines start under the dividend's `+kx`, the widest line fixes the rule and the bars; the step added; Practice 3 and Q16 use `eqBlock` per pair; the rule now starts at the bracket's tip (`mkern -0.54em` outside the rlap, `1.18em` strut, widened 0.54 em which the overline's own 3mu pad completes); the dividend no longer shifted 4px by a stray `\mkern3mu`; slot-0 negatives open with `{}` so every line starts in one column; cache `ebooks-v52` |
| 2026-11-25 | The reveal shows too much at once: split P3a's third part, and Q19/Q20/Q22/Q23/Q24/Q25/Q26/Q27/Q28, along the key's marks — 5, 5, 5, 10, 9, 7, 7, 5, 7, 7 parts — with the MC letter box appearing with the last part, and no change to the typesetting | New `eqParts(width, groups)` sets a block as one step per part: each row padded to the block's widest left side with `\smash{\hphantom{…}}` + `\mathllap` (one equals column across all parts), and a part's prose line joins the equation that follows it. `&{}\mathrel{=}` keeps the array out of the reader's `=`-breaking fallback. `space` opened for q19 (8), q24 (16), q25 (17), q27 (49), q28 (64); `layout.json` regenerated; cache `ebooks-v53` |
| 2026-11-27 | A solution-guide video for Practice 1 covering (a) and (b) in one clip — animation only, no interactive widgets; play/pause and replay from the reader; no Manim on this machine | `books/sm05a/media/guide-p1.html` is a self-contained stage that renders p1's own tex from `solutions.js` with KaTeX at the answer's size; `tools/render_guide.mjs` screenshots it frame by frame through Chrome (frame *n* = *n*/fps, no timers) and ffmpeg encodes `media/guide-p1.mp4` (1280 × 960, 30 fps, 13.6 s, 172 KB, silent) plus the poster `media/guide-p1.jpg` (28 KB, frame 0 = the plain sum); `book.json` gained the `guides` entry, so the film button appears in p1's strip. `tools/qa/guide_check.mjs` proves button/dialog/play/pause/replay/Esc/poster and that the answer did not move; `check_book.mjs sm05a --shots` still clean; cache `ebooks-v61` |
| 2026-11-27 | Teacher rejected the line-by-line clip as "just printing the solution": the animation must show the *thinking* — per the reference handout, a label + this question's arithmetic + a leader to the exact terms, for every move including "bring down" | The stage was rebuilt around 18 callouts (11 in (a), 7 in (b), table above): each move shows its label, its own arithmetic read against p1's rows, a hairline leader arched through the gap between rows to the terms it acts on, and a tint on those terms; the terms are read back from the rendered array (atoms of a KaTeX row, phantoms transparent) so a result can land term by term and a brought-down term can arrive after it. Frame 1920 × 1080, 54.0 s, 1620 frames, 1 068 KB; the division keeps its 1120 px (scale 4.538), unchanged paper and typography. New `tools/qa/guide_audit.mjs` (18/18 arithmetic matches) and `guide_check` extended to the stage's duration/size; `check_book.mjs sm05a --shots` clean; cache `ebooks-v62` |
| 2026-11-27 | Review of that rebuild: `+28` highlighted/brought down twice (a4 and a8), a leader crossing the dividend's ink in a4 and the divisor in b3, and the frame half empty (content in the top ~45 %) | One term per bring-down: a4 is now `−9x` only, a8 is `+28` and writes it into both rows that print it (r3, r5) — no term is served by two beats. Leaders are routed orthogonally through the free corridor and the ink-free lane above/below the target row, chosen by measurement, with the head landing on the target's edge; the ink model had to shrink each atom's strut box to its glyphs or no lane looked free (the audit now samples every path at 2 px and reports `none crosses printed ink`). The stage was cropped 1920 × 1080 → **1920 × 800** with the maths unchanged: finished (a) fills 85 % of the height (was 63 %), (b) 67 % (was 50 %). 54.0 s, 950 712 B, poster 31 896 B; audit 18/18, guide_check and `check_book.mjs sm05a --shots` clean; cache `ebooks-v63` |
| 2026-11-27 | Teacher redesigned the p1 guide again: the clip must replace the solution in the answer region (same layer, the pen must draw on it), pure white `#ffffff`, every operation lighting **all** its terms at once, **no callout for SUBTRACT** (bracket the product row + red minus), **the whole intact tail brought down at once with downward arrows** (reversing one-term-per-bring-down), a conclusion line per part with blue quotient/green remainder ties, ≥ 3 s per step, and the static typed steps removed | Delivery changed from `guides`+dialog to a `media` panel exactly on p1's region `[66, 521.9, 546, 782]`; p1 is `printed: true` (no typed answer, no strip) and its `space: 110` is gone from `layout.json` and `book.json`, so page 2 stays the printed page and the media's button is the only control. The stage was rewritten: white, 1600 × 868, the book's own 12.5 pt type at 10/3 px per point, callout column on the left; DIVIDE lights working lead + divisor lead + new quotient term, MULTIPLY the whole divisor + quotient term + product row, SUBTRACT the bracket device with work/product/result tinted together, BRING DOWN the tail + landing with two arrows; conclusions read from the answer's `t()` step. The stage is 69.55 s / 2087 frames / 816 KB, poster 25 KB. `guide_audit` rewritten for the new device: 17/17 arithmetic matches, no leader on ink, arrows cross no glyph (they pass the subtraction rule only). `guide_check` rewritten for the inline delivery, including an ink-over-video test that survives a reload (131 px). `check_book --shots` navigation fixed (a sheet key like `p2` collided with Practice 2's question id and photographed page 6); `check_book.mjs sm05a` and `sm05b` still clean; cache `ebooks-v64` |
| 2026-11-27 | Five more notes: the old typed (b) solution was still showing under the panel; (b) needs a remark before the division (highlight the divisor's `0x`, "Give each missing power a 0 coefficient") and one between MULTIPLY and SUBTRACT (product's `0x²` + divisor's `0x`, "Add a 0 coefficient for missing power…"), standing alone and ≥ 3 s; that is a general rule for every 0 coefficient; keep (a) on screen and start (b) underneath in the same frame; add a scrubber | The leftover was a **stale tab** from the window between the `media` entry and `printed: true`/`space` removal: the shipped page 2 has one overlay child (`.media`), no `.qa`, and the whole answer box shows only the video (`reference/guides/p2-answer-region.png`). The stage now draws both parts in one scene and a camera frames it: 1:1 on (a), then a measured pull-back to **0.8098** (a 172.4 + b 141.2 = 316.6 pt in 260.1 pt) so both fit at **10.12 pt** — (a) never fades. Two REMARK beats added (b1 lights the divisor's `0x`; b4 lights the product's `0x²` and the divisor's `0x`), each 3.6 s, no leader, alone on screen; the label is now measured as ink (text only, not its full-width box) so the DIVIDE leaders go above `(a)`/`(b)` instead of skimming the rule. Engine change for the scrubber: `engine/viewer/media.js` adds a range strip (`book.json` `media[].scrub`, here `{left: 352, width: 120, top: 18, height: 14}` = 1.3 % of the panel, in the empty top-right corner) and `engine/styles.css` styles it; a pen stroke on it seeks and leaves no ink. Clip is 77.10 s / 2313 frames / 1 204 903 B, poster 25 006 B. `guide_audit` 17/17 + 2 remarks standing alone + no leader on ink; `guide_check` 32 checks; `check_book.mjs sm05a --shots` clean, `sm05b` clean (2 pre-existing warnings); the QA servers now send `video/mp4` and ignore aborted media preloads; cache `ebooks-v65` |
| 2026-11-27 | The teacher rejected the 0.81 pull-back: the typed layout fits the printed frame at 100 %, callouts may cover frame lines and printed text because the final solution has none, and the type must stay 12.5 px. Give the row-by-row y table against the reader's 12.5 px version, prove the panel's top stays below the questions, and state `.qa`/`.abox`/`.ln` = 0 on page 2 | **Both parts now side by side at 1:1, no camera.** The region was re-measured from `p02.jpg` (frame 527.7 × 309.1 pt, of which the top 38 pt is the question belt) to `[36.5, 516.5, 563, 785.2]` = 526.5 × 268.7 pt, clip 1600 × 816 (0.07 % skew). The stage was rewritten: (a) left, (b) right, one top line, 24 pt gutter, margins 8.95, type 12.5 px with the reader's own `.ln` line boxes; callouts moved to the white band under each block (203 pt / 172 pt) and their leaders route in the gutter. (a) 237.8 / 183.9 pt, (b) 246.8 / 152.7 pt; a stacked 100 % pair needs 273.2 pt of the 268.7 available, which is why only side by side fits. Against the reader's `.abox` at 12.5 px every row of both parts is within **0.00 pt** (tolerance 1). `guide_audit` 17/17, remarks alone, no leader on ink; `guide_check` now **34 checks** including "the panel starts below the printed question lines" and "the page holds the media panel and no answer elements at all"; `check_book.mjs` sm05a clean, sm05b clean (2 warnings). Clip 77.10 s / 2313 frames / 1 082 736 B, poster 22 899 B, CACHE `ebooks-v67` |
| 2026-11-27 | The teacher still met the old typed p1 answer on 8090 (end of (b) + its conclusion) and **no scrubber**: the browser kept serving the previous service worker's / HTTP-cached `solutions.js`, `media.js` and `book.json`. Asked for a durable fix, not another manual cache clear | **The book's data files are versioned urls.** `engine/book.js` reads `CACHE` back out of `sw.js` (`fetch("sw.js?stamp=" + Date.now(), { cache: "no-store" })`, 2.5 s timeout, "" when it fails) and fetches `book.json`, `layout.json`, `solutions.js`, `widgets.js` and the clip's `src`/`poster` as `?v=ebooks-vNN`; a worker only answers urls it has stored, so the new query is a miss even for a stuck cache-first worker. `sw.js` stores both the versioned and the plain key (offline `book.js` cannot read `sw.js`, falls back to the plain urls and finds the current release) and never caches `sw.js` itself. New `tools/qa/release_probe.mjs`, one profile: 8090 first reproduces the symptom with the old `solutions.js` (`.qa` 1, `.media` 1), then two reloads give `.qa` 0, `.abox` 0, one panel, one scrubber and `?v=ebooks-v68` on every data url; 8092 is clean; 8093 runs a deliberately stuck cache-first worker seeded with the old file (plain url old, versioned url new) and the reader under it is clean; with the server closed the book still opens, page 2 still shows the panel and the clip plays (t 1.39 s, readyState 4) from the unversioned copy. `P1_STEPS` / `boxes: []` untouched. `check_book` sm05a --shots and sm05b clean (2 pre-existing warnings), `guide_check` 34 checks pass; CACHE `ebooks-v68` |
| 2026-11-27 | Six screenshots: every callout (the two remarks included) must stand at the **lower left of the step it belongs to** — left edge on the leftmost highlighted ink, top just under that step's last row — and may cover anything except the step itself; **no leaders or arrow heads** anywhere except BRING DOWN's downward arrows; clamp a box into the frame rather than shrinking anything; report each beat's callout rect and what it covers, plus which beats were clamped | The leader routing was removed from the stage (no `wire` paths, no arrow heads, `GUIDE.leaders()` is empty) and the fixed side column was replaced by a per-beat placement: left = min x of the beat's highlighted/written ink, top = the beat's lowest row's ink bottom + 4 pt, slid inside the frame when it would leave it. Only the BRING DOWN arrows remain. `guide_audit` now prints every beat's box in page pt, its own-step overlap (0 px² on all 19 beats) and the area/rows it lies over (e.g. (a) DIVIDE over (a) row 2 639 pt², (b) remark over (b) row 3/4 + (b) concl), plus the clamp list: only (b) BRING DOWN, slid 46.7 pt left. Clip re-rendered 1600 × 816. QA: `guide_audit` 17/17 + 0 px² own overlap, `guide_check` 34 checks, `check_book` sm05a/sm05b clean, `release_probe` 14 checks; CACHE `ebooks-v69` |
| 2026-11-27 | Four more notes: (1) the callout must not touch its step — top at **8 pt** under the lowest involved row, not 4; (2) **2 s per beat**, not 3.4–3.6, animation inside the beat; (3) the second remark trimmed to **"Add a 0 coefficient for missing power"**; (4) the scrubber keeps "disappearing" for the teacher — make it impossible to lose (z-order, solid pill, darker track) and prove the pixels | Gap: `CAL_GAP_PT` 4 → **8**, and the top is rounded **up** (`Math.ceil`) so rounding cannot eat into it — `guide_audit` measures **8.0–8.3 pt on all 14 boxes** (floor 8), own-step overlap still 0 px² on all 19 beats, only (b) BRING DOWN clamped (46.7 pt left). Timing: one `BEAT = 2.0` for every move, entry at 0.62 s and gone by 1.82 s; **19 beats, 48.70 s total, 1461 frames, 823 165 B** (was 77.10 s) — the audit now fails any beat outside **2.0 ± 0.15 s**. b4's sentence cut to the one clause; it wraps to 2 lines, box 126.4 × 39.8 pt, and still stands alone. Scrubber (engine change): video `z-index: 0`, `.media-scrub` **5**, play **6**, bar appended **last**; the bar is a 120 × 14 pt solid pill (`rgba(255,255,255,.94)`, 1 px `rgba(0,0,0,.18)` border, shadow), 4 px `rgba(17,17,17,.38)` track, orange-ringed thumb, same place (386,247). `guide_check` gained a **pixel** check: it clips the bar out of the rendered page and demands the track and thumb colours (4 400 track px, 741 thumb px; the same clip with the bar hidden is the control, 0/0) — it also asserts the bar is on screen, is the last child and paints above the video; clip saved as `reference/guides/sm05a-p1-scrub-clip.png`. `guide_check` now **38 checks**. (Its old pen test had been stroking the bar while the bar's bottom sat under the viewport fold, so it now scrolls the strip fully into view before clipping or stroking it.) `guide_audit` 17/17, `guide_check` 38/38, `release_probe` 18/18, CACHE `ebooks-v70`. (The teacher put the beat back to 3 s the same day — next row.) |
| 2026-11-27 | Two things: (a) 2 s per beat is too quick — put every beat back to **3.0 s**, animation inside the beat, and change the audit's window back; (b) the teacher met a **blank page** in Chrome on 8090 (toolbar fine, "Page 1", beige paper, no page image) — the engine needs insurance for the moment a release swaps the worker's cache | **(a) 3 s.** `BEAT = 3.0` for all 19 moves (entry 0.62 s, gone 2.82 s); `guide_audit`'s timing check is 3.0 ± 0.15 s again; clip **67.70 s / 2031 frames / 989 980 B**, poster 22 899 B; (a) 0 → 34.9 (ten beats 0.9–30.9, conclusion 31.4/32.1/33.1), (b) fades 35.0, beats 36.7–63.7, conclusion 64.2/64.9/65.9. **(b) Fallback.** Every versioned load now retries the plain url **once** and logs `[book] … retrying without ?v=`: `fetchWithFallback` (book.json, layout.json), `importWithFallback` (solutions.js, widgets.js, deck), `loadImage` (page images + thumbnails; `pageImage()` returns the plain path now) and `loadVideo` (clips, posters, the guide modal). A page image that fails on both urls puts **"page image failed — reload"** (`.bg-error`) in its sheet. `sw.js` `activate` deletes with `Promise.allSettled` (one rejected delete must not cancel the rest), and both fetch branches look **only in the current cache** instead of `caches.match()` (which walks every cache on the origin — a delete racing that lookup is how a loading image could be lost). `release_probe` gained two stages: 46 forced 500s on the `?v=` urls → **15/15 page images** appear from the plain urls and the fallback is logged; `p03.jpg` refused on **both** urls → exactly one visible note, 14/15 images. `check_book` now fails any sheet whose page image is blank (and any `.bg-error`). QA: `guide_audit` 17/17 + gap 8.01–8.29, `guide_check` 38/38, `check_book` sm05a --shots clean, sm05b clean (2 pre-existing warnings), `release_probe` 18/18; CACHE `ebooks-v72` |
| 2026-11-27 | The teacher's screenshot proved his Chrome was still running an old `engine/media.js` / `styles.css`: the play button (page DOM, above the video) was there but the scrubber was missing completely. Engine files were never url-versioned — only the book's data — so the SW / HTTP cache could serve an old engine indefinitely | `sw.js`: every non-media request (HTML, JS, CSS, JSON) is fetched with **`cache: "no-store"`** and the worker's copy is only the offline fallback; the engine is not url-versioned because a module graph has too many imports to tag one by one. Untouched: `?v=` data urls, both stored keys, `allSettled` deletes, current-cache lookups, the loader fallback. A **10 px muted `#build`** beside "Page 2 / 15" shows the running release (`v73`; `v?` when `sw.js` is unreadable) — no button, no tooltip. `release_probe` gained a stage that poisons `media.js` and `styles.css` in the worker's cache and reloads: the network wins (1 scrubber, `display: block`, `z-index: 5`, build `v73`). `05-engine-notes.md` now records "play button but no scrubber" as the diagnostic signature of a new `book.json` under an old engine. QA: `release_probe` **22/22**, `guide_check` 38/38, `check_book` sm05a --shots clean, sm05b clean (2 warnings); CACHE `ebooks-v73` |
| 2026-11-27 | On the live site a **first visit** broke playback: pressing play ran ~1.5 s, then `error`/`abort`/`emptied`/`loadstart`, the src fell back to the plain url and the clip restarted at 0 (`paused`). Visits 2 and 3 were fine. The worker's `install → skipWaiting → activate → clients.claim()` was taking over the page while the clip was playing | **(1) No `clients.claim()`.** The worker serves the next navigation instead of claiming an open page, so a first visit is answered by the network end to end (the data urls are versioned anyway). Cost: the cache fills from the second load, not the first. **(2) `loadVideo` keeps its place**: it remembers the position (`timeupdate`) and whether the viewer had asked for play; after a fallback it restores `currentTime` on `loadedmetadata` and resumes playback, and it logs every media error once — including "no MediaError", which is what an aborted request looks like. **(3) New probe stage**: a brand-new profile (separate browser, nothing installed) presses play and must be at `currentTime > 2`, `paused === false`, no `abort`, `?v=` url intact — measured **t=3.57 s, paused false, err 0, events ["playing"]**. `release_probe` now **25/25**; `guide_check` 38/38; `check_book` sm05a --shots clean, sm05b clean (2 warnings); CACHE `ebooks-v74` |
| 2026-12-01 | Turn **q2** and **q4** into clips in the p1 style: the typed answer disappears (`printed: true`, `boxes: []`, tex in `Q2_STEPS`/`Q4_STEPS`), a reorder remark opens each one, q4 also gets the 0-coefficient remark pair, the conclusion sits beside the division as the reader sets it, poster = the first line, scrubber bottom-right | New shared stage `media/onediv.js` (the p1 device for a single division) + `guide-q2.html` / `guide-q4.html`. **1:1 holds**: 1600 px per 480 pt, 12.5 pt type = 41.67 px; against the reader's own 12.5 px tex every row baseline is within **0.01 pt** (q2 8 rows, q4 6 rows), block 142.6 / 111.4 pt, answer block at 22.2 pt with the conclusion at 240 / 258. q2: 10 beats, **34.90 s**, 1047 frames, 487 439 B, 1600 × 500. q4: 9 beats, **31.90 s**, 957 frames, 418 797 B, 1600 × 556. Callout gaps **7.95–8.27** / **8.22–8.27 pt**, own-step overlap **0 px²** on all 19 beats, no leaders/arrows; q2's last MULTIPLY box flips above its row (the 150 pt frame ends first) — new rule in §10.1. `media.js` names each panel `data-media` (page 3 holds two) and `guide_check` scopes itself to the question's own panel and to the page's grown-sheet shift. QA: `guide_audit` q2 9/9, q4 6/6, `guide_check` p1/q2/q4 all pass, `check_book` sm05a --shots clean, sm05b clean (2 warnings), `release_probe` 25/25 (incl. first-visit play); CACHE `ebooks-v75` |
| 2026-12-01 | Four more notes: (1) the ordering beat's label is **`Rearrange`**, not `REMARK`; (2) every 0-coefficient step loses its **`REMARK` label word** (p1 b1/b4, q4 steps 2 and 5) — text, counter, box and position unchanged; (3) the **second** "add 0" remark lights only the **product row's `0x²`**, not the divisor's `0x`; (4) the whole animation must sit lower: the panel top and the first highlight at least **8 pt** under the printed question's ink | **Labels.** `guide-p1.html` and `onediv.js` now take a per-move `label` — `Rearrange` (shown as written, `.mix` drops the caps transform) and `""` (counter only, same box, same place) — and `guide_audit` reads the caption each box shows, failing a 0-coefficient beat that keeps a word or an ordering beat that is not `Rearrange`. **Highlight.** b4 and q4's step 5 now light `[[2,1,1]]` only; the first pair still lights the divisor's `0x`. **Clearance.** Question ink measured from the page images at 3 px/pt: p1 515.0, q2 252.0, q4 609.67 → regions p1 `[36.5, 524, 563, 785.28]` = 1600 × 794 (panel 9.00 pt, first highlight 17.80), q2 `[66, 260.2, 546, 408.4]` = 1600 × 494 (8.20 / 9.15), q4 `[66, 620, 546, 782]` = 1600 × 540 (10.33 / 13.20); `layout.json`, `book.json` **and** `extract.overrides` carry the same regions, and the scrub tops moved with the frames (p1 239.6, q2 130.2, q4 143.2). q2 could not grow: its panel bottom 408.4 is already 7.9 pt above q3's question ink (416.33), so its frame shrank to 148.2. `guide_audit` gained the label, second-0-coefficient and clearance checks; a **flipped** box now rounds down to the pixel (rounding up ate 0.3 pt of its 8 pt gap — q2's last MULTIPLY measured 7.74 before the fix, 8.00 after). `guide_check` gained "the panel starts at least 8 pt under the printed question" → **39 checks**. All three re-rendered: p1 **991 126 B** / poster 22 599 B, q2 **499 247 B** / 16 666 B, q4 **406 576 B** / 18 327 B, 19/10/9 beats at 3.0 s. QA: `guide_audit` p1 17/17, q2 9/9, q4 6/6; `guide_check` p1/q2/q4 39/39; `check_book` sm05a --shots clean, sm05b clean (2 warnings); `release_probe` 25/25; CACHE `ebooks-v76`. |
| 2026-12-01 | The teacher chose **A**: pull p2's frame bottom to 322, move "Practice 3:" and the whole p3 block down ~30 pt (title outside the frame), and pull p3's frame bottom below `n = 69` with a little distance — the typed answers had outgrown both printed boxes | **The frames are PDF rects, so `space` alone cannot extend them** (a cut is blank paper; the side rules stop at the old bottom). Measured the answers properly: the **line-box** bottoms are p2 331.4 and p3 621.5 (ink/underline 318.6 and 609.6) — the frame must clear the line boxes or `place()` makes the answer scroll, so 322/594 would have scrolled p2 and cut p3's last line. The two gaps are baked into `pages/p06.jpg` (+120 px at 294.0, +228 px at 553.33; old bottom rules erased, new ones copied from the originals, both frames' side rules extended): p2 293.6 → **333.5**, p3 546.0 → **663.5**, page 841.92 → **957.98 pt**, image 1786 × 2526 → **1786 × 2874**. `layout.json` page 6 (height, 6 regions, anchors, every text row) shifted by +40.0 / +116.0; p2/p3 `space` removed (the room is real paper) and p2/p3/q8/q9 regions pinned in `extract.overrides`. Clearances: p2 ink → frame **14.9 pt**, p3 **13.9 pt**, "Practice 3:" 10.1 pt outside p2's box, q8 13.7 pt under p3's. Sheet 1027.98 pt — 29 pt **shorter** than before. QA: `check_book sm05a --shots` clean with **no p2/p3 scroll warning**, sm05b clean (2 old warnings), `guide_check` p1/q2/q4 pass, `release_probe` 25/25; CACHE `ebooks-v77`; proof shot `reference/p6-after.png`. Re-extracting p06.jpg from the PDF would undo the bake (recorded in `03-authoring-style.md` §1). |
| 2026-12-01 | **Practice 3a** becomes a clip too: typed answer out (`printed: true`, `boxes: []`, tex in `P3A_STEPS`), the rows revealed one beat at a time with the thinking cloud beside `Let f(x) = …` and three notes; every row must sit on the reader's own baseline (≤ 1 px); 2.0 s per beat; cloud lines 2.0 s each then a 1 s shrink to `Remainder = f(3).`; notes right of their own step, never covering it | New shared stage `media/reveal.js` + `reveal.css`, page `guide-p3a.html` (thin: `P3A_STEPS` + the beats). **Baselines:** against the reading saved before the typed answer disappeared (`reference/guides/p3a-baselines.json`), `tools/qa/baseline_probe.mjs sm05a p3a` reports **0.01 px** on all 5 line boxes and all 9 KaTeX rows. **Two region corrections:** top **130.7 → 132.7** (130.7 was only 6.0 pt under the question's text box and would fail the 8 pt rule; 132.7 = 8.0 pt under the box, 9.37 under the ink 123.33, with the block drawn at `topPt: -2` so the rows keep their baselines), bottom **365.6 → 360.7** (365.6 lay 4.6 pt *below* the printed box's bottom rule at 361.0, so the panel would have erased the middle of that rule). Frame `[66, 132.7, 546, 360.7]` = 480 × 228 pt → clip 1600 × 760, 0 % skew. **Beats:** row 1 + cloud line 1 at 0, lines at 2 and 4, shrink 6–7, then beats at 7 / 9 / 11 / 13 — note `It is also given that remainder = 0` under the cloud, remark `simplify` beside the three-line group, note `solve quadratic equation` 130.5 × 21.9 at x 243.9, y 137.1–159.0 — 12 pt right of `(k−9)(k+10) = 0`'s ink (231.9) and 0.9 pt above the `or k−9 = 0` line beneath it (which starts at y 159.9) — and kept. **17.2 s / 516 frames / 386 715 B**, poster 25 072 B, all five notes at **0 px² over their own step**, nothing clamped, no leader (the cloud's three dots are the only pointer). `guide_audit` gained a reveal branch (lines once and in order, the stated beat, notes in/out with their beat, the cloud's one shrink, own-overlap, clearance) and `guide_check` p3a passes **39 checks**; `check_book` sm05a --shots clean, sm05b clean (2 old warnings), `release_probe` 25/25; CACHE `ebooks-v80` |
| 2026-12-01 | Three notes: (1) the thinking cloud loses its three dots and gets a **dark edge** (black or very dark grey), same thickness; (2) `solve quadratic equation` moves up so its **middle sits on the seam** between `k²+k−90 = 0` and `(k−9)(k+10) = 0` (top ≈ 131); (3) the exported PDF's file name must **lose the S5** — `SM05-A-More-about-Polynomials-solutions.pdf`, same for sm05b | **Cloud.** The three dots are deleted (`reveal.js`, `reveal.css`) — no tail either: the bubble is the whole pointer. Edge `#cfcbc2` → **`#1a1a1a`**, still 3.2 stage px (≈ 1 page px); the body is now drawn **half a stroke inside its box**, because `overflow: hidden` had been clipping the old edge to about 1.5 px (measured 1–2 px of ink at 1×, now 3 px: shoulder + core + shoulder). Shape, the 205 × 80 → 106 × 48 pt shrink, the timing and the cloud's position are unchanged; the 2× closeup shows the seven bumps, the flat bottom and **no dots**. **Note.** New `align: "boundary"` in `reveal.js` centres the box on the top edge of the row it names: `solve quadratic equation` 130.5 × 21.9 at x **243.9**, top **131.1**, bottom **153.0**, right **374.4** — middle on the 142.2 seam, 12.0 pt right of `(k−9)(k+10) = 0`'s ink (231.9) and 6.9 pt clear of the `or` line's ink (159.9); `guide_audit` own **0 px²**, gap −11.7 pt, no shift and no clamp. **PDF name (engine change, asked for by Chief).** `engine/book.js` gains `BOOK_FILE_NAME = [BOOK.code, BOOK.title]`; `engine/viewer/app.js` builds the PDF name from it, while `BOOK_NAME` (form + code + title) stays the page title and the library's form grouping. New `tools/qa/pdf_name_probe.mjs` checks it with no export — and that app.js cannot drift back — printing `SM05-A-More-about-Polynomials-solutions.pdf` for sm05a and `SM05-B-…` for sm05b, both without `S5`. **QA.** `guide_audit sm05a p3a` exit 0 (5 beats, own 0 px², cloud shrinks once 6–7 s, notes in/out with their beat); `baseline_probe` still 0.01 px; `guide_check` p3a 39/39 and p1/q2/q4 unchanged; `check_book` sm05a --shots clean, sm05b clean (2 old warnings); `release_probe` 25/25; clip **400 215 B** / poster 25 072 B / 516 frames / 17.20 s; CACHE `ebooks-v81` |
| 2026-12-01 | Two notes: (1) the cloud must be a **real cloud** — five or six big circles merged, smooth outline with no straight side and no flat-bottomed rectangle, filling the whole 205 × 80 pt box, the same cloud when shrunk; (2) the form is **S4**, not S5 — keep the form in the name, so the PDF saves as `S4-SM05-A-More-about-Polynomials-solutions.pdf` (this withdraws the `BOOK_FILE_NAME` change) | **Cloud.** The rectangle + arcs device is gone. `reveal.js` now computes the **union of six circles** as **one closed path**: each circle's circumference is cut where it lies inside another circle, the remaining arcs are chained end to end and emitted as one `d` of `A` arcs (`cloudUnion()`), so there is no interior arc and no straight edge, and the lower halves make the scalloped bottom. Circles in a 205 × 80 design box: (40, 40, 40), (95, 34, 34), (134, 30, 30), (169, 44, 36), (85, 52, 28), (135, 55, 25). The path is drawn once in design points and the shrink is `scale(w/205, h/80)` — the same cloud at 106 × 48; `vector-effect: non-scaling-stroke` keeps the `#1a1a1a` edge at 3.2 stage px (≈ 1 page pt) at every size; the text moved into `.cloud-clip` so half an edge may paint outside the bubble but no letter can. New `tools/qa/cloud_path_probe.mjs`: the path's inside equals the circles' union (**0 mismatches** on a 1 pt grid), the union reaches all four sides (worst gap **0.25 pt**, limit 2), and the rendered ink is **687 × 270 px for a 683.7 × 266.7 px box** = 206.1 × 81.0 pt for 205 × 80 (half an edge each side). **Form S4.** `book.json` of both books `"form": "S5" → "S4"`; `engine/book.js`'s `BOOK_FILE_NAME` removed and `engine/viewer/app.js` builds the PDF name from `BOOK_NAME` again — `pdf_name_probe.mjs` prints `S4-SM05-A-More-about-Polynomials-solutions.pdf` and `S4-SM05-B-…`, both starting with `S4` and free of `S5`; the reader title is now `S4 SM05 (A) …` and the shelf groups under **S4**. **QA.** `guide_audit` p3a exit 0 (5 beats, own 0 px², cloud shrinks once 6–7 s); `baseline_probe` 0.01 px; `guide_check` p3a/p1/q2/q4 **39/39** each; `check_book` sm05a --shots clean and sm05b clean (2 old warnings — the engine re-QA on the catalog's two books); `release_probe` 25/25; clip **421 919 B** / poster 25 072 B / 516 frames / 17.20 s; CACHE `ebooks-v82` |
| 2026-12-01 | The cloud **still fails**: the union of six circles leaves a sharp cusp wherever two circles meet (three V's over the top, three under the bottom) — "a string of circles", not a cloud. Rewrite the outline as **smooth cubic Bézier**: 3–4 bumps over the top of different sizes with the middle biggest and tangent-continuous joins, a big arc down each side, two shallow bumps under the bottom, filling the 205 × 80 box; the acceptance test is **no corner** (turning ≤ 30° anywhere), not just "fills the box" | **New outline.** `reveal.js`: `cloudUnion()` (arcs of a circle union) is gone, replaced by `cloudSegments()` + `cloudPath()`. 24 points in a unit square → **centripetal Catmull-Rom** (`alpha = 0.5`; the uniform form overshoots and can loop back where the spacing is uneven, which a bumpy outline always is) → one closed `M…C…Z`, mapped so the **curve's** bbox (not the points') is exactly 205 × 80. Centripetal CR puts the control points of each join on one line, so every anchor is tangent-continuous by construction. Bumps at x 26.7 / 60.5 / 102.5 / 147.6 pt, tallest in the middle (y 0 at 102.5), the two under the bottom at y 73.6 and 73.2. **Acceptance.** `cloud_path_probe.mjs` rewritten: it parses the `d`, compares the incoming and outgoing tangents at all 24 joins (**worst 0.0125°**, from 3-decimal printing only; the circle union would show the full cusp angle), then walks the path with the browser's `getPointAtLength` every 0.35 pt and measures the direction change per step (**worst 5.91°, 0 of 1 460 steps over 30°**, p99.9 5.63°); bbox **205.00 × 80.00** (gap 0.00 pt) and rendered ink **687 × 270 px** for a 683.7 × 266.7 px box. Text stays fully inside (line 1 interior 2.5–204.1 pt for text at 10–195). Everything else unchanged: clip **416 991 B** / poster 25 072 B / 516 frames / 17.20 s; `guide_audit` exit 0 (own 0 px², cloud shrinks once 6–7 s); `baseline_probe` 0.01 px; `guide_check` p3a 39/39 and p1/q2/q4 39/39; `check_book` sm05a --shots clean, sm05b clean (2 old warnings); `release_probe` 25/25; `pdf_name_probe` S4 OK; CACHE `ebooks-v83` |
| 2026-12-01 | The teacher gives up on the cloud: the bubble becomes **one very round rectangle** — white, **pure black `#000`** edge about 1 page px, corners so large they are nearly half-circles (ry 45–50 % of the height, rx 36–40 pt) so it cannot read as a plain box; still filling 205 × 80 (106 × 48 shrunk), half an edge inset so nothing is clipped. **Must check**: the bigger corners may cut the three lines' ink corners — if they do, report the numbers, never shrink the text | **Shape.** The 24-point Bézier cloud is deleted (`CLOUD_DESIGN`, `cloudSegments()`, `cloudPath()`); `buildCloud()` now appends a single SVG `rect` from `cloudRect(PT)`: `x = y = 0.480`, `204.040 × 79.040` pt, **`rx = ry = 36`**, `fill #fff`, `stroke #000`, `stroke-width 3.2`, `vector-effect: non-scaling-stroke` (so the edge is 3.2 px before and after the shrink). The half-edge inset puts the ink exactly on the 205 × 80 box (rendered ink **684 × 267 px** for a 683.67 × 266.67 px box, i.e. 205.1 × 80.1 pt). **Corner vs text — the deciding measurement.** At `ry = 38` (48.1 % of 79.04) the bottom-left corner of `Remainder = f(3).` (ink x 10.0, y 66.7) lands **0.02 pt OUTSIDE**; so the radius is **36** (45.5 %), which leaves that corner **0.80 pt inside**, line 1's top-left 5.27 pt and line 2's bottom-left 8.56 pt — no text, size or padding touched, and the 7 pt straight run left on each side still reads as a very round box. **Probe rewritten** (`cloud_path_probe.mjs`): corners equal and 40–52 % of the height, no step of the path turning more than 30° when walked every 0.35 pt (**worst 0.58°**, 0 of 1 439 over), rect bbox 204.040 × 79.040 with the 0.48 pt inset (limit 2), computed edge `rgb(0, 0, 0)` at `3.2px` with `non-scaling-stroke`, and every line's ink-bbox corners inside the rounded rect (it reads the rect and the line inks back out of the stage via `GUIDE.cloudShape()`; the shape is convex, so four corners inside means the whole line is). Clip **390 577 B** / poster 25 072 B / 516 frames / 17.20 s. QA: `guide_audit` exit 0 (5 beats, own 0 px², cloud shrinks once 6–7 s, notes in/out with their beat); `baseline_probe` 0.01 px; `guide_check` p3a **39/39** and p1/q2/q4 **39/39**; `check_book` sm05a --shots clean, sm05b clean (2 old warnings); `release_probe` **25/25**; `pdf_name_probe` S4 OK; CACHE `ebooks-v84` |
| 2026-12-02 | The **"Challenge Zone"** title floats too high above Q7 — move the block down so it sits just over the question (8–10 pt), leaving the question and every region untouched | The title block (green text + underline) was cut out of `p04.jpg` and pasted **21 px = 7.0 pt lower**: ink y **475.0–490.7 → 482.0–497.7 pt**, gap to Q7's ink top (506.67) **16.0 → 9.0 pt**. The old position is filled white (the paper there is `#ffffff`, sampled), nothing else on the page moved, page height and every region/anchor in `layout.json` are unchanged, and only the title's own text row shifted (470.6–491.4 → 477.6–498.4) so search stays on the ink. Proof `reference/cz-after.png`; `check_book` sm05a --shots clean, sm05b clean (2 old warnings). **Do not re-run `extract_pages.py` for sm05a** or p04.jpg goes back. |
| 2026-12-02 | Four notes on **Practice 3a**: (1) the bubble becomes a **plain rectangle**, square corners, black edge, and *just* big enough — 3–4 pt of padding, no empty space, no overlap, in both the three-line and the shrunk state; (2) the **first beat is highlights**: a blue band on the working's first line from `f(x)` to `2(k−39)`, and a red band on the printed `divided by x − 3` (outside the frame, so it must be a page overlay driven by the clip's clock, gone from the PDF and the ink); (3) every highlight fades out in the same window as the bubble's shrink; (4) the timeline gains one beat | **Bubble.** `cloudRect()`/`CLOUD_RADIUS` are gone; `buildCloud()` measures each line's ink with a `Range`, adds **3.5 pt** on every side and moves the node so the text keeps its place: **192.02 × 52.80 pt** (3 lines) → **97.00 × 20.80 pt** (1 line), 3.50 pt of padding on all four sides in both states, no rx/ry, `#000` edge 3.2 px non-scaling. **Highlights.** `guide-p3a.html` gains `highlight: { row: 0, sel: ".katex", pad: 1.2 }` → a `.mark` in the behind layer at x 26.85–244.10 pt, the row's ink height + 1.2 pt; `book.json` gains `media[].hints` → `.media-hint` at **256.5–340.7 × 94.1–106.5 pt** (the ink of "divided by x − 3", stopping before the comma), red at 0.42 with multiply, driven by the clip clock in `media.js` (rAF + timeupdate/seeked), hidden at rest on frame 0 and after the fade, back on a seek back, in the overlay only — never in the PDF (`export.js` does not know the class) and never on the ink layer. New `tools/qa/hint_probe.mjs` (8 checks). **Timeline.** `cloud.delay = 2.0` holds the bubble one beat: row 1 + both bands at 0, bubble lines at 2/4/6, shrink + fade 8–9, working beats at **9/11/13/15**, total **19.2 s / 576 frames**; beat 1's fadeIn now starts with the bubble's first line so no empty box sits on screen. Clip **396 266 B** / poster 25 072 B. **QA.** `guide_audit` exit 0 (5 beats, own 0 px², one shrink); `baseline_probe` 0.01 px; `cloud_path_probe` 8/8 (both states 3.50 pt); `guide_check` p3a 39/39, p1/q2/q4 39/39; `check_book` sm05a --shots clean, sm05b clean (2 old warnings — the engine re-QA for the overlay); `release_probe` 25/25; `pdf_name_probe` S4 OK; CACHE `ebooks-v85` |


## Page 4: why the "Challenge Zone" title was still far above Q7

The v85 crop moved the title down 7 pt in `pages/p04.jpg`, and the page image then measured a normal
8.67 pt gap (title ink 482.33–498.00, Q7 ink from 506.67). The reader still drew the title **148.67 pt**
above Q7, because the gap is not the image's: it is the page's `space` cuts.

- **The cut that mattered was Q6's, not Q7's.** Q6's region ended at **497.3**, inside the title's own
  ink (which reaches 498.00), and its `space: 140` opened the page from that row. Everything at or below
  497.3 moved down 140 pt (and 40 more from Q5's `space`): Q7's lines went to 686.67, while the title —
  whose top is above the cut — stayed at 538.00. 686.67 − 538.00 = **148.67 pt**.
- **The cut also tore the title.** Its bottom 0.7 pt (497.3–498.0) moved with the lower slice and drew a
  2 px green sliver at 677.3, just above "7.".
- **`space` can only open blank paper.** A cut can never carry printed ink with it, so no amount of
  moving the title inside the same slice could fix this.

**Fix (v86, baked page).** The 140 pt Q6 needs is now real paper: 420 px (140 pt at 3 px/pt) of white was
inserted at row 1446 = **482.0 pt**, just above the title's ink, and Q6's `space` was dropped. The title
and Q7 are then one piece of paper and move together with Q5's cut alone.

| | before | after |
| --- | --- | --- |
| page image | 2526 px / 842.00 pt | 2946 px / 982.00 pt |
| `layout.json` height | 841.92 | **981.92** |
| title text row | 477.6–498.4 | **617.6–638.4** |
| Q7 text rows | 505.2 / 524.8 / 543.2 | **645.2 / 664.8 / 683.2** |
| folio row | 791.3–801.3 | **931.3–941.3** |
| Q6 region | [66, 273.1, 546, 497.3] + space 140 | **[66, 273.1, 546, 637.3]**, no space |
| Q7 region | [66, 561.2, 546, 782] | **[66, 701.2, 546, 922]** + space 170 |
| sheet height in the reader | 1191.92 | **1191.92** (unchanged) |

**Measured on the rendered sheet** (`tools/qa/cz_probe.mjs`, which rebuilds the page's own slicing at
3 px/pt and scans the ink rows): title ink **662.00–678.00**, Q7 ink top **686.67** → gap **8.67 pt**,
Q7 where it was before the change, and **no ink anywhere the page image does not put it** (the torn
sliver is gone). Q6's answer box ends at 477.8 pt, 184 pt above the title, so the room it now owns is
real paper, not overlap.

Do not re-run `extract_pages.py` for sm05a: it re-renders p04.jpg from the PDF and puts the title back
at 482.0 with no paper in between.

## Practice 3b (page 10): the frame, then the reveal clip

**The printed frame first.** Its floor rule sat at **768.33**, above the answer's last two lines (the
`.ln` boxes end at **795.13**), so "∴ The required remainder / = 4x − 16" hung outside it. The frame is a
PDF `re` rect, so `space` cannot extend it (see §1 of the style guide, page 6's rule): the page was baked
instead — **110 px (36.67 pt)** of paper inserted at the rule's own row (2305), the old rule moving down
with it, both side rules extended through the new paper with the same two columns.

| | before | after |
| --- | --- | --- |
| box floor | 768.33–768.67 | **805.00–805.33** (+36.67 pt) |
| answer line-box bottom | 795.13 | 795.13 (unchanged) |
| floor − answer | −26.8 pt (below the answer) | **+9.87 pt** |
| side rules | x 35.67–36.0, 563.33–563.67, y 393.0–768.33 | same x, **to 805.00** |
| folio | 791.3–801.3 (outside) | **828.0–838.0** (outside the new floor) |
| page height | 841.92 (image 2526 px) | **878.59** (image 2636 px) |
| `layout.json` p3b region | [140, 437, 512, 782] + space 90 | **[140, 439.5, 512, 804.5]**, no space |

The region top moved 437 → **439.5** for the 8 pt rule: the question's font box ends at 431.2 and its
ink at **430.67**, so 439.5 is 8.3 / 8.83 pt clear (`guide_check` and `guide_audit` both measure it).

**The clip.** Practice 3b's answer is `printed: true, boxes: []` now; its working moved to `P3B_STEPS`
(the same eleven steps, byte for byte, that the page used to set) and `guide-p3b.html` draws it with the
reveal device. Frame = the answer region **372 × 365 pt** → clip **1488 × 1460** (4 px/pt, 12.5 pt type
= 50 px), block 363.1 pt tall, `topPt: -2.5` so the rows keep the page's baselines. The panel stops at
**804.5**, 0.5 pt above the frame's bottom rule (805.0–805.33): an opaque panel whose edge sits exactly on
the rule erases it (measured — the rule disappeared under the panel until the region was shortened).

**Rows, not lines.** The four aligned blocks draw each row as a child of the column's vlist, so the
device fades **one row** at a time inside a block that is laid out whole: `reveal.js` collects the rows
(`rowSpans()`) into 11 lines / **17 rows**, and a beat turns on one row. The block's geometry is the
page's own, so `baseline_probe.mjs sm05a p3b` still compares **11 line boxes** — 0.01 px on every box and
**0.00 / −0.01 px on all 17 row baselines**.

**Beats** (2.0 s each, 17 beats, **36.00 s / 1080 frames / 755 KB**, poster 51 KB):

| # | t | what lands | beside it |
| --- | --- | --- | --- |
| B1 | 0.0 | rows 1+2 together | **yellow band** on row 1 (#ffe14d 0.55) + the printed question's `p(x) is divided by x² − 16` as a page band |
| B2 | 2.0 | — | `x² − 16` **red** (#e00000 0.42), `ax + b` **green** (#2e9e4f 0.40); the three-line note under row 2 |
| B3 | 4.0 | row 3 (`∵ When p(x) is divided by x + 4 …`) | |
| B4 | 6.0 | row 4 (`∴ p(−4) = −32`) | box `Remainder theorem` (106 × 21 pt) |
| B5 | 8.0 | row 5 (`[(−4)² − 16]q(−4) − 4a + b = −32`) | |
| B6 | 10.0 | row 6 (`−4a + b = −32 … (1)`) | |
| B7 | 12.0 | row 7 (`∵ p(x) is divisible by x − 4.`) | box `Divisible → remainder = 0` (141.75 × 21 pt) |
| B8 | 14.0 | row 8 (`∴ p(4) = 0`) | |
| B9 | 16.0 | row 9 (`(4² − 16)q(4) + 4a + b = 0`) | |
| B10 | 18.0 | row 10 (`4a + b = 0 …… (2)`) | |
| B11 | 20.0 | row 11 (`(1) + (2): 2b = −32`) | |
| B12 | 22.0 | row 12 (`b = −16`) | |
| B13 | 24.0 | row 13 (`Substitute b = −16 into (2).`) | |
| B14 | 26.0 | row 14 (`4a − 16 = 0`) | |
| B15 | 28.0 | row 15 (`a = 4`) | |
| B16 | 30.0 | — (a step of its own, 2 s) | `ax + b`, `b = −16`, `a = 4` all **green**, kept to the end |
| B17 | 32.0 | rows 16+17 as one block | the block **green**, kept; B16's three greens stay |

**The boxes** are tight plain rectangles: black 3.2 px non-scaling rule, **3.5 pt** of paper on every
side, no corner radius — ink + 7 × 7 pt. Measured: B2 **186.25 × 52.25** at page (147.0, 491.94), B4
**106 × 21** at (403.69, 519.75), B7 **141.75 × 21** at (305.5, 567.63); padding 3.5/3.55/3.5/3.5 pt on
B2 (the 0.05 is the JPEG-free `Range` rounding), own overlap **0 px²** on all three. B2's three lines are
`Remainder degree` (green) `< divisor degree:` (red) / `Quadratic divisor (degree 2)` (red) / `→ Remainder
= ax + b (degree 1)` (green) — the teacher's colour logic: **divisor red, remainder green**, which is why
B2's two bands are that way round too (they were swapped in v87 after the teacher saw them). In the third
line `ax + b` is **maths italic** (`katex.renderToString("ax+b", { output: "html" })` at 1 em, so 12.5 px)
while the rest of the line stays upright; that made the box 0.75 pt taller (51.5 → 52.25) and left the
width at 186.25 (line 1 is still the widest). The arrows are `→`, not `->`.

**The question band** is `media[].hints`: **x 221.8–358.0, y 417.8–431.2 pt** (the ink of "p(x) is divided
by x² − 16", stopping before the full stop at 359.0), #ffe14d at 0.55, in at 0 s, fade **1.7–2.0 s**,
8.3 pt above the panel; it is a page overlay only (never in the PDF, never on the ink layer) and
`hint_probe` now walks every band a clip carries.

**QA.** `guide_audit sm05a p3b` exit 0 — 17 rows over 11 lines, one beat each, top to bottom; 17 beats at
2.00 s; notes in/out inside their beat; own 0 px²; question clearance 8.83 / 11.08 pt; 7 bands, each
covering its ink, and the four kept bands still at 0.40 on the last frame; 3 boxes each 3.5 pt tight.
`baseline_probe` 0.01 px; `guide_check p3b` all checks pass (39 including the scrubber, the ink and the
36.00 s clip); `hint_probe` 9 ok; `check_book` sm05a --shots clean, sm05b clean (2 old warnings — the
engine gained `data-hint` only); `release_probe` 25/25; `pdf_name_probe` S4 OK; CACHE `ebooks-v87`.

**The bands' colours are measured in the clip, not read off the config** (teacher, 2026-12-02): the audit
decodes one mp4 frame per band straight to rgb24 and samples inside that band's own rectangle, dropping
glyph ink and bare paper, then compares the median with the tint the book asks for (`255 − o(255 − c)`
over white). Measured: `x² − 16` rgb(240,146,146) vs #e00000 @0.42 → rgb(242,148,148), and every green
rgb(171,214,184) vs #2e9e4f @0.40 → rgb(171,216,185); every band within **Δ 2**. It also reads the italic
glyphs back out of the note box: `"axb" in KaTeX_Math`.

**Two wording points for the teacher** (the brief's own table disagrees with the key): rows 3 and 7 of
the key start with **∵** (because), not ∴ — the clip keeps the key's ∵; and the third note line reads
`→ Remainder = ax + b (degree 1)`, not "Divisor", because line 2 calls the divisor quadratic (degree 2)
and it is the remainder that must be at most degree 1.
| 2026-12-02 | The "Challenge Zone" title still sits far above Q7 after the 7 pt crop | The crop was not the cause: Q6's `space: 140` cut at 497.3, inside the title's ink, and moved every line at or below it down 140 pt (plus Q5's 40) while the title stayed — a rendered gap of **148.67 pt** and a 2 px torn sliver of the title's underline at 677.3. Fixed by baking 140 pt of real paper into `pages/p04.jpg` at row 1446 (482.0 pt) and dropping Q6's `space`; page height 841.92 → **981.92**, Q6 region → [66, 273.1, 546, 637.3], Q7 region → [66, 701.2, 546, 922]. Rendered: title ink 662.00–678.00, Q7 ink top **686.67** (unmoved) → gap **8.67 pt**, no stray ink. New `tools/qa/cz_probe.mjs` (measures the rendered sheet, not the image) |
| 2026-12-02 | Practice 3b: pull the printed frame's floor below the last line, then animate the answer | Frame floor **768.33 → 805.00** (110 px of paper at the old rule's row 2305, side rules extended, folio 791.3 → 828.0, page 841.92 → **878.59**) — the answer's line-box bottom is 795.13, so the floor now clears it by **9.87 pt** and `space: 90` is gone (region [140, 439.5, 512, 804.5]). The answer became the inline clip (`P3B_STEPS`, `printed: true`): 11 lines / **17 rows**, 17 beats × 2 s + 2 s tail = **36.00 s / 1080 frames / 755 KB**, region 372 × 365 pt → 1488 × 1460. Reveal device gained per-row units inside an aligned block, tight black boxes (3.5 pt), colour bands with their own windows (`marks`), and several page hints (`media-hint[data-hint]`); `guide_audit` gained the row/band/box checks (its "p3a" prefix and question-ink table are now per book). QA: audit exit 0 (own 0, 7 bands, 4 kept at 0.40), baseline 0.01 px, `guide_check` p3b all pass, hint_probe 9 ok, check_book both books, release 25/25; CACHE `ebooks-v86` |

| 2026-12-02 | Swap B2's two bands (divisor red, remainder green) and set the note's `ax + b` in maths italic | `x² − 16` **#e00000 @ 0.42** and `ax + b` **#2e9e4f @ 0.40** (B16/B17 unchanged, the note's own words unchanged — the bands now agree with the note: divisor red, remainder green). Line 3 of the note is `→ Remainder = ` + KaTeX `ax+b` at 1 em (12.5 px) + ` (degree 1)`, so a/x/b are italic in KaTeX_Math and the words stay upright; the tighter maths made the box **52.25 pt tall** (was 51.5) with the same 186.25 width, 3.5 pt padding on all four sides, own overlap 0. The clip was re-rendered: 36.00 s / 1080 frames / 774 401 B, poster 52 451 B, timeline and geometry untouched. `guide_audit` gained a **pixel sampler**: it decodes one frame per band from the mp4 (ffmpeg → rgb24) and compares the sampled median with `255 − o(255 − c)` — `x²−16` rgb(240,146,146) vs 242,148,148 and every green 171,214,184 vs 171,216,185, Δ 2 — plus an italic read-back (`"axb" in KaTeX_Math`). QA: audit exit 0, baseline 0.01 px, `guide_check` p3b and p1/q2/q4/p3a all pass, hint/cloud/cz probes OK, `check_book` both books, release 25/25, pdf OK; CACHE `ebooks-v87` |

| 2026-12-02 | Every teaching animation must show **nothing** in its panel before play — only the play button and the scrubber; loading page 10 already showed `Let p(x) = (x² − 16)q(x) + ax + b` and page 2 the division's first line. Engine-level, one layer for all five clips, no mp4 to re-render | `engine/viewer/media.js` + `engine/styles.css` add a white `div.media-curtain` to every panel: exactly the video's rect (four edges within 0.6 px), `pointer-events: none`, `z-index: 0` painted after the video and before the ink canvases (which are later siblings of the overlay); the scrubber (z 5) and the play button (z 6) stay above it. Lifted for good by the first `play` or any seek past 0.01 s (`syncBar`) and never brought back by 0 or a replay; a reload is a fresh visit. `export.js` never draws a panel and a `@media print` rule hides the curtain, so the poster prints as before; the mp4s, posters, stages and timelines are untouched. Non-white px inside each panel at rest, before → after: **p1 11 053 → 0**, **q2 8 302 → 0**, **q4 9 845 → 0**, **p3a 9 755 → 0**, **p3b 17 854 → 0**; after a real click on ▶ the same rectangle carries **15 453 / 19 827 / 16 002 / 54 916 / 58 117** non-white px. `guide_check` gained the at-rest pixel reader, the control counts (p3b at rest: 4 754 track + 738 thumb + 1 758 button px), the fresh-visit ink-above-curtain proof (1 234–1 787 dark px) and a real-pointer play test; it now reaches the clip's page through the thumbnails (one next-page click only ever served page 2). QA: `guide_check` p1/q2/q4/p3a/p3b all pass, `guide_audit` all five exit 0, `baseline_probe` 0.01 px, hint/cloud/cz probes OK, `check_book` sm05a --shots clean, sm05b clean (2 old warnings), `release_probe` 25/25 with `?v=ebooks-v88`, `pdf_name_probe` S4 OK; reader build tag **v88**; CACHE `ebooks-v88`. Contact sheet `reference/guide-stills/sm05a-idle-vs-play-v88.png` |


## Known warnings

`node tools/qa/check_book.mjs sm05a --shots` → **OK, no blocking problems, no warnings.**
