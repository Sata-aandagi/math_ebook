# SM05 (B) More about Polynomials (`sm05b`)

| | |
| --- | --- |
| Form | S5 |
| Book id / storage | `sm05b` (never rename) |
| Source | `books/sm05b/source/` — QUE 16 pages, ANS 15 pages, offset **−1** |
| Status | live (local only; not published) |
| Live | `reader.html?book=sm05b` |

## Source facts

- Page structure (QUE page numbers): **p1** cover; **p2** Section 1 *Factor Theorem* — the summary panel with the printed example `x³ − 2x² − x + 2` and the CASIO steps (no answer box, so no card); **p3** Practice 1, Practice 2 and Q1; **p4** Q2–Q5; **p5** Q6–Q8; **p6** Q9–Q10; **p7** Q11–Q13; **p8** Challenge Zone + Q14; **p9** Section 2 *Solve f(x) = 0 [DSE-Typed Question] Part I* — the summary with the printed worked example (no card); **p10** Practice 2 (the DSE-typed question); **p11–p16** Q15–Q20, one question per page.
- The ANS has one page fewer and no cover: every ANS page is the QUE page minus one, confirmed page by page (ANS p1 = QUE p2 … ANS p15 = QUE p16). `ansPageOffset: -1`.
- Answer space: Practice 1, Practice 2 and Section 2's Practice 2 are printed with a thin rectangular frame around the working area; the numbered questions have plain blank space. The teacher's working sits in a red box, usually right of the question text.
- MC answers from the ANS: **Q5 A, Q6 C, Q7 D**. The printed answer squares are on QUE p4 and p5 only:
  - Q5 `[525.7, 710.7, 551.8, 736.8]`
  - Q6 `[525.7, 222.5, 551.8, 248.5]`
  - Q7 `[525.7, 438.5, 551.8, 464.5]`
- Q15(a): the key's `c = −2` — the minus is printed small. (b) then substitutes `− 2x + (−2) − 5`, which only balances with `c = −2`; checked against (c) `x⁴ − 5x² − 8x − 12 = 0`.

## Question map

| Section | Questions | Pages | Notes |
| --- | --- | --- | --- |
| Factor theorem (`ft`) | Practice 1, Practice 2, Q1–Q13 | 3–7 | Q2–Q13 are plain blanks; the two practices are printed frames |
| Challenge (`ch`) | Q14 | 8 | Four parts (a)–(d), long |
| Solve f(x) = 0 (`sf`) | Practice 2, Q15–Q20 | 10–16 | Every question ends with a "someone claims…" judgement part |

## Special cases

- **MC regions** moved right of the options, as in sm05a: `q5 [140, 585, 512, 782]`, `q6 [140, 95, 512, 282]`, `q7 [140, 330, 512, 490]`, so the working never covers the printed options (they end at x ≈ 126).
- **Q1** answers go beside the printed (a)/(b)/(c) lines: `region [140, 630, 512, 782]`.
- **Practice 2 (Section 2)** region starts at `y = 192` (just under "Explain your answer.") instead of the generated `215`; the extra 23 pt is what makes its answer fit without scrolling.
- `space` opened for q1 (90), q3 (10), q4 (14), q5 (28), q6 (40), q8 (88), q9 (186), q10 (208), q11 (200), q12 (150), q13 (196), q14 (312), q19 (84).
- Practice 1 and Practice 2 are printed frames. From the first build they were shorter than the
  teacher's working, so both answers scrolled inside their box (185 / 96 pt). On 2026-12-02 the teacher
  first chose to grow the frames (that page bake was **rolled back** — see the log), then decided
  differently: **Practice 1 is the clip** (the answer leaves the page entirely, no frame change, no
  `layout.json`/`book.json` geometry change), and **Practice 2 keeps scrolling** (96 pt). The page
  image is the original one again; `pages/p03.jpg` is 1786 × 2526 px, page 841.92 pt.

## Book-local authoring helpers (`solutions.js`)

The long-division and equation helpers are copied verbatim from `books/sm05a/solutions.js`
(`const raw` … `eqParts`). This book adds three, because the key's layout needs them:

- `eqCol(rows)` — the ∵/∴ column plus a right-hand tag column (`……(1)`), for Q8, Q9, Q14(a),
  Q15–Q19. Row: `[symbol, left, right, tag?]`.
- `eqColOr(rows)` — the same with the final "… or …" branch (Q4), six columns.
- `EQ` / `EQCOL` / `EQCOLOR` — the wrap-safe entry points used by every array in this book.

**Why the wrap-safe entry points:** the reader lays an answer out again in "wrap" mode when the
authored layout does not fit, and that mode cuts a maths string at every `=` it meets at brace
depth 0. An array cut there loses its `\begin`/`\end` pair and is printed as raw TeX. `&{}\mathrel{=}`
keeps the array's own sign inside a group, and `guard()` does the same for an `=` written inside a
cell ("f(1) = 3(1)³ + … = −20 ≠ 0"). Both were needed here: the first draft printed several arrays
as red TeX.

## Practice 1's clip (2026-12-02, re-cut six times on 2026-12-03, once on 2026-12-08)

The page's own answer, revealed row by row in the printed frame, with the teacher's thinking beside
it: part (a) **retires into the page**, part (b) finishes in **two columns**, four textboxes carry the
argument, and from the third round the working is coloured **in its own ink** — no band behind the
letters. The fourth round took the last beat off the printed page (no band lights the question any
more) and made each object of the conclusion one coloured thing. The printed page never moved in any
round.

- **Stage**: `books/sm05b/media/guide-p1.html` + this book's copy of `reveal.js` / `reveal.css`
  (copied from sm05a, then extended: `arrange()`, `spec.hide`, `spec.gaps`, `note.linesAt` (a box that
  grows a line a beat), `note.side: "above"` / `"below"` / `note.alignX` / `note.dx`,
  `spec.marks[].find` / `.exclude` / `.front` / `.rect` (a band placed by hand), `spec.recolors` (the
  ink itself), `b.overAllPx`, `rowsInfo`/`hidesInfo`/`gapsInfo`/`recolorsInfo`). Frame
  [66, 146.9, 546, 346.2] pt = **480 × 199.3**, at **1600 × 664 px** (3.3333 stage px per page pt);
  the type is the book's own 12.5 px. **30.00 s / 900 frames / 418 751 B (409 KB)**, poster
  20 155 B; CACHE `ebooks-v98`.
- **Step data**: `P1_STEPS` (both boxes, verbatim); `SOLUTIONS` keeps
  `{ id: "p1", printed: true, boxes: [] }`, so the reader has no `.qa`, no `.abox` and no step counter
  behind the panel. The stage keeps a **copy** of the tex and names one object per colour in it
  (`\htmlClass{mk-fx}{f(x)} = \htmlClass{mk-c1}{(x-1)}\htmlClass{mk-bracket}{(x^{2}-x-42)}`,
  row 9) — one span each, the bracket whole, so the ink can be coloured and the whole bracket lit; the
  reader never sees that copy, and the row still inks **181.09 pt** wide, exactly as the page sets it.
  The three colours are one set everywhere: green `#2e9e4f`, blue `#2f6fd0`, red `#e00000`.
- **Beats** (2 s each, then a 2 s hold):

  | beat | t | what shows |
  | --- | --- | --- |
  | B1 | 0 | `(a)` + `∵ f(x) is divisible by x − 1.` + textbox `→ x − 1 is a factor of f(x)` |
  | B2 | 2 | `f(1) = 0` + textbox `factor theorem` |
  | B3 | 4 | `(1)³ − 2(1)² + k(1) + 42 = 0` |
  | B4 | 6 | `k = −41` (with the key's underline) |
  | B5 | 8 | no new row: part (a) fades out over 1 s; the page shows the boxed `k = −41` |
  | B6 | 10 | `(b)` + `f(x) = x³ − 2x² − 41x + 42` |
  | B7 | 12 | the three-line textbox, line 1 |
  | B8 | 14 | the textbox, line 2 |
  | B9 | 16 | the textbox, line 3 — `q(x)` green, `f(x)` blue, `(x − 1)` red |
  | B10 | 18 | `By long division,` |
  | B11 | 20 | the division block, whole — its ink turns divisor red / dividend blue / quotient green |
  | B12 | 22 | `∴ f(x) = (x − 1)(x² − x − 42)` — the line lands already coloured: `f(x)` blue, `(x − 1)` red, the bracket green |
  | B13 | 24 | no new row: the green note lands under the line and the bracket lights pale yellow; both gone at 25.66 s |
  | B14 | 26 | `= (x − 1)(x + 6)(x − 7)` |

  The old B6 (a beat that only lit the printed polynomial and the `k` box) was deleted in the fourth
  round: 15 → **14 beats**, 32 → **30 s**, and every later time moved 2 s earlier.
- **Part (a) sits exactly where the reader had it** — rows at 21.75 / 46.34 / 69.94 / 93.53 pt from
  the frame's top, `baseline_probe` worst **0.01 px** (fixture `reference/guides/p1-baselines.json`,
  `--from=1 --count=4`: the header is not an `.ln`). Colouring the ink does not move it: the same
  0.01 px after the fifth round.
- **Part (b) rides to the frame's top** once (a) is gone: rows at 4.00 / 21.75 / 46.33 /
  69.83..196.81 pt — the reader's own positions minus the (b) block's 129 pt offset — so the division's
  box ends **2.49 pt** above the frame's bottom. `baseline_probe --box=2 --from=6 --count=3` worst
  **0.10 px** (fixture `p1-b2-baselines.json`; the last two lines are placed in the new column, so they
  are compared by the audit instead).
- **The right column**: the division's ink ends at **214.14 pt**, the new column's ink starts at
  **228.12 pt** → **13.98 pt** (the teacher's 12–16 window), bottom-aligned to the division's ink (both
  ink bottoms at **190.56 pt**), ending at **402.89 pt**.
- **The four textboxes** (plain black tight boxes, 3.5 pt of paper on every side, 12.5 px type with
  the maths in KaTeX at 1 em):
  - B1 `→ x − 1 is a factor of f(x)`: **144.6 × 21.6 pt at 166.72, 20.5**, in with the beat, out at 1.66 s.
  - B2 `factor theorem`: **80.1 × 20.7 pt at 249.36, 45.04**, 12 pt right of row 2's ink.
  - B7 the three-line textbox, **264.9 × 54.1 pt at 185.76, 4.25**, kept to the last frame and grown
    **21.7 → 37.9 → 54.1 pt** as its lines land at 14.12 / 16.12 s (line 1 comes with the box at
    12.12 s — `linesAt: [6, 7, 8]`, beat **indices**, see the eighth-round note); line 3 is coloured
    word by word. It clears
    the division (bottom 58.35 vs the division's top 70.58) and every later row: **over nothing — 0 px²**.
  - B13 `don't forget to factorize completely`, **green `#2e9e4f`**, **182.4 × 20.7 pt at 224.87,
    173.72** — **under** the conclusion line it explains: 8 pt below that row's ink (165.72), 9.4 pt
    right of the division's ink (214.14), 4.88 pt above the frame's bottom (199.3), and **31.67 pt
    clear of the scrubber** (the bar paints 425.0, 276.1 → 530.8, 288.9 in page points; the box paints
    290.8, 320.6 → 473.3, 341.4; intersection **0.00 pt²**, proved on the composited reader still by
    `tools/qa/note_scrub_probe.py`). It is **not kept**: it fades out with the one pale-yellow band at
    25.36–25.66 s, before the last step.
- **The ink colours** (`spec.recolors`; the glyphs themselves, never a band, so the page's own type
  keeps its size, weight and line box):
  - From B11 (20.0 s, done 20.3): divisor `x − 1` **red `#e00000`** (3 glyphs, 24.75..54.56 ×
    92.12..108.12; the division bracket `)` is not a text atom and stays black), dividend
    **blue `#2f6fd0`** (11 glyphs, 73.14..207.64 × 91.41..108.12; the dividend's rule stays black),
    quotient **green `#2e9e4f`** (6 glyphs, 115.37..207.64 × 68.8..85.51).
  - From B12 (22.0 s, done 22.3) — the line arrives already coloured (teacher, fifth round) —
    one object each: `f(x)` **blue** (240.40..269.34 × 148.12..164.12), `(x − 1)` **red**
    (283.08..323.01), and the **whole bracket** `(x² − x − 42)` **green** (323.01..397.96, parens
    included). The bracket is **not** coloured term by term: the three term spans of the third
    round are gone.
  - Every recolour names its row as well as its rectangle: two rows can share a rectangle of the frame
    (the retired part (a) sits at the same height as part (b)'s division), and a rectangle alone
    recoloured the other row's words.
  - Proved from the clip's own pixels (the darkest quarter of the ink inside each rect): red
    rgb(164,13,14) / (162,4,7), blue rgb(48,97,172) / (45,97,179), green rgb(53,135,80) / (54,136,57) —
    the right hue each, Δ 22–62 because 12.5 px strokes lose chroma to the clip's 4:2:0 subsampling (the
    pale-yellow band, an area, comes back at Δ 2).
- **One pale-yellow highlight, gone before the last step** (24.12 → 25.66 s): the whole bracket
  `x² − x − 42`, a band **behind** the ink (322.01, 147.52 → 398.96, 164.72) — same rect as in v93,
  because the span it finds wraps the same words. `#ffe14d` @0.55; the clip's pixels read
  rgb(254,238,155) against 255,239,157 for a band of that colour over white — Δ 2. The band over the
  note's box is **gone** (fourth round): the note carries no highlight at all.
- **Nothing is highlighted on the printed page any more.** The old page beat (two `#ffe14d` bands on the
  polynomial and on the `k` box, 10.0 → 12.0 s) was deleted with its beat, and `book.json`'s
  `media[].hints` is gone: the page shows the printed question plain for the whole clip.
- **`k = −41` on the page, boxed**: border box **57.66 × 34 pt at page 170.0, 108.5**, a 1 pt black rule
  with 3.5/4 pt of paper inside. **6.0 pt** right of `(a) Find the value of k.`'s ink (164.00),
  **3.84 pt** under the polynomial's ink above (104.66), **4.40 pt** above the panel (146.9). Hidden at
  rest, in with the 8→9 s shrink, stays to the last frame, back on a seek, page-overlay only.
- **Clearances**: the panel top is **6.57 pt** under the last question glyph (the printed answer
  frame's own area, fixed by the teacher — under the usual 8 pt floor, so `guide_audit`/`guide_check`
  use a recorded 6 pt floor for sm05b p1); the first ink inside the panel is **10.57 pt** under it.
- **The idle panel is blank by two devices**: the video (and so its poster) is `visibility: hidden`
  until the panel is started, set inline in `media.js` and repeated in `styles.css`
  (`.media:not(.media-started) video`), with the white curtain as the second line of defence.
  `guide_check` counts the painted panel at rest (**0 non-white px** of 1 192 150 on p1) and checks the
  clip's own visibility before and after play.
- **QA**: `guide_audit sm05b p1` exit 0 (14 beats × 2.00 s, 17 rows over 11 lines in order, own 0 px²,
  the kept textbox 0 px² against every later row, every row inside the frame, column gap 13.98 pt,
  retired rows at 0 on the last frame, **1 band** — pale yellow on the bracket, gone by 25.66 s — and
  **6 recolours**, each proved from the clip's pixels); `guide_check sm05b p1` **60/60**;
  `hint_probe sm05b p1` all ok (0 hints, no band on the box); `baseline_probe` 0.01 / 0.10 px;
  `check_book sm05b` **1 warning** (p2's 96 pt, unchanged), sm05a clean; sm05a's five clips re-run
  (**60/60 each, idle 0**); `release_probe` all passed with `?v=ebooks-v94`; `pdf_name_probe` S4 OK.

## Practice 2's clip (2026-12-03, cut twice the same day)

The same treatment as Practice 1: the answer sheet's working, revealed row by row inside the printed
frame, so the framed Practice 2 no longer scrolls (it had needed 96 pt more since 2026-11-26).
Nothing printed on the page moved; the panel's bottom edge did, because the first cut covered the
frame's own bottom rule (see below).

- **Stage**: `books/sm05b/media/guide-p2.html` + the book's `reveal.js` / `reveal.css`. Frame
  [66, 400.6, 546, **602.8**] pt = 480 × **202.2**, at **1600 × 674 px**, 12.5 px type at one px per
  point: **32.00 s / 960 frames / 496 490 B (485 KB)**, poster 21 570 B; CACHE `ebooks-v97`.
- **Step data**: `P2_STEPS` (verbatim; the ∵ block stays the one row the reader sets and its two rows
  are revealed one beat each with `sub`), plus the stage's own copy of the conclusion's tex with three
  `\htmlClass` spans (`mk-px`, `mk-x1`, `mk-q`); then `{ id: "p2", printed: true, boxes: [] }`.
- **Beats** (2 s each, then a 2 s hold):

  | beat | t | what shows |
  | --- | --- | --- |
  | B1 | 0 | `Let f(x) = 5x³ + 10x² − 25x − 30.` + `Plug in simple integers like 1 and −1 until you get f(x) = 0` |
  | B2 | 2 | `∵ f(1) = 5(1)³ + 10(1)² − 25(1) − 30 = −40 ≠ 0` + `try x = 1` |
  | B3 | 4 | `f(−1) = 5(−1)³ + 10(−1)² − 25(−1) − 30 = 0` + `try x = −1` / `→ f(−1) = 0` |
  | B4 | 6 | `∴ x + 1 is a factor of f(x).` + `factor theorem` |
  | B5 | 8 | no new row: the three rows fade out over 1 s; the frame is empty |
  | B6 | 10 | no new row: the printed polynomial lights pale blue and `f(x)` is written after it (both page overlays, kept to the end) |
  | B7 | 12 | the three-line textbox, line 1 |
  | B8 | 14 | the textbox, line 2 |
  | B9 | 16 | the textbox, line 3 — `q(x)` green, `f(x)` blue, `(x + 1)` red |
  | B10 | 18 | `By long division,` |
  | B11 | 20 | the division block, whole — its ink turns divisor red / dividend blue / quotient green |
  | B12 | 22 | `∴ 5x³ + 10x² − 25x − 30`, the polynomial **blue as it lands** |
  | B13 | 24 | `= (x + 1)(5x² + 5x − 30)`, `(x + 1)` **red** and the bracket **green as it lands** |
  | B14 | 26 | no new row: the green `factorize completely` lands under that line and `(5x² + 5x − 30)` takes the one pale-yellow band; both leave at 27.66 s |
  | B15 | 28 | `= (x + 1)(x − 2)(5x + 15)`, the key's underline kept |

- **The panel no longer covers the frame's bottom rule.** The rule is one pixel row of
  `pages/p03.jpg` at y = 1811 px = **603.65 pt** (1786 px wide page, 3.000 px per pt); the first cut's
  region stopped at 604.1 and the video covered it. The region now stops at **602.8**, 0.85 pt above
  the rule's top edge, and the reader's own pixels show the whole rule: **1729 dark px in one run**
  from x 65.83 to 546, **no gap** (before: **0 dark px** anywhere along x 66..546). The panel is
  0.9 pt shorter; the working still fits (the division's box ends 196.81 pt into a 202.2 pt frame).
  `layout.json`'s p2 `region` follows it to 602.8 as well: `guide_check` finds a clip's panel by
  matching `media[].region` to the question's `layout.json` region, and the page image is untouched.
- **Why 602.8 and not the 603.2 the teacher asked for**: the video is 1600 px wide, so the even
  frame height that keeps the aspect exact is 674 px = 202.2 pt; 202.6 pt needs 675.33 px and an odd
  height, and H.264/yuv420p refuses odd dimensions (the first render died in libx264). 602.8 keeps
  0.64 pt of paper above the rule — reported, not hidden.
- **The page's pale-blue beat** (B6, both kept to the last frame):
  - the printed polynomial `5x³ + 10x² − 25x − 30` under a `#8fc4f0` @0.55 band
    **92, 379.6 → 218.4, 395.5** (over its ink 93.1..217.3 × 380.5..394.6); the reader's own pixels
    read exactly **rgb(194,223,247)**, the value `#8fc4f0` @0.55 gives over white (Δ 0), and the paper
    beside it reads 255,255,255.
  - `f(x)` in **blue `#2f6fd0`** at page **222, 379.5**, ink 222..247.33 × 379.5..395.51 — right after
    the band, on the printed line's own baseline (3.6 pt clear of the band). **It cannot stand under
    the band**: the paper between the printed ink (394.6) and the panel top (400.6) is 6.0 pt and a
    12.5 px word needs 14 pt — and the reader's page overlay paints **under** the panel (the panel is
    a later layer of the sheet), so anything in x 66..546 below 400.6 is invisible (measured: the
    first attempt at page 72,402 never painted). A page overlay could only be drawn over the panel by
    an engine change.
- **The trial's notes** (all tight boxes, 12.5 px, one beat each):
  - the instruction, `Plug in simple integers like 1 and −1` / `until you get f(x) = 0` in two lines,
    **190.8 × 36.6 at 211.69, 0.6** — right of `Let f(x) = 5x³ + 10x² − 25x − 30.` (ink ends 199.69,
    12 pt gap), as the teacher marked it (seventh round). It ends at 402.49, **75.51 pt inside the
    frame**. It does not fit the paper between row 0's ink and the `f(1)` row that follows: the box is
    36.6 pt tall and the paper above that row's ink is 31.55 pt, so it hangs at the frame's own 2 px
    margin and its lower **5.05 pt** lie over the band `f(1)` will take. No frame shows both — the
    note is gone at 1.66 s, `f(1)` lands at 2.0 s — and the audit measures notes against the ink that
    is **on screen in their beat**, so this box covers nothing. The teacher's own fallback was
    "右移少許容許與下一行錯開".
  - `try x = 1` (50.7 × 21.6 at 360.5, 26.84) right of the ∵ block's ink (348.5), `x` in KaTeX italic.
  - `try x = −1` is **two lines** now (teacher, seventh round): **78.6 × 37.8 at 360.5, 34.14**, its
    centre on the `f(−1)` row's ink (53.04), `dy` 8.1 keeps it there now that it is taller.
    `→ f(−1) = 0` is KaTeX, the arrow and the words upright.
  - `factor theorem` (80.1 × 20.7 at 159.39, 65.98) beside the `∴ x + 1 is a factor of f(x).` row: the
    teacher's own suggestion was the `f(−1) = 0` row, but that row's right-hand column already holds
    `try x = −1`, and 57.9 + 8 + 80.1 pt from 360.5 would run 26 pt past the frame.
- **The three-line textbox**: 264.9 × 54.1 at **185.76, 4.25**, kept to the last frame and grown
  21.7 → 37.9 → 54.1 pt at 12.12 / 14.12 / 16.12 s; line 3 wears the colours. It clears every later
  row: **over nothing — 0 px²**.
- **The working** (placed by the stage after the shrink): `By long division,` at 46.33; the division
  at 69.83 (ink 70.58..190.56, 7 rows); the conclusion in a new column at **223.37**, the first line
  level with the division's ink, pitch 24.58, the last line's ink ending 137.61; the column's ink
  starts **13.98 pt** right of the division's ink (12–16).
- **The conclusion's two coloured lines** (the stage's copy of the tex marks the objects; the reader's
  tex is untouched):
  - `∴ 5x³ + 10x² − 25x − 30` — the polynomial **blue** `#2f6fd0` from 22.0 s (done 22.3): 1 span,
    246.9..372.75 × 70.58..86.58.
  - `= (x + 1)(5x² + 5x − 30)` — `(x + 1)` **red** `#e00000` and `(5x² + 5x − 30)` **green**
    `#2e9e4f` (the quotient's own colour, teacher seventh round; it was blue for one round) from
    24.0 s (done 24.3): 260.64..300.58 and 300.58..388.53, both 95.16..111.16. The clip's pixels read
    rgb(173,6,7) and rgb(48,140,77) against rgb(224,0,0) and rgb(46,158,79) — Δ 51 / Δ 18, the 4:2:0
    muting every coloured glyph takes.
  - the last line stays black: the teacher named the two lines, and the underline marks the answer.
- **`factorize completely`** moved under the second line: **109.5 × 20.7 at 223.37, 120.75**, 8.0 pt
  under that line's ink, with a pale-yellow `#ffe14d` @0.55 band **behind** `(5x² + 5x − 30)`
  (299.57, 94.55 → 389.52, 111.75). Both appear at 26.12 s and leave at 27.66 s, before the last line
  lands — the same pattern as p1's note.
- **Scrubber**: (352, 176), the only clear 120 × 14 strip the finished panel has.
- **Clearances**: panel top 6.00 pt under the last question glyph (the second 6 pt pinned-region floor
  after p1); the page overlays end at 395.51, i.e. 5.09 pt above the panel; the bottom rule is 0.85 pt
  below the panel's edge.
- **QA**: `guide_audit sm05b p2` exit 0 (15 beats × 2.00 s, 15 rows over 8 lines, own 0 px², over
  nothing, the kept textbox 0 px² against every later row, every row inside the frame, column gap
  13.98 pt, retired rows at 0 on the last frame, **1 band** cleared before the last frame, **6
  recolours** proved from the clip's pixels); `guide_check sm05b p2` **60/60** (idle 0 non-white px,
  scrubber paints); `hint_probe` all 19 (band + `f(x)`: at rest hidden, on with the beat, `f(x)` kept
  to the last frame, band kept to the last frame, exact positions, band pixels the book's colour,
  never in the PDF); `baseline_probe` `--from=0 --count=3` 0.01 px; the frame's bottom rule in the
  reader **1729 dark px, one run, no gap**; `check_book sm05b` **0 warnings**; `check_book sm05a`
  clean; the other six clips 60/60 each; `release_probe` `?v=ebooks-v97`; pdf name OK.

## Q8's clip (2026-12-08)

Q8 became the book's third clip. Its answer never fitted its region: the reader sets **12 rows, 349.5
pt** tall, and the printed answer region is **480 × 245.7 pt** — the page was only showing the whole
answer because `space: 115` opens 115 pt of paper under the region and the answer flows into it. A
panel confined to the region would have hidden 103.8 pt of it.

- **The panel is the answer AREA, not the region**: **[66, 536.3, 546, 897.0] = 480 × 360.7 pt**, i.e.
  the printed region plus the 115 pt the page already opens for this question. `pages/p05.jpg`,
  `layout.json`, `extract.overrides` and `space: 115` are **untouched**: the sheet still grows at 782,
  so the printed folio still lands at **901**, 4.0 pt under the panel, and the rendered page looks
  exactly as it did with the typed answer. The video is **1600 × 1202 px** (360.6 pt, the even height
  H.264 needs) inside a 360.7 pt box — a 0.03 % fit.
- **Two QA tools learned the second kind of panel.** `guide_check` pairs a media entry with its
  question when the region matches **or** when it matches `region ∪ space` (only for a question whose
  `space` > 0), and its "panel is exactly the answer area (region + the space the page opens)" check
  compares against that area; the aspect, "no page text under the panel" and button checks follow the
  panel's own rect. `guide_audit` gained `"sm05b/q8": 530.3` (the question's last line) and a 6 pt floor,
  like p1 and p2.
- **18 beats × 2 s + 2 s = 38.00 s / 1140 frames / 551 858 B (539 KB)**, poster 29 781 B,
  1600 × 1202, CACHE `ebooks-v99`. Rows: 12 lines, 16 reveal units (rows 5, 8, 9 and 11 are the two-row
  arrays, one beat each), `baseline_probe --from=0 --count=4` **0.01 px**.
- **The two devices the teacher allowed on this clip only** (`reveal.js`: `spec.underlines`,
  `spec.arrows`, both in the front layer, both following the clip's clock):
  - **B4, the rules**: 1 pt, `#111111`, **1.40 pt under each row's own ink**, spanning it exactly —
    row 1 `7 .. 170.29` at y **23.74**, row 3 `7 .. 189.73` at y **72.93**. Kept to the last frame.
  - **B5, the arrows**: `(176.30, 13.55) → (262.75, 23.78)`, **87.05 pt**, and
    `(195.73, 62.73) → (262.75, 52.50)`, **67.80 pt**; 6 pt head, 6.00 pt off their row's ink, 4 pt short
    of the box, and they cross **no other row's ink** (the audit walks the segment against every
    sub-row's ink). `leaders()` stays empty, so the rest of the book still draws no pointer.
- **The textbox**: `f(x) = (x+1)(x+5)q(x)` / `where q(x) is a polynomial`, **147.9 × 37.8 at 266.75,
  19.24**, kept to the last frame. It is right of rows 2–3, not rows 2–4: `f(−1) = 0` and its
  substitution reach x **347.11**, which leaves only **120.89 pt** on the right for a box that needs
  147.9 (one line of the maths alone is 140.76). Its first line carries the pale blue below.
- **Three pale-blue bands, all kept to the last frame** (`#8fc4f0` @0.55; the clip's pixels read
  **rgb(192,222,246)** against rgb(193,223,247), Δ 1):
  - the textbox's first line: rect **269.44, 22.03, 142.35 × 17** — from 8.12 s.
  - `f(−1) = 0`: rect **255.60, 78.13, 72.60 × 17.39** — from 10.12 s.
  - `f(−5) = 0`: rect **246.90, 163.50, 72.60 × 17.39** — from 18.12 s.
  - The two zero rows are lit **on their words, not on the row**: the book right-aligns the operand
    against the widest substitution in the array, so the row's ink runs `∴` at 25.2..32.7 and the
    statement at 257.1..326.7 with 224 pt of empty paper between them. A band on the whole row measured
    **341.7 pt** of blue with nothing inside it (teacher, 2026-12-08: highlight the words); these two
    hand-placed rects cover the statement only, measured off the row's own glyph runs plus 1.5 pt.
- **`marks` gained `keep: true`** in `reveal.js`: a band whose window is pushed past the clip's end, so
  its fade-out never runs (the audit's "kept to the last frame" check used to fail a band whose `to`
  was exactly the duration, because the 0.3 s fade had already started at `duration − 0.05`).
- **The scrubber** sits at (352, 336), bottom right: the finished answer's last row ends at x 140.9, so
  that strip is clear.
- **QA**: `guide_audit sm05b q8` exit 0 (18 beats × 2.00 s, 16 rows over 12 lines, own 0 px², every row
  inside the frame, 3 bands all still painting at the last frame with Δ 1, the rules 1.40 pt under and
  spanning ±0.01 pt, both arrows 6.00 pt off their row and crossing nothing); `guide_check sm05b q8`
  **60/60** (panel = the answer area, idle **0 non-white px of 2 193 794**, aspect 1.3311 vs 1.3307 =
  0.03 %, no typed answer behind it); `hint_probe` trivially OK (the book carries no page overlays for
  q8 — all three bands are in the clip); `baseline_probe` 0.01 px; `check_book sm05b` **0 warnings**;
  `check_book sm05a` clean; the other six clips 60/60 each; `release_probe` `?v=ebooks-v99`;
  pdf name OK.

## Q8's clip, second and third rounds (2026-12-08)

The teacher kept the rules and the arrows and asked for the substitutions to be set up: **20 beats × 2 s +
2 s = 42.00 s / 1260 frames / 709 966 B (693 KB)** (v100 with the two plain words was 705 435 B),
poster 29 781 B, `1600 × 1202`, CACHE `ebooks-v101`. Print untouched again: region
`[66, 536.3, 546, 897.0]`, `pages/p05.jpg`, `layout.json`, `extract.overrides` and `space: 115`
identical, folio still 901.

- **Two new pale-yellow beats** (`#ffe14d` @0.55, clip pixels **rgb(254,238,155)** vs rgb(255,239,157), Δ 2),
  one per substitution:
  - **B7 (12.12 s)**: row 2's polynomial lit from `f(x)` (28.05) to the last `−10` (237.81) — rect
    **27.25, 29.2, 211.36 × 16.8** (the `Let` and the closing full stop stay outside it);
  - **B8 (14.12 s)**: the substitution row's **LHS only**, rect **45.6, 100.5, 246 × 18.7**, stopping
    **15.77 pt short of the `=`** (which is at 307.37);
  - **B12 (22.12 s)** and **B13 (24.12 s)** repeat it for `f(−5)`: the same row-2 rect, and the LHS rect
    **36.95, 185.85, 245.94 × 18.02**, **15.81 pt short of the `=`** at 298.70.
  - All four **leave before the next row lands** — the book's only highlights that go, because the teacher
    asked for it here: fade 15.45→15.75 s and 25.45→25.75 s, i.e. **0.25 s before the row after the
    substitution** (16.0 / 26.0 s), and the clip's own pixels at 16.15 / 26.15 s hold **0 pale-yellow px**
    in each rect. The `f(−5) = 0` pale-blue band moved 18.12 → **20.12 s** with its row's new beat; the
    other three blue bands and their rects are unchanged and all three still paint 0.55 at the last frame.
- **The plain `sub −1` / `sub −5` words came and went the same day.** v100 set each one over `−17x − 10`
  as a word with no box (`spec.texts`, `.plain`, line box 0.8 em = 10 pt) at **175.1, 18.4, 33.79 × 10**
  — it could not stand centred: the arrow leaving row 0 (`(176.30, 13.55) → (262.75, 23.78)`) crosses
  the only paper above that term, so the word sat in the wedge under the shaft, **0.99 pt** under the
  arrow and **2.73 pt** above row 1's ink (its glyphs, out of the clip, 31.5 × 9.0 and 32.1 × 9.0 pt
  inside the line box by L0.7 / T0.2 / R1.88 / B1.1 pt). **The teacher had both removed in v101** — the
  beats stay, only the bands: that is why the clip lost 4 469 B and `reveal.js` lost `spec.texts`,
  `buildTexts()`, `textsInfo()` and `reveal.css` its `.plain` rule. p1/p2's textboxes are `spec.beats[].note`
  and were never touched by it.
- **The audit grew three checks and lost one** (`guide_audit`): a going band must be off **0.2 s before the
  row after the one it may hold through** (and may hold through **at most one** new row, flagged `sub: true`
  so p3b's own one-beat yellow band is not caught); an `lhs` band must stop left of its row's `=` (read out
  of the DOM's `.mrel` atom); and the kept-band check now reads the bands by the stage's own `data-mark`
  index — the front and behind layers hold bands in a different order, which had made the two zero bands
  read as cleared. The plain-word checks (clearance to every row's ink and every arrow shaft, glyphs inside
  their line box by pixels) went with the words in v101; `stage_info --texts` went too.
- **QA**: `guide_audit sm05b q8` **exit 0** (20 beats × 2.00 s, 16 rows over 12 lines, 4 highlight-only
  beats 4/5/7/12, own 0 px², every row inside the frame, 7 bands — 3 kept at 0.55 with Δ 1 and 4 yellow at
  Δ 2, the four yellow rects gone 0.25 s before the next row with 0 px left, the LHS bands 15.77 / 15.81 pt
  Δ 2, the four yellow rects gone 0.25 s before the next row with 0 px left, the LHS bands 15.77 / 15.81 pt
  short of the `=`, the rules 1.40 pt under and spanning ±0.01 pt, both arrows 6.00 pt off and crossing
  nothing); `guide_check sm05b q8` **60/60** (idle **0 non-white px of 2 193 794**, panel = the answer
  area, video 42.00 s, 1600 × 1202, aspect 0.03 %); `hint_probe` OK (no page overlays);
  `baseline_probe --from=0 --count=4` **0.01 px**.
  Stills (v101, no plain words): `reference/guide-stills/sm05b-q8-t13` (B7), `t23` (B12), `t41` (the end);
  reader: `reference/qa/sm05b-q8-reader-t12_9 / t22_9 / t41` (build tag **v101**).

## Graphics

None. `book.json` sets `"widgets": false` and `widgets.js` exports an empty registry, so no
question shows a graphic button.

## Review links

None: the chapter is algebra; no wording maps to a step.

## Agreed part counts (teacher's red-line marks, 2026-11-26)

The teacher drew a cut under every line that is a tap and gave the total per question. **The
counter in the reader is the check**: `check_book` shows `n/n` per answer and `n` must equal the
number below. The ten marked questions:

| question | parts | question | parts |
| --- | --- | --- | --- |
| q5 | 8 | p2b (page 10) | 19 |
| q6 | 8 | q15 | 19 |
| q8 | 12 | q16 | 18 |
| q9 | 14 | q17 | 16 |
| q10 | 14 | q14 | 25 |

Unmarked questions (leave them unless a count is given): p1 9 · p2 7 · q1 6 · q2 5 · q3 6 · q4 8 ·
q7 4 · q11 7 · q12 8 · q13 8 · q18 23 · q19 22 · q20 17.

Where the totals forced rows into one tap, these are the groups (so the next round keeps them):
q5 `{9a + 72, 9a = −72, a = −8}` · q6 `{−8a + 8, 8a = 8, a = 1}` · q8(a) `{m − n + 22 + 17 − 10,
m − n = −29 ⋯(1)}` and `{625m − 125n + 550 + 85 − 10, 5m − n = −5 ⋯(2)}` · q9(a) `{−m + 12 + n − 13,
−m + n = 1 ⋯(1)}` and `{−7 + m + n + m, 2m + n = 7 ⋯(2)}`, q9(b) `{= −2 + 12 + 3 − 13 − 7 + 2 + 3 + 2,
= 0}` · p2b(a) `{84 + 6k + 42, 6k = −126, k = −21}`, p2b(b) `{f(−4) = […], = 0}`, p2b(c) `{= −7, < 0}` ·
q15(a) `{3 − c − 5, c = −2}`, q15(b) `{f(3) = […], = 0}`, q15(c) `{= −7, < 0}` ·
q16(a) `{21 − m + 4, m = 25}`, q16(b) `{f(−1) = […], = 0}`.
The merged pairs are written with `CHAIN([...])` (an `aligned` block, the relation as `\mathrel`, and
a `0.277em` kern where the left side is empty so the relation sits exactly where a plain `= …` line
puts it); the block rows are cut with the third argument of `EQSPLIT` / `EQCOLSPLIT`
(`[1, 2]` = statement, substitution, then the rest as one part).

## Feedback log

| Date | Request | What changed |
| --- | --- | --- |
| 2026-11-25 | First build from the QUE + ANS PDFs | Book created; 23 answer items written (Practice 1, Practice 2, Q1–Q14, Section 2's Practice 2, Q15–Q20); offset −1 measured; MC squares taken from the PDF's own rectangles; `space` opened so every plain-blank answer shows whole; QA `OK no blocking problems` |
| 2026-11-25 | Teacher's verdict on the two open points | Q7 keeps the rewritten wording that follows the paper's own symbols (`2x − 1`, `f(x + 2)`) and D as the answer — the ANS wording is not copied. Practice 1 and Practice 2 keep scrolling inside their printed frames: no page cut, because it would break the frame outline, and no smaller text. Nothing in the book changed; the frame case became a rule in `03-authoring-style.md` §1. |
| 2026-11-25 | Ten review screenshots (`sm05b-review/`) | (1) Zero remainders: the six long divisions (P1b, P2, Q11, Q12, Q13, Q19c) stop at their last subtraction bar — no `0` line. (2) Q10(a)(i): fourth row is `(3 − m)(3 − n) = 3` as the key writes it. (3) Q13: `f(−½) = …` on one line (`\tfrac`), `= 0` under it (moved to the end of that line in the next round). (4) Practice 2(b), Q15(b), Q16(b): `f(a) = [substitution]` at the margin with `= 0` on the next line, its `=` in the same column. (5) Q17(a): `f(x)`, `f(1)` and `= 0` in one equals column. Measured with `tools/qa/eq_probe.mjs` (CSS px): Q13 110.7/110.7; P2b 101.5/101.5; Q15b 83.3/83.3; Q16b 101.5/101.5; Q17a 120/120/120; Q10(a)(i) 412 ×4 (its (b) pair moved into the long line’s column in the next round). Rules added to `03-authoring-style.md` §9.1 and §9.2; cache `ebooks-v55`. |
| 2026-11-25 | Two follow-up screenshots (`11`, `12`) | **Q10(b)** “Consider f(4)”: the `∴ (4−3)[3(4)² + b(4) + 16] = …` line, `4b = −88` and `b = −22` are one array, so all three `=` sit at 368.2. The key's own column was checked at 4×: its `4b` `=` is under the long line's `=`, so the book follows the key. **Q13**: `= 0` back on the same line — `f(−½) = 2(−½)³ + 17(−½)² + 40(−½) + 16 = 0`, one line at 100 %, equals at 110.7 and 500.4. Cache `ebooks-v56`. |
| 2026-11-25 | Reveal-split pattern A/B (`13`, `14`) | **Superseded by the finer rule below (2026-11-26).** 16 blocks whose first row is `f(c) = 0` took two taps — statement, then substitution: p1(a), q2, q3, q4, q5, q6, q8(a) both blocks, q9(a) both (`f(−1)` and `g(−1)`), q10(a)(i), p2b(a), q15(a), q16(a), q17(b)(i), q18(a). Rows kept verbatim behind `EQSPLIT` / `EQCOLSPLIT` / `EQCOLORSPLIT`, which pad every left side to the block's widest with the same `\smash{\hphantom{…}}\mathllap` as `eqParts`. Measured with `tools/qa/row_probe.mjs` (CSS px, before → after, identical in every block): p1 355.7, q2 281.8, q3 357.3, q4 312.4 (or-branch 459.3), q5 366.9, q6 422.3, q8 553.3 / 537.7, q9 443.8 / 413.6, q10 412.0, p2b 554.5, q15 654.4, q16 698.6, q17 696.4, q18 328.6. Tap sequences (`tools/qa/tap_probe.mjs`): q2 `0/3 → 1/3 → 2/3 → 3/3` with tap 2 showing `f(−1) = 0` alone, q3 `0/4 …`, q18 `0/17 → 1/17 → 2/17 …`. The boundary cost one line (8 pt), so the answers tuned to the old height got the room back: q3 10→15, q8 88→97, q9 186→195, p2b none→10 (without it the whole p2b answer fell to the reader's 50 % type). Cache `ebooks-v57`. |
| 2026-11-26 | Four finer-split screenshots (`15`–`18`) | **Supersedes the two-part split above: every chain that starts `f(…) = 0` now reveals one row per tap.** Same 16 blocks, now cut at every row (p1(a) 3 parts; q2, q3, q8(a)×2, q9(a)×2, q10(a)(i), q15(a), q16(a), q17(b)(i) 4 each; q4 6; q5, q6, p2b(a) 5; q18(a) 3), plus the chains the teacher named: p2c, q15(c), q16(c), q17(b)(ii), q18(b) 4 each, q19(c) 2, q20(b)(ii) 3 — 23 blocks. Rows stay verbatim; `EQSPLIT`/`EQCOLSPLIT`/`EQCOLORSPLIT` now default to a cut at every boundary. Equals columns unchanged row for row (`row_probe.mjs`, before → after identical in all 16 questions): p1 355.7; q2 281.8; q3 357.3; q4 312.4 (or-branch 459.3); q5 366.9; q6 422.3; q8 553.3 / 537.7; q9 443.8 / 413.6; q10 412.0; p2b 554.5; q15 654.4; q16 698.6; q17 696.4; q18 328.6; q19 265.9 ×2; q20 355.0 ×3. Each row now sits on its own step line (42.5 px instead of the array's 28.1), so a 4-row block grew 124.9→170 px (+25 pt) and a 6-row block 181.1→255 (+41 pt); `space` grew to q2 12, q3 32, q4 50, q5 55, q6 65, q8 131, q9 229, q10 221, p2b 60, q15 30, q16 26, q18 11, and q2 also needed it to stop a silent side-by-side column cut (QA does not report that — `tools/qa/layout_audit.mjs` found it). p1/p2 keep scrolling inside their frames (185 / 96 pt). **p2b cannot fit its frame at 100 %**: 647 pt of working in a 590 pt frame, so the last two lines sit in the 60 pt room opened below the frame's bottom rule — reported, not shrunk. q18(a)'s `f(1) = 2b + 36` block and q19(a)'s `f(−1) = 2a + 12` / `f(2) = 2` stay whole (given values, not zeros). Cache `ebooks-v58`. |
| 2026-11-26 | Teacher's answers to the two open points | **p2b accepted as it stands**: 100 % type, 60 pt opened below the frame's bottom rule, the last two lines below the rule — 647 pt of working in a 590 pt frame. Recorded as an accepted exception below, because it contradicts §1's "the frame stays whole, the working scrolls" (p2b does not scroll: at its region's usable width the reader shrinks the whole answer to 50 %, and shrinking is forbidden). **The three given-value blocks now split one row per tap**: q18(a) `f(1) = 2b + 36` (3 parts), q19(a) `f(−1) = 2a + 12` (4 parts), q19(a) `f(2) = 2` (5 parts). Rows verbatim; equals columns unchanged row for row (`row_probe.mjs`, before → after identical): q18 328.6 ×6 (both blocks), q19 498.6 ×4 and 427.4 ×5. Space: q18 11→28 (+17), q19 84→129 (+45); QA back to `OK no blocking problems, 2 warning(s)`. Cache `ebooks-v59`. |
| 2026-11-26 | Teacher's per-question totals (ten screenshots, `19`–`28`) | **Every marked question now reports exactly its total**, checked against the reader's own counter: q5 8, q6 8, q8 12, q9 14, q10 14, q14 25, p2b 19, q15 19, q16 18, q17 16. Rows verbatim; equals columns unchanged row for row (`row_probe.mjs`; q5, q6, q8, q9, q10, p2b, q16, q17 identical to the last round, q15 sub-pixel only — six left-margin lines at 0.2–0.4 px from fractional layout, no column moved). The groups are listed in "Agreed part counts" above and written with `CHAIN([...])` (merged chain lines) or the `[1, 2]` cut (statement, substitution, then the rest as one part). Heights fell back because there are fewer steps than the one-row-per-tap state, so `space` was re-tuned to the content: q5 55→40, q6 65→50, q8 131→115, q9 229→212, p2b 60→40, q15 30→20, q16 26→6 (q10 221 unchanged); the page images open that much less. QA `OK no blocking problems, 2 warning(s)` — the two framed practices. Cache `ebooks-v60`. |
| 2026-12-02 | sm05b p1/p2 must stop scrolling (the two QA warnings); p1 to be two columns, (a) and (b); grow the printed frames (option A) with 8–14 pt under the answer; Q1 and its anchor move down with them; trim p2's growth if Q1 lands too near the bottom. **Layout only — no animation this round** | **[Rolled back by the teacher the same day: `pages/p03.jpg`, `layout.json` and `book.json` were restored — none of this shipped. Kept for the record only.]** **Two columns measured first, then rejected on the numbers.** At 12.5 px box (a) is **262 pt** (its widest line, the three-row `EQCOLSPLIT`, 248) and box (b) **222 pt** (the long-division array 208); with the reader's **7 pt** gutter that is **491 pt** against a **480 pt** region and **448 pt** usable (the reader keeps 30 pt for the step buttons + 2). The two boxes alone are 484 > 480 with no gutter, and the type may not shrink, so the brief's fallback was used: **single column**, `solutions.js` untouched. **Frames grown** in `pages/p03.jpg` (2526 → **3418 px**): one cut per bottom rule at the rule's own first row — **578 px** for p1, **314 px** for p2 — the rule and everything below moving down, the gap filled with paper white and the two side rules extended through it with their own pixel columns. p1 rule **352.67 → 545.33**, region [66, 146.9, 546, **538.87**] = 391.97 tall for a **384** line-box answer → **11.97 pt** of paper under it; p2 rule **603.67 → 900.67**, region [66, **593.27**, 546, **901.43**] = 308.16 for **296** → **12.16 pt**. Page **841.92 → 1139.25** (sheet 931.92 → **1229.25**); `layout.json` p2's rows +192.67, Q1's rows +297.33 (anchor 614.1 → **911.43**), folio 791.3 → **1088.63**, `footer` 786 → 1083.33; `extract.overrides` pin p1, p2 and q1. Q1 region [140, **927.33**, 512, **1079.33**] with `space: 90` intact: answer ink ends **1143.90**, folio ink 1179.46–1185.57 → **35.56 pt** clear (85.35 pt to the sheet bottom), so p2's growth needed no trimming. Equals columns: every line's height and top identical, x identical row for row except **0.11 pt** (0.2 screen px, scroll→place rounding) on three p1 rows and two p2 rows (p1 47.08→47.19 and 59.36→59.47; p2 159.87→159.98). QA: `check_book sm05b --shots` **OK, 0 warnings** (was 2), `check_book sm05a` clean; **no CACHE bump — layout only, not released.** |
| 2026-12-02 | Practice 1 becomes the clip; **the printed page must not move** (no frame change, no p2/q1 shift, no `layout.json`/`book.json` geometry). Part (a) retires into the page: `k = −41` printed beside `(a) Find the value of k.`, same baseline, 12.5 px. Part (b): the division on the left, the last two lines in a new column, its ink 12–16 pt right of the division's ink. 2 s beats, single rows, no array split | **Stage** `media/guide-p1.html` on this book's copy of `reveal.js`/`reveal.css` (extended with `arrange`, `spec.hide`, `spec.gaps`, row/hide/gap info), frame 480 × 199.3 pt at **1600 × 664 px**, 12.5 px type at one px per point: **20.00 s / 600 frames / 185 965 B**, poster 20 155 B, **no page or layout change at all**. `P1_STEPS` (both boxes, verbatim) + `{ id: "p1", printed: true, boxes: [] }`, so the reader has no `.qa`/`.abox`/`.ln` behind the panel. **Beats** 0/2/4/6 s = (a) header+∵, `f(1)=0`, the substitution, `k=−41`; **B5 8 s** = part (a) fades over 1 s while the page takes `k = −41`; 10/12/14 s = (b)+f(x), "By long division,", the division whole; 16 s = the two conclusion lines together; 2 s hold. **Geometry**: (a) rows exactly where the reader had them (21.75/46.34/69.94/93.53 pt, `baseline_probe` **0.01 px**); (b) lifted to the top (4.00/21.75/46.33/69.83..196.81 pt, 2.49 pt above the frame's bottom, `baseline_probe --box=2` **0.10 px**); new column ink **228.12** vs division ink right **214.14** = **13.98 pt**, the two rows bottom-aligned to the division's ink (both ink bottoms 190.56 pt) and ending at 402.89 pt. **`k = −41`** at page 170.67,106.67 pt, ink 170.66..218.88 × 106.66..131.66, `k` baseline **121.66** vs the printed line's **121.67**, **6.99 pt** after the question's ink; hidden at rest, in with the 8–9 s shrink, kept to the last frame, back on a seek, page-overlay only. **Engine**: `media.js`/`styles.css` gain `media[].texts` (`.media-text`, KaTeX in the book's 12.5 px, page points, never in the PDF or print). **Clearance**: panel top 6.57 pt under the last question glyph — the teacher's fixed region, below the usual 8 pt floor, so the audit/check carry a recorded **6 pt floor for sm05b p1** (the first ink inside the panel is 10.57 pt under it). QA: `guide_audit sm05b p1` exit 0 (9 beats × 2.00 s, 17 rows over 11 lines in order, own 0, all rows inside the frame, column gap 13.98 pt in 12–16, retired rows 0 at the end), `guide_check sm05b p1` **57/57**, `hint_probe` all, `check_book sm05b` **1 warning** (p2 96 pt), sm05a clean, sm05a's five clips re-run after the engine change (57/57 + audit exit 0 each), `release_probe` 25/25 `?v=ebooks-v90`, pdf OK; CACHE **`ebooks-v90`**. |
| 2026-12-03 | Teacher's second round on Practice 1: two textboxes inside part (a) (`-> x - 1 is a factor of f(x)`, `factor theorem`), `k = -41` moved down and boxed in a black rule, a pale-yellow beat lighting the printed polynomial and that box, a three-line textbox that stays to the end (one line a beat), a green beat on the quotient + the textbox's second line, the two result lines split into two beats, and a green beat on `(x^2 - x - 42)` with `don't forget to factorize completely` above it. **Print unchanged; 16 beats, 34 s** | **Clip only** (region, `pages/p03.jpg`, `layout.json` and `extract.overrides` untouched). The three textboxes are p3b's tight boxes (3.5 pt of paper, 3.2 px black rule, 12.5 px type with the maths in KaTeX at 1 em): B1 144.6 x 21.6 pt at 166.72,20.5, B2 80.1 x 20.7 at 249.36,45.04, and the kept one 264.9 x 54.1 at 185.76,4.25, which grows 21.7 -> 37.9 -> 54.1 pt as its three lines land at 14.12 / 16.12 / 18.12 s and clears **every** later row (0 px² against all rows still on the sheet, the retired (a) rows excluded). `don't forget to factorize completely` 182.4 x 20.7 at 223.56,119.42, its bottom 8 pt over row 9's ink, 9.4 pt right of the division's ink. Bands: quotient 114.37,70.7 -> 208.63,84.1 (the dividend's rule excluded from the band, otherwise it measured 24.75 -> 207.64 across empty paper); textbox line 2 188.25,23.24 -> 448.09,40.24; `(x^2-x-42)` 322.01,147.52 -> 398.96,164.72 — all `#2e9e4f` @0.40, proved from the clip's pixels (rgb 171,214,184 vs 171,216,185, Δ 2). **Page**: two `#ffe14d` @0.55 bands at 10.0-11.7 s (gone 12.0) — the printed polynomial 117.3,91.7 -> 258.05,105.3 (its ink 118.00..257.33 x 92.32..104.66, measured from pages/p03.jpg) and the k box 168.5,107.0 -> 229.7,144.0 — and the boxed `k = -41`: border box 57.66 x 34 pt at 170.0,108.5, 1 pt rule with 3.5/4 pt of paper inside, **6.0 pt** right of the `(a) Find the value of k.` ink (164.00), **3.84 pt** under the polynomial's ink (104.66), **4.40 pt** above the panel. **Engine**: `media[].texts[].box` -> `.media-text.boxed` (1 pt rule, `line-height: 2`, because KaTeX's underline is 2 em tall and hung 2.9 pt out of the box at 1.32). **Tools**: `reveal.js` gains `note.linesAt` (a box that grows a line a beat), `side: "above"`, `alignX`, `dx/dy`, `marks[].find`/`.exclude`/`.front` and `overAllPx`; `guide_audit` prints the kept box's clearance from every later row; `hint_probe` re-sets the clip to 0 before every band (a two-band clip used to read band 2 after band 1's seeks) and checks the box; `guide_check` adds the overlay-text check (58 checks); new `tools/qa/stage_info.mjs`, `media_still.mjs`, `compose_reader.py`, `tools/ink_box.py`. **QA**: audit exit 0 (16 beats x 2.00 s), check 58/58, baseline 0.01/0.10 px, check_book sm05b 1 warning (p2 96 pt), sm05a clean, sm05a's five clips re-run, release_probe 25/25 `?v=ebooks-v91`. CACHE `ebooks-v91`. |
| 2026-12-03 | Second correction round on the clip: (1) the answer's first line still showed before play, on all six clips — must be blank; (2) textbox line 3 coloured `q(x)` green / `f(x)` blue / `(x - 1)` red; (3) the division's divisor red, dividend blue, quotient green **in the beat it appears**, all three kept (no fade); (4) delete the old "textbox line 2 + quotient green" beat; (5) penultimate step: colour `x²` blue / `−x` red / `−42` green term by term on the conclusion line, kept, with the `don't forget to factorize completely` textbox in green and no whole-bracket band; last step unchanged. **15 beats, 32 s, print untouched** | **Idle**: could not be reproduced in headless Chrome (the painted panel was 0 non-white px on every clip), so the cover no longer depends on paint order at all — `media.js` sets `video.style.visibility = "hidden"` until `lift()` (inline, so a stale stylesheet cannot undo it) and `styles.css` repeats it with `.media:not(.media-started) video`; the white curtain stays as the second defence. Idle measured on all six clips: **0 non-white px** in the panel (of 1 192 150 for sm05b p1, 1 735 315 / 875 390 / 961 590 / 1 371 446 / 1 712 244 for sm05a p1/q2/q4/p3a/p3b), with the scrubber and play button still painted (4 775 track px, 1 738 button px on p1). `guide_check` gains two checks (the video is `hidden` at rest, `visible` after play) → **60 checks**. **Colours**: one set everywhere — green `#2e9e4f`, blue `#2f6fd0`, red `#e00000` (the three the book already used for its bands), so a word in the textbox and the band on the working name the same object. **Six bands, all kept to the last frame**: divisor `x - 1` red 23.75, 90.81 → 65.49, 108.72 and dividend blue 72.14, 90.81 → 208.64, 108.72 (hand-placed from the row's atom bands, because the divisor and the dividend share one array row and no `sub` index separates them), quotient green 114.37, 70.7 → 208.63, 84.1 (its own atoms, the dividend's rule excluded), then `x²` blue 328.07 → 343.59, `−x` red 343.59 → 366.90 and `−42` green 366.90 → 392.90 at 26 s, three bands that abut exactly (no seam, no gap). Tints proved from the clip's own frames: red rgb(241,152,150) vs 243,153,153 (Δ 3), blue rgb(170,195,235) vs 172,197,236 (Δ 2), green rgb(171,214,184) vs 171,216,185 (Δ 2). The whole-bracket green band and the old B13 window are gone; the textbox's line 2 keeps its **0 px²** clearance against every later row. The `don't forget ...` textbox is now in green (46,158,79) and lands at B14 (26.12 s), not with the row. **Tools**: `reveal.js` gains `marks[].rect` (hand-placed band, printed as such by the audit); `guide_audit` learns **blue** (its tint classifier only knew green/red/yellow, so a correct blue band read as "other"). **QA**: audit exit 0 (15 beats x 2.00 s, six kept bands at 0.40 on the last frame), check 60/60, hint_probe all, baseline 0.01/0.10 px, check_book sm05b 1 warning (p2 96 pt), sm05a clean, sm05a's five clips 60/60 each with audit exit 0, release_probe 25/25 `?v=ebooks-v92`. CACHE `ebooks-v92`. |
| 2026-12-03 | Third correction round: (1) the long division's three parts must be the INK's colour, not bands — divisor red, dividend blue, quotient green from B12 to the end; (2) same for `x²` / `−x` / `−42` from B14; (3) when `don't forget to factorize completely` appears, highlight with pale yellow ONLY the whole bracket and the textbox; (4) move that textbox under the conclusion line — it sat on the scrubber — clear of the row, of the layout and of the bar (overlap 0 by pixels), and fade it out with its highlights before the last step; 15 beats, 2 s, print untouched | **Ink colours** (`spec.recolors`, new in `reveal.js`): the glyphs themselves are recoloured, frame by frame from the ink's own colour, so the page's type keeps its size, weight and line box — `baseline_probe` still **0.01 / 0.10 px**. From 22.0 s (done 22.3): divisor `x - 1` red `#e00000` (3 glyphs, 24.75..54.56), dividend blue `#2f6fd0` (11 glyphs, 73.14..207.64), quotient green `#2e9e4f` (6 glyphs, 115.37..207.64); from 26.0 s (done 26.3): `x²` blue 328.07..343.59, `−x` red 343.59..366.90, `−42` green 366.90..392.90. A recolour names its row with its rectangle: two rows can share a rectangle (the retired part (a) sits at the division's height) and a rectangle alone coloured the other row's words too — caught by measuring the atoms (the first run painted `k = -41`'s `k` blue). Proved from the clip's own pixels: red rgb(164,12,13)/(170,5,0), blue rgb(48,97,171)/(46,98,177), green rgb(54,135,78)/(58,135,53) — right hue, Δ 23–60 from 4:2:0 chroma muting on 12.5 px strokes (the big bands read Δ 2); the stage's own DOM is exactly the three hexes. **Two pale-yellow highlights** `#ffe14d` @0.55, 26.12–27.66 s only: a band behind the bracket (322.01, 147.52 → 398.96, 164.72) and a band over the textbox in the front layer (224.87, 173.71 → 407.41, 194.51); clip pixels rgb(254,238,155) vs 255,239,157, Δ 2. **Textbox moved** to 224.87, 173.72 (182.4 x 20.7) — 8 pt under the conclusion line's ink, 9.4 pt right of the division, 4.88 pt above the frame's bottom, **31.67 pt clear of the scrubber, intersection 0.00 pt²** (pixels: box paints 290.83, 320.56 → 473.33, 341.39; bar paints 425.00, 276.11 → 530.83, 288.89; `tools/qa/note_scrub_probe.py` on the composited still) — and it now **leaves** at 27.66 s with both highlights. **Tools**: `reveal.js` gains `spec.recolors` + `recolorsInfo`; `guide_audit` samples each recoloured rect from the clip (darkest quarter of the ink) and fails only on a wrong hue or a Δ the encoding cannot explain; `stage_info.mjs --recolors`; `compose_reader.py` restores several UI rects (the play button AND the scrubber, which the paste used to erase); new `note_scrub_probe.py`. **QA**: audit exit 0 (2 bands, both cleared before the last frame; 6 recolours), check 60/60, hint_probe all, baseline 0.01/0.10, check_book sm05b 1 warning (p2 96 pt), sm05a clean, sm05a's five clips 60/60 each, release_probe all passed `?v=ebooks-v93`. CACHE `ebooks-v93`. |
| 2026-12-03 | Fourth correction round on the clip: (1) delete the beat that lit the printed polynomial and the boxed `k = -41` (15 → 14 beats, 32 → 30 s, everything after it moves 2 s earlier); (2) the conclusion line's three objects take ink colours — `f(x)` blue, `(x − 1)` red, `(x² − x − 42)` green **as one object**, not term by term; (3) drop the pale-yellow band over the `don't forget …` textbox, keep the one behind the bracket; print untouched | **Clip** 14 beats × 2 s + 2 s hold = **30.00 s / 900 frames / 418 999 B (409 KB)**, poster 20 155 B. `book.json` loses both `media[].hints` (0 bands on the printed page); the boxed `k = -41` keeps its own absolute time (`from` 8.0) — only the stage's clock moved. Beats 0…26 s, then the hold; the division's colours from **20.0 s** (done 20.3), the conclusion's from **24.0 s** (done 24.3, i.e. the beat the note lands — same structure as v93's B14, not with the row at 22.0 s). **Recolours** — division: divisor `x − 1` red `#e00000` 3 glyphs 24.75..54.56 × 92.12..108.12, dividend blue `#2f6fd0` 11 glyphs 73.14..207.64 × 91.41..108.12, quotient green `#2e9e4f` 6 glyphs 115.37..207.64 × 68.8..85.51; conclusion: `f(x)` blue **1 span** 240.40..269.34 × 148.12..164.12, `(x − 1)` red 283.08..323.01, the whole bracket green 323.01..397.96 (parens included, one `\htmlClass{mk-bracket}`; the three term spans `mk-x2`/`mk-mx`/`mk-m42` are gone). **One band** left: `#ffe14d` @0.55 behind the bracket, 322.01, 147.52 → 398.96, 164.72 (76.95 × 17.2 pt), 24.12–25.66 s — its rect did not move because the wrapper's bounds are the same; the textbox is no longer lit anywhere. Pixel proof: red rgb(164,13,14)/(162,4,7) Δ 60/62, blue rgb(48,97,172)/(45,97,179) Δ 36/29, green rgb(53,135,80)/(54,136,57) Δ 23/22 (4:2:0 on 12.5 px strokes), band rgb(254,238,155) vs 255,239,157 Δ 2. Everything else measured unchanged: boxes at 166.72,20.5 / 249.36,45.04 / 185.76,4.25; column gap **13.98 pt** (12–16); note 224.87,173.72 (182.4 × 20.7), **0.00 pt²** against the scrubber, 31.67 pt clear; own overlap 0 px². **Tool**: `hint_probe`'s box-band check now *reports* whether a box is lit and fails only a band that crosses it partially. **QA**: audit exit 0 (14 beats × 2.00 s, 1 band, none kept, 6 recolours sampled from the clip), check **60/60** (idle 0 non-white px of 1 192 150; play button 1738 px, scrubber 4775 + 768 px), hint_probe all, baseline **0.01 / 0.10 px**, `check_book sm05b` 1 warning (p2 96 pt), `check_book sm05a` clean, sm05a's five clips 60/60 each with idle 0 each, `release_probe` all passed `?v=ebooks-v94`, pdf name OK. CACHE **`ebooks-v94`**. |

| 2026-12-03 | Fifth round: (1) Practice 1's conclusion line must arrive already coloured (the three ink colours move from 24.0 to 22.0 s); (2) Practice 2 becomes a clip too — trial substitutions with notes saying why those numbers are tried, the panel shrinks to the page's `x + 1 is a factor of f(x)`, a three-line general-form textbox, the division in ink colours, a new column with the key's three conclusion lines, and `factorize completely` before the last line. Print untouched | **p1**: 14 beats unchanged, 30.00 s / 900 frames / 413 712 B; the conclusion's three recolours now start at **22.0 s** (done 22.3) with the row, so B13 is the note + band only; `baseline_probe` 0.01 / 0.10 px unchanged. **p2** (new, region [66, 400.6, 546, 604.1], 480 × 203.5): 14 beats × 2 s + 2 s = **30.00 s / 900 frames / 451 289 B**, poster 21 570 B; `P2_STEPS` keeps the ∵ block whole (two `sub` reveals) and sets the conclusion on three lines, `\phantom{\therefore\;}` hanging the `=` on the first line's `5`; `{ id: "p2", printed: true, boxes: [] }` so the typed 299.5 pt answer is gone and the frame no longer scrolls. Page overlay `∴ x + 1 is a factor of f(x).` at 226, 372 from 8.0 s (ink 226..371.93 × 371..390; 8.7 pt right of the printed line, 10.6 pt above the panel). Notes: `the constant term is −30 → try its factors` 211.8 × 20.7 at 211.69, 3.2; `try x = 1` 49.8 at 360.5, 27.29; `try x = −1` 57 at 360.5, 43.39. Textbox 264.9 × 54.1 at 185.76, 4.25 (grows 10.12/12.12/14.12 s, 0 px² against every later row). Division ink 70.58..190.56, 7 rows; column at 223.37, gap **13.98 pt**; three conclusion lines 149.37 / 165.15 / 170.08 pt wide, pitch 24.58. `factorize completely` 109.5 × 20.7 at 223.37, 145.61 — 8.0 pt under the last line, 24.12–25.66 s (gone before the last line, like p1). Scrubber moved to (352, 176) because the finished panel has no other clear 120 × 14 strip. **Tools**: `reveal.js` unchanged; `guide_audit` reads a sub-row line's brightest row when judging a retired row (the container stays at opacity 1), and knows p2's 6 pt pinned-region floor (`guide_check` too); the p2 baseline fixture was read with the typed answer temporarily restored (then put back). **QA**: p1 audit exit 0 (6 recolours, three from 22.0 s), check 60/60; p2 audit exit 0 (3 recolours rgb 173,14,16 / 50,98,175 / 52,138,80; 0 px² own), check 60/60 idle 0 of 1 219 734, hint all, baseline 0.01 px; `check_book sm05b` **0 warnings**, sm05a clean; sm05a's five clips 60/60 each; `release_probe` `?v=ebooks-v95`; pdf OK. CACHE **`ebooks-v95`**. |

| 2026-12-03 | Sixth round on Practice 2: (1) its panel covered a stretch of the printed frame's bottom rule — stop the region above the rule; (2) the trial's instruction reworded (`Plug in simple integers like 1 and −1 until you get f(x) = 0`), `x` italic in `try x = …`, add `factor theorem`, and drop the `∴ x + 1 is a factor of f(x).` the panel kept after the shrink; (3) a new beat before the general-form textbox: pale-blue band on the printed polynomial + blue `f(x)` after it, both kept to the end; (4) the conclusion's two lines coloured as they land; (5) `factorize completely` under the second line with a pale-yellow band on `(5x² + 5x − 30)`, gone before the last line | **Region** [66, 400.6, 546, **602.8**] = 480 × **202.2** pt (was 604.1 / 203.5); the rule is one pixel row at **603.65 pt**, and the reader's pixels now show it whole: **1729 dark px in one run** from 65.83 to 546, **no gap** (before: **0**). 602.8, not the 603.2 asked for, because 202.2 pt × 3.3333 = **674 px** is the even height H.264 needs (675 px is odd and libx264 refuses it — the first render died); 0.64 pt of paper still stands above the rule. **Clip** 15 beats × 2 s + 2 s = **32.00 s / 960 frames / 490 816 B**, poster 21 570 B, 1600 × 674. Page overlays, both kept: band `#8fc4f0` @0.55 at 92, 379.6 → 218.4, 395.5 (reader rgb 194,223,247 exactly; paper beside it 255,255,255); `f(x)` blue `#2f6fd0` at 222, 379.5 (ink 222..247.33 × 379.5..395.51). It had to go **beside** the band, not under it: the paper between the printed ink (394.6) and the panel (400.6) is 6.0 pt for a 14 pt word, and the page overlay paints under the panel (the first try at 72,402 never painted — the panel is a later layer). Notes: instruction 190.8 × 36.6 at 7, 93.12 (two lines; one line is 304 pt against 266 pt of room); `try x = 1` 50.7 × 21.6 at 360.5, 26.84; `try x = −1` 57.9 × 21.6 at 360.5, 42.94; `factor theorem` 80.1 × 20.7 at 159.39, 65.98 (beside `∴ x + 1 is a factor`, where there is room). Old page overlay `∴ x + 1 is a factor of f(x).` deleted. Recolours: row 1 blue 246.9..372.75 (from 22.0), row 2 `(x + 1)` red 260.64..300.58 and `(5x² + 5x − 30)` blue 300.58..388.53 (from 24.0). Band on the bracket 299.57, 94.55 → 389.52, 111.75, behind the ink; `factorize completely` 109.5 × 20.7 at 223.37, 120.75; both 26.12–27.66 s. Scrubber (352, 176). **Tools**: `hint_probe` reads a band without `fade` as kept to the last frame (it used to demand it be gone). **QA**: audit exit 0 (15 beats, 1 band none kept, 6 recolours), check 60/60 idle 0, hint all, baseline 0.01 px, `check_book sm05b` 0 warnings, sm05a clean, sm05a's five clips 60/60 each, `release_probe` `?v=ebooks-v96`, pdf OK. CACHE **`ebooks-v96`**. |

| 2026-12-03 | Seventh round on Practice 2: (1) the trial's instruction belongs **right of `Let f(x) = …`** (the teacher's arrow), not under the trial; (2) `(5x² + 5x − 30)` turns **green**, not blue — the quotient's colour; (3) `try x = −1` gets a second line `→ f(−1) = 0` | **Clip only**; print, region [66, 400.6, 546, 602.8] and layout untouched. **Instruction** 190.8 × 36.6 at **211.69, 0.6** — 12 pt past row 0's ink (199.69), ending 402.49, **75.51 pt inside the frame**; it does not fit the paper between row 0 and `f(1)` (36.6 pt tall vs **31.55** pt of paper above that row's ink), so it hangs at the frame's own 2 px margin and its lower **5.05 pt** lie over the band `f(1)` later takes — no frame has both (note gone 1.66 s, `f(1)` lands 2.0 s) and the audit's `over` counts only the rows on screen, so it still reads **over nothing**. **`try x = −1`** now 78.6 × 37.8 at 360.5, **34.14** (`dy` 8.1 keeps its centre on the `f(−1)` row's ink at 53.04); `→ f(−1) = 0` is KaTeX with an upright arrow. **Colours**: `(5x² + 5x − 30)` `#2e9e4f` green from 24.0 s, clip pixels rgb(48,140,77) vs rgb(46,158,79) Δ 18; `(x + 1)` red 755 px rgb(173,6,7) Δ 51; the polynomial above stays blue Δ 34; the division's three parts unchanged. Clip **32.00 s / 960 frames / 496 490 B (485 KB)**, poster 21 570 B, 1600 × 674. `guide_audit` exit 0 (own 0, 1 band, 6 recolours), `guide_check` 60/60, `hint_probe` 19 ok, `baseline_probe` 0.01 px, the frame's bottom rule still **1729 px in one run**, `check_book sm05b` 0 warnings, sm05a clean, the other six clips 60/60, `release_probe` `?v=ebooks-v97`. Cache **`ebooks-v97`**. |

| 2026-12-08 | Eighth round: Practice 1's three-line textbox landed one line late — its **third** line shared the beat with `By long division,`. `linesAt` must be beat **indices**, so `[7, 8, 9]` → **[6, 7, 8]**; p2 checked for the same fault | **One line changed** in `media/guide-p1.html`; print, region, `book.json`, `layout.json` untouched. `linesAt` is read as `part.plan[beat].start`, and `reveal.js` only fades lines `k ≥ 1` at `grow[k]`, so `[7,8,9]` put line 2 at 16.12 s and line 3 at **18.12 s = B10**, the beat that also brings `By long division,`. Now `[6,7,8]`: line 1 with the box at 12.12 s, line 2 14.12 s (B8), line 3 16.12 s (B9), `By long division,` alone at 18.0 s (B10) — `guide_audit` prints **lines at 12.12 s, 14.12 s, 16.12 s**, box **21.7 → 37.9 → 54.1 pt**. 14 beats, **30.00 s / 900 frames / 418 751 B (409 KB)**, poster 20 155 B; `keep` still holds to the last frame, **over nothing 0 px²**, line 3 still green/blue/red (`q(x)` rgb 46,158,79 / `f(x)` 47,111,208 / `(x−1)` 224,0,0). Stills: t 12.9 (line 1), 16.9 (three lines, **no** title), 18.9 (title). **p2 has no such fault**: its textbox sits at beat index 6 with `linesAt: [6, 7, 8]`, so its lines are at 12.12 / 14.12 / 16.12 and `By long division,` keeps 18.0 to itself — reported, not changed. QA: `guide_audit` p1/p2 exit 0, `guide_check` p1 60/60 and the other six clips 60/60 each, `baseline_probe` 0.01 / 0.02 px, `check_book` both books clean, `release_probe` `?v=ebooks-v98`, pdf name OK. Cache **`ebooks-v98`**. |

| 2026-12-08 | Q8 becomes a clip: the first four lines as the reader sets them, then a rule under the two statements (B4), two arrows into a general-form textbox with its first line lit pale blue (B5), `f(−1) = 0` and `f(−5) = 0` each lit on their words, and every later row one beat at a time. **No print change**: the teacher's own `space: 115` is the extra paper the panel uses | Q8's answer is **349.5 pt of 12 rows** in a **245.7 pt** region — 103.8 pt more than the region holds, and the page has always shown it by opening 115 pt at 782. So the panel is the **answer area [66, 536.3, 546, 897.0] = 480 × 360.7**, approved by the teacher: `pages/p05.jpg`, `layout.json`, `extract.overrides` and `space` untouched, the sheet still grows at 782, the printed folio still at **901** (4.0 pt under the panel). Video **1600 × 1202** in a 360.7 pt box (0.03 %). **18 beats × 2 s + 2 s = 38.00 s / 1140 frames / 551 858 B**, poster 29 781 B, `baseline_probe` 0.01 px. New devices in `reveal.js` (**this clip only**, teacher-approved): `spec.underlines` (1 pt `#111111`, 1.40 pt under rows 1 and 3, spanning 7..170.29 / 7..189.73) and `spec.arrows` (2 leaders, 87.05 / 67.80 pt, 6 pt heads, 6.00 pt off the source ink, crossing nothing) — `leaders()` stays empty. Textbox 147.9 × 37.8 at 266.75, 19.24 (right of rows 2–3; rows 2–4 leave only 120.89 pt on the right and the box needs 147.9). Three `#8fc4f0` @0.55 bands, **all kept to the last frame**, pixels rgb(192,222,246) Δ 1: the textbox's first line 269.44, 22.03, 142.35 × 17; `f(−1) = 0` 255.60, 78.13, 72.60 × 17.39; `f(−5) = 0` 246.90, 163.50, 72.60 × 17.39 — hand rects on the WORDS, because a band on the whole row was 341.7 pt of blue over 224 pt of empty paper. `marks` gained `keep: true` so a band's fade never starts. `guide_check` learned the panel = `region ∪ space` pairing (plus the q8 6 pt floor in both tools), `guide_audit` learned the pale-blue hex in its colour classifier and now checks the rules and the arrows. QA: `guide_audit q8` exit 0, `guide_check q8` 60/60 (idle 0 px of 2 193 794), `hint_probe` trivially OK (no page overlays), `check_book` both books clean, other six clips 60/60, `release_probe` `?v=ebooks-v99`. Cache **`ebooks-v99`**. |
| 2026-12-08 | Q8's second round: one pale-yellow beat before each substitution, `f(−1)` and `f(−5)` — row 2's polynomial lit from `f(x)` to `−10` with the plain word `sub −1` / `sub −5` over `−17x − 10`, then that substitution row's **LHS only** lit, all of it gone before the next row. Underlines, arrows, the textbox and the three blue bands unchanged; 18 → **20 beats, 42 s**; print untouched | **Clip only** (region `[66, 536.3, 546, 897.0]`, `pages/p05.jpg`, `layout.json`, `extract.overrides` and `space: 115` all untouched). 20 beats × 2 s + 2 s = **42.00 s / 1260 frames / 705 435 B (689 KB)**, poster 29 781 B. Four `#ffe14d` @0.55 bands, clip pixels rgb(254,238,155) vs rgb(255,239,157) Δ 2: row 2 `27.25, 29.2, 211.36 × 16.8` at 12.12 s and again at 22.12 s; the LHS of row 4 `45.6, 100.5, 246 × 18.7` at 14.12 s and of row 7 `36.95, 185.85, 245.94 × 18.02` at 24.12 s — **15.77 / 15.81 pt short of the `=`** (307.37 / 298.70) — and all four fade 15.45→15.75 s / 25.45→25.75 s, i.e. 0.25 s before the next row (16.0 / 26.0), with **0 pale-yellow px** left in their rects at 16.15 / 26.15 s: the book's only highlights that go, because the teacher asked for it here. `sub −1` / `sub −5` are **plain words, no box** (new `spec.texts` in `reveal.js`, `.plain` in `reveal.css`, line box 0.8 em = 10 pt) at **175.1, 18.4, 33.79 × 10**: the arrow from row 0 `(176.30, 13.55) → (262.75, 23.78)` crosses the only paper above `−17x − 10`, so the word stands in the wedge **under** the shaft — **0.99 pt** under the arrow, **2.73 pt** above row 1's own ink, the rule under row 1 ending 5 pt to its left. Its glyphs, measured out of the clip, are 31.5 × 9.0 pt (643 px) and 32.1 × 9.0 pt (682 px), inside the line box by L0.7 / T0.2 / R1.88 / B1.1 pt, so those clearances are a lower bound. The `f(−5) = 0` band moved 18.12 → **20.12 s** with its row. **Tools**: `guide_audit` gained the going-band window (off 0.2 s before the row after the one it may hold through, at most one such row), the `lhs` band against its row's `=` atom, and the plain-word checks (clear of every row's ink and every arrow shaft; glyphs must stay inside their line box, by pixels); its kept-band check now reads the bands by the stage's own `data-mark` index — the front and behind layers differ in DOM order, which had reported the two zero bands as cleared. `reveal.js`: `spec.texts` + `textsInfo()`; `stage_info --texts`; `tools/qa/atom_probe.mjs` (new) dumps one row's leaf atoms, which is how the band edges were set. QA: `guide_audit` q8 exit 0 (20 beats, 4 highlight-only beats 4/5/7/12, 7 bands, own 0), `guide_check` 60/60 (idle 0 non-white px), `hint_probe` OK, `baseline_probe` 0.01 px, `check_book` both books, the other seven clips 60/60 each, `release_probe` `?v=ebooks-v100`, pdf name OK. Cache **`ebooks-v100`**. |
| 2026-12-08 | Third round on Q8, one deletion: **remove the two plain words `sub −1` and `sub −5`**; the two beats (B7, B12) stay with **only** row 2's pale-yellow band. LHS bands, fade times, the three blue bands, the rules, both arrows and the textbox unchanged; 20 beats, 42 s, print untouched. If only those two labels used `spec.texts`, drop that path too — without touching p1/p2's textbox mechanism | **Clip only**; region `[66, 536.3, 546, 897.0]`, `pages/p05.jpg`, `layout.json`, `extract.overrides` and `space` untouched. **42.00 s / 1260 frames / 709 966 B (693 KB)** (v100 with the labels was 705 435 B), poster 29 781 B, 20 beats, 4 highlight-only beats 4/5/7/12. The four `#ffe14d` @0.55 rects are **unchanged to the point**: row 2 `27.25, 29.2, 211.36 × 16.8` at 12.12 / 22.12 s, LHS `45.6, 100.5, 246 × 18.7` at 14.12 s and `36.95, 185.85, 245.94 × 18.02` at 24.12 s, all fading 15.45→15.75 / 25.45→25.75 s with 0 pale-yellow px left at 16.15 / 26.15 s, LHS still **15.77 / 15.81 pt short of the `=`**; the three blue bands still 0.55 at the last frame; rules 1.40 pt under, both arrows 6.00 pt off, textbox 147.9 × 37.8 at 266.75, 19.24 — all as v100. **`spec.texts` removed from `reveal.js`** (`buildTexts()`, the render loop, `textsInfo()`), `.plain` from `reveal.css`, `stage_info --texts`, and `guide_audit`'s plain-word block with its `textsInfo` read; the going-band (`sub: true`) and `lhs` checks stay, because those bands still fade early. No leftover warning anywhere: `guide_audit` prints 7 bands, no label lines. QA: `guide_audit` q8 **exit 0**, `guide_check` q8 **60/60** (idle 0 non-white px of 2 193 794, video 42.00 s), `hint_probe` OK, `baseline_probe` 0.01 px, `check_book` both books, the other seven clips 60/60 each, `release_probe` `?v=ebooks-v101`, pdf name OK. Cache **`ebooks-v101`**. Stills `t13`, `t23`, `t41`; reader `t12_9`, `t22_9`, `t41`. |
| 2026-12-08 | Section 2 Practice 2 (`p2b`, page 10): extend the printed box bottom so it no longer overlaps the solution, then turn `p2b` into a teaching animation following previous clips and skills | **Hand-baked `pages/p10.jpg`** (`1786 × 2526` → **`1786 × 2742` px**, `+216 px` = `+72.00 pt`; page `841.92` → **`913.92 pt`**; bottom rule `782.00` → **`854.00 pt`**; folio `10` shifted `791.3..801.3` → **`863.3..873.3 pt`** — do NOT re-run `extract_pages.py` on p10). Region `[66, 192, 546, 782]` + `space: 40` → **`[66, 206.5, 546, 853.3]`** (`480 × 646.8 pt`, `space` removed): panel top `8.40 pt` under `Explain your answer.` (9.50 pt under ink 197.00, passing the strict 8 pt floor), bottom `0.70 pt` above the printed bottom rule (`854.00 pt`). **Clip `books/sm05b/media/guide-p2b.mp4`**: **1600 × 2156 px** (0.00 % aspect skew), **26 beats × 2 s + 2 s = 54.00 s / 1620 frames / 1167 KB**, poster 51 KB; `P2B_STEPS` exported verbatim from `solutions.js` (`{ id: "p2b", printed: true, boxes: [] }`). 11 tight boxes (`own 0 px²`, `over nothing`, 3.5 pt padding), 2 kept pale-blue bands (`f(5) = 0`, `2x² − x + 1 = 0`, Δ 1), 2 going pale-yellow substitution bands (`sub: true`, Δ 2, LHS stopping 15.81 pt short of `=`, 0 pale-yellow px left at 10.15 s), 2 ink recolours (`(x−5)(x+4)` red Δ 47, `(2x²−x+1)` green Δ 17); scrubber `120 × 14` at `(352, 618)`. `guide_check.mjs` viewport height updated to fit tall single-question panels unclipped (`Math.max(820, ceil(panelH * 1.85 + 220))`). QA: `guide_audit sm05b p2b` **exit 0**, `guide_check sm05b p2b` **60/60** (idle 0 non-white px of 3 969 514), `baseline_probe --from=1 --count=5` **0.01 px**, `check_book` both books clean, `release_probe` `?v=ebooks-v102`, `pdf_name_probe` OK. Cache **`ebooks-v102`** (local only; not deployed). |
| 2026-12-08 | Second round on Section 2 Practice 2 (`p2b`): (1) opening printed-question highlights (light red `divided by x² − x + 1`, light green `quotient` & `2x² − x − 41`, light pink `remainder` & `kx + k + 42`), (2) division-algorithm textbox with matching word highlights, (3) row 1 `(x²−x+1)`, `(2x²−x−41)`, `kx+k+42` highlighted simultaneously with text, all fading before B4 `∵ f(x) is divisible by x − 5.`, (4) `f(5)` only (no `= 0`) highlighted light yellow together with row 1 on the beat after `f(5) = 0`, fading before `84 + 6k + 42 = 0`, (5) before part (b), highlight `k = −21` & row 1 together, fading after first step of part (b), (6) part (c) highlight `2x⁴ − 3x³ − 38x² + 19x − 20 = 0` with 3-line textbox (`known factors: x − 5, x + 4` / `→ f(x) = (x − 5)(x + 4)q(x)` / `q(x) [green] = f(x) ÷ (x² − x − 20) [red]`), fading before `x = 5 or −4 …` | **Clip + page hints** (`p10.jpg`, `layout.json`, `solutions.js` untouched). **29 beats × 2 s + 2 s = 60.00 s / 1800 frames / 1333 KB**, poster 40 KB, `1600 × 2156`. Added `note.hold` (multi-beat note window, checking overlap against all rows visible during hold) to `reveal.js` & `guide_audit.mjs`, pink `#ec4899` branch to `guide_audit.mjs` tint classifier, and opening page-hint beat awareness to `guide_check.mjs`. **5 page hints** in `book.json` `media[3].hints` (`from: 0.0`, `fade: [5.4, 5.75]`): `divided by x² − x + 1` `[335.3, 94.3, 446.7, 108.5]` `#e00000` @0.40 (comma excluded), `quotient` `[472.7, 94.3, 516.0, 108.5]` & `2x² − x − 41` `[118.3, 112.3, 186.7, 125.0]` `#2e9e4f` @0.40, `remainder` `[43.3, 112.3, 95.3, 125.0]` & `kx + k + 42` `[216.3, 112.3, 279.3, 125.0]` `#ec4899` @0.42. **13 clip bands** (all Δ 1–3; all 6 yellow `sub: true` bands 0 px left after fade-out), 2 ink recolours (Δ 17–47), 11 tight boxes (`own 0 px²`, `over nothing`, B21 3-line box `163.5 × 54.0 pt` at `295.18, 363.25`). QA: `guide_audit` exit 0, `hint_probe` all 5 bands OK (exit 0), `guide_check` 60/60, `baseline_probe` 0.01 px, `check_book` both books clean, `release_probe` `?v=ebooks-v103`, `pdf_name_probe` OK. Cache **`ebooks-v103`** (local only; not deployed). |
| 2026-12-09 | Third round on Section 2 Practice 2 (`p2b`, part (c) big textbox B21): highlight both `f(x)` inside the box with light yellow (matching row 14), change line 3 to `q(x) = f(x) ÷ [(x − 5)(x + 4)]` (`q(x)` green, `f(x)` yellow highlight, `[(x − 5)(x + 4)]` red), and add line 4 `use long division to find q(x)` | **Clip only** (`p10.jpg`, `layout.json`, `book.json`, `solutions.js` untouched). **60.00 s / 1800 frames / 1370 KB**, poster 40 KB, `1600 × 2156`. B21 textbox grew 3 → 4 lines (`164.4 × 70.2 pt` at `295.18, 355.15`, `shiftX: 0`, `own 0 px²`, `over nothing`); two new `#ffe14d` @0.55 `front: true` `sub: true` bands on `#box-20 .hl-fx2` and `#box-20 .hl-fx3` (each `25.95 × 14.6 pt`, `40.12–43.66 s`, 0 pale-yellow px left at `44.06 s`). Total **15 clip bands** (all Δ 1–3, all 8 yellow `sub: true` bands 0 px left after fade-out), 2 ink recolours (Δ 17–47), 11 tight boxes (`own 0 px²`, `over nothing`). QA: `guide_audit` exit 0, `hint_probe` exit 0, `guide_check` 60/60, `baseline_probe` 0.01 px, `check_book` both books clean, `release_probe` `?v=ebooks-v104`, `pdf_name_probe` OK. Cache **`ebooks-v104`** (local only; not deployed). |
| 2026-12-09 | Fourth round on Section 2 Practice 2 (`p2b`, part (c) big textbox B21): all `q(x)` green text (no highlight), all `x − 5` and `x + 4` red text (no highlight), add title `factorize f(x)` right above the textbox with `f(x)` highlighted light yellow | **Clip only** (`p10.jpg`, `layout.json`, `book.json`, `solutions.js` untouched). **60.00 s / 1800 frames / 1398 KB**, poster 40 KB, `1600 × 2156`. Added `note.title` (`.nbox-title`, 3 pt above box border, same 12.5 pt book serif + 1 em KaTeX, fades with box) to `reveal.js` & `reveal.css`. Title `factorize f(x)` at `295.18, 335.94..366.37, 352.14` (18.5 pt right of row 12, 3.0 pt above `#box-20`, `0 px²` overlap); `#box-20 .hl-fx0` light yellow (`25.95 × 14.6 pt`, `40.12–43.66 s`, 0 px left at `44.06 s`). Total **16 clip bands** (all Δ 1–3, all 9 yellow `sub: true` bands 0 px left after fade-out), 2 ink recolours (Δ 17–47), 11 tight boxes (`own 0 px²`, `over nothing`). QA: `guide_audit` exit 0, `hint_probe` exit 0, `guide_check` 60/60, `baseline_probe` 0.01 px, `check_book` both books clean, `release_probe` `?v=ebooks-v105`, `pdf_name_probe` OK. Cache **`ebooks-v105`** (local only; not deployed). |
| 2026-12-09 | Q20 (page 16) becomes a teaching animation (autonomous design + concise degree-reasoning box in part (b)(i) explaining why quotient `k` is a constant since `g(x)` and divisor are both quadratic) | **Clip + 10 printed-question hints** (`pages/p16.jpg`, `layout.json`, `extract.overrides` untouched; panel is the question's existing region `[66, 221.1, 546, 782] = 480 × 560.9 pt`, `qInk = 214.33`, 6 pt floor registered in `guide_audit.mjs` & `guide_check.mjs`). **24 beats × 2 s + 2 s = 50.00 s / 1500 frames / 1319 KB**, poster 34 KB, `1600 × 1870` (0.02 % aspect fit); `Q20_STEPS` exported verbatim from `solutions.js` (`{ id: "q20", printed: true, boxes: [] }`); scrubber `120 × 14` at `(352, 535)`. **10 page hints** across 3 windows: B1–B3 (`0–5.75 s`) opening division-algorithm highlights (`divided by 3x² + ax − 6` red, `quotient` & `2x + 9` green, `remainder` & `bx + c` pink), B6 (`10.0–11.75 s`) `f(x) = 6x³ + 41x² + 52x − 53` yellow, B11–B13 (`20.0–25.75 s`) part (b) `g(x)` & `quadratic polynomial` pale blue, `divided by 3x² + ax − 6` red, `remainder is bx + c` pink. **18 clip bands** (all Δ 1–3; 2 kept pale-blue bands `(3x − 2)` & `2/3` at 0.55; 7 temporary yellow `sub: true` bands all `0 pale-yellow px` after fade-out), **4 ink recolours** (common factor `(3x² + ax − 6)` red Δ 42–52, quotient `(2x + 9 − k)` green Δ 16), **11 tight boxes** (`own 0 px²`, `over nothing`, 3.5 pt pad), including B12–B13 4-line degree-reasoning box (`230.4 × 68.7 pt` below row 8: `g(x) & divisor are both quadratic (deg = 2)` / `deg(g(x)) = deg(divisor) + deg(quotient)` / `⇒ deg(quotient) = 2 − 2 = 0` / `∴ quotient is a constant k`). QA: `guide_audit` exit 0, `hint_probe` all 10 bands OK (exit 0), `baseline_probe --from=1 --count=6` `0.01 px`, `guide_check` 60/60, `check_book` both books clean, `release_probe` `?v=ebooks-v106`, `pdf_name_probe` OK. Cache **`ebooks-v106`** (local only; not deployed). |
| 2026-12-10 | Second round on Q20 (page 16): (1) after `group like terms` highlight printed `f(x) = ... − 53` & row 3 in yellow before line 4, show & highlight line 4 in yellow simultaneously, then fade yellow before next line; (2) highlight `41x²` & `(2a+27)x²` in light blue (fading before (b)(i)) and remove `only x² involves...` textbox; (3) printed question highlights fade in smoothly instead of snapping (new standing rule in `engine/viewer/media.js` & `ebook-animation-overlays` skill); (4) highlight `g(x)` light blue on row 8; (5) in `f(x) − g(x)` remove `bx + c` highlights & textbox, highlight row 1 `f(x) = ...` & row 9 `f(x)` yellow and row 9 `g(x)` light blue; (6) on row 10 highlight term 1 yellow & term 2 light blue, remove text colours & `common factor...` textbox; (7) on row 11 remove text colours & `take out common factor` textbox | **Clip + `engine/viewer/media.js` fade-in + `book.json` hints** (`pages/p16.jpg`, `layout.json`, `solutions.js` untouched). Added cubic ease-out `fadeIn` (default `0.35 s`, `0.30 s` when synced with clip marks) to `engine/viewer/media.js` `paintHints()`. **25 beats × 2 s + 2 s = 52.00 s / 1560 frames / 1391 KB**, poster 34 KB, `1600 × 1870`. **24 clip bands** (all Δ 1–3; 8 yellow `sub: true` bands all `0 pale-yellow px` after fade-out; 2 kept pale-blue bands `(3x − 2)` & `2/3` at 0.55), **0 ink recolours**, **7 tight boxes** (`own 0 px²`, `over nothing`, 3.5 pt pad). QA: `guide_audit` exit 0, `hint_probe q20` & `p2b` exit 0, `baseline_probe` `0.01 px`, `guide_check` 60/60, `check_book` both books clean, `release_probe` `?v=ebooks-v107`, `pdf_name_probe` OK. Cache **`ebooks-v107`** (local only; not deployed). |
| 2026-12-10 | Third round on Q20 (page 16): (1) in `f(x) − g(x)` also highlight `g(x) = k(3x² + ax − 6) + bx + c` (row 8) with light blue; (2) new standing rule — all textbox steps run **3.0 s** instead of 2.0 s (`noteBeat: 3.0`, applied to Q20 and all future animations) | **Clip + `reveal.js`/`guide_audit.mjs` `noteBeat` + `book.json` hint windows** (`pages/p16.jpg`, `layout.json`, `solutions.js` untouched). Added backward-compatible `spec.noteBeat` to `books/sm05b/media/reveal.js` & `tools/qa/guide_audit.mjs` and recorded the 3 s textbox-step rule in `ebook-animation-overlays/SKILL.md`. **25 beats (18 × 2 s + 7 textbox × 3 s) + 2 s = 59.00 s / 1770 frames / 1456 KB**, poster 34 KB, `1600 × 1870`. Added `row8 g(x) eq light blue` (`[27.3, 219.6, 209.7, 236.7]`, `#8fc4f0` @0.55, `32.12–35.66 s`) → **25 clip bands** (all Δ 1–3; 8 yellow `sub: true` bands all `0 pale-yellow px` after fade-out), **7 tight boxes** (`own 0 px²`, `over nothing`). QA: `guide_audit q20` & `p2b` exit 0, `hint_probe q20` exit 0, `baseline_probe` `0.01 px`, `guide_check q20` 60/60, `check_book` both books clean, `release_probe` `?v=ebooks-v108`, `pdf_name_probe` OK. Cache **`ebooks-v108`** (local only; not deployed). |
| 2026-12-10 | Fourth round on Q20 (page 16): new standing rule — extend all steps involving highlighting to **3.0 s** as well (plain steps 2.0 s; textbox or highlight steps 3.0 s, applied to Q20 and all future animations) | **Clip + `reveal.js` (`b.hl`)/`guide_audit.mjs`/`guide_check.mjs` + `book.json` hint windows** (`pages/p16.jpg`, `layout.json`, `solutions.js` untouched). Extended `reveal.js` & `guide_audit.mjs` so beats flagged `hl: true` also use `noteBeat: 3.0`, bumped `guide_check.mjs` opening-hint seek check `2.8 → 3.8 s`, and updated `ebook-animation-overlays/SKILL.md`. **25 beats (17 textbox/highlight × 3 s + 8 plain × 2 s) + 2 s = 69.00 s / 2070 frames / 1586 KB**, poster 34 KB, `1600 × 1870`. All **25 clip bands** (Δ 1–3, all 8 `sub: true` yellow bands `0 pale-yellow px` after fade-out), **10 page hints**, **7 tight boxes** (`own 0 px²`, `over nothing`). QA: `guide_audit q20` & `p2b` exit 0, `hint_probe q20` exit 0, `baseline_probe` `0.01 px`, `guide_check q20` & `p2b` 60/60, `check_book` both books clean, `release_probe` `?v=ebooks-v109`, `pdf_name_probe` OK. Cache **`ebooks-v109`** (local only; not deployed). |
| 2026-12-10 | Retroactively apply both new animation rules (3 s duration for textbox/highlight steps + fade-in for printed-question highlights) to all other `sm05b` animations (`p1`, `p2`, `q8`, `p2b`) | **4 clips re-rendered + `book.json` hint/text timing & `fadeIn: 0.35`** (all page images, `layout.json`, `solutions.js` untouched): **`p1`** `30 → 36.00 s` (1080 frames, `417 KB`, 6×3 s + 8×2 s + 2 s, page `k = −41` `8 → 10 s`); **`p2`** `32 → 41.00 s` (1230 frames, `512 KB`, 9×3 s + 6×2 s + 2 s, page pale-blue hint & `f(x)` `10 → 14 s` with `fadeIn: 0.35`); **`q8`** `42 → 49.00 s` (1470 frames, `688 KB`, 7×3 s + 13×2 s + 2 s); **`p2b`** `60 → 76.00 s` (2280 frames, `1528 KB`, 16×3 s + 13×2 s + 2 s, 5 opening page hints `fade: [8.4, 8.75]` with `fadeIn: 0.35`). QA: `guide_audit` / `hint_probe` / `guide_check` (60/60) all exit 0 across `p1`, `p2`, `q8`, `p2b`; `check_book` both books clean; `release_probe` `?v=ebooks-v110`; `pdf_name_probe` OK. Cache **`ebooks-v110`** (local only; not deployed). |
| 2026-12-10 | New standing rule (applied to all animations + persisted in default-setting `.md` docs): multi-frame textboxes (`keep`, `hold > 1`, or `linesAt`) use **2 s per frame** instead of 3 s | **`reveal.js` + `guide_audit.mjs` + all 5 `sm05b` clips re-rendered + default rules persisted in `docs/03-authoring-style.md` §10.12 and `ebook-animation-overlays/SKILL.md`**: **`p1`** `36 → 33.00 s` (990 frames, `418 KB`, B7–B9 3-line box 2 s each); **`p2`** `41 → 38.00 s` (1140 frames, `517 KB`, B7–B9 3-line box 2 s each); **`q8`** `49 → 48.00 s` (1440 frames, `701 KB`, B5 kept box 2 s); **`p2b`** `76 → 74.00 s` (2220 frames, `1437 KB`, B2 & B21 `hold: 2` boxes 2 s each, opening page hints `fade: [7.4, 7.75]`); **`q20`** `69 → 67.00 s` (2010 frames, `1596 KB`, B2 & B13 `hold: 2` boxes 2 s each, page hints shifted −1/−2 s). QA: `guide_audit` / `hint_probe` / `guide_check` (60/60) all exit 0 across all 5 clips; `check_book` both books clean; `release_probe` `?v=ebooks-v111`; `pdf_name_probe` OK. Cache **`ebooks-v111`** (local only; not deployed). |

## Known warnings

```
node tools/qa/check_book.mjs sm05b --shots
  OK    no blocking problems
```

**No warnings.** Practice 1's scroll warning went when its answer became the clip (`guide-p1`,
2026-12-03); Practice 2's 96 pt went the same way later the same day (`guide-p2`); Q8's answer became
`guide-q8` on 2026-12-08. None of the three pages moved: p1 and p2's panels sit in their printed
frames, and q8's panel is the answer area the page already opened for it.

Also accepted, and not a QA warning: **p2b's working is 610 pt inside a 590 pt frame**, so 40 pt
is opened below the frame's bottom rule and the last lines sit below it — see below.

## Accepted exceptions

- **Practice 2 (p2b) runs below its frame — superseded 2026-12-08.** Page 10's printed frame was extended downward by `+72.00 pt` (`+216 px` hand-baked into `pages/p10.jpg`, bottom rule `782.00 → 854.00 pt`), `space: 40` was removed, and `p2b` became `guide-p2b.mp4` inside `[66, 206.5, 546, 853.3]`. Do not run `extract_pages.py` on page 10.

## Differences from the key (agreed with the teacher)

- **Q7**: the key's box reads "∵ f(x) is divisible by x + 2. ∴ f(2x+1) is divisible by (2x+1)+2,
  i.e. 2x+3 is a factor of f(2x+1)." — which belongs to a different question (the paper divides by
  `2x − 1` and asks about `f(x + 2)`); the teacher flagged it with a small ⚠. The book keeps the
  key's shape but with the question's own symbols: "∵ f(x) is divisible by 2x − 1. ∴ f(x+2) is
  divisible by 2(x+2) − 1, i.e. 2x + 3 is a factor of f(x+2). ∴ The answer is D." The teacher
  confirmed this wording.
- The key sets each "∴ f(x) = …" conclusion beside the bottom of its long-division grid; the book
  sets it under the grid, in reading order, because an answer box is one column.
