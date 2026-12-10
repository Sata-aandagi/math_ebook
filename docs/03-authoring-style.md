# Authoring style

These rules make every book look and read like the teacher's own notes. Each one was approved, or asked for, during the JM26 (B) build. When a new chapter needs something these rules don't cover, decide it with the teacher, then add it here.

## 1. Page and answer boxes

- **Keep the original design.** The QUE page is the background, and nothing covers the printed question.
- **The exported PDF is named from the reader's own title** (teacher, 2026-12-01): `book.json`'s `form`
  is part of `BOOK_NAME`, so sm05a saves as `S4-SM05-A-More-about-Polynomials-solutions.pdf` and the
  reader's title reads `S4 SM05 (A) …`; the library groups the shelf by that same `form`. Keep the two
  in one string — do not strip the form from the file name. `node tools/qa/pdf_name_probe.mjs` prints both
  books' names and fails if `engine/viewer/app.js` ever stops using `BOOK_NAME`.
- **Answers sit inside the blank answer space**, in red-bordered boxes with a margin, laid out like the ANS key: side-by-side boxes where the key has them (parts (a), (b), (c), or MC working beside the options).
- **Controls** (▸ next, » all, ◂ back, ↺ reset, graphic, link) sit in a slim column right of the boxes, with a progress count such as "3/8".
- **Hidden steps** show as grey bars, and the next one is striped. Tapping a box reveals one step; tapping a bar reveals up to it.
- **When space is short:** shrink the text, then drop number lines, and only then continue on an extra sheet. Accept 70 % text on dense MC pages; avoid going below about 62 %.
- **Side reasons are plain text.** `m(tex, reason)` and `t(text, reason)` print the reason exactly as written: no `$…$`, no TeX command, and no maths-only token such as `u_x`. Write words — "horizontal speed is constant", not `x = u_x t`. A long `\therefore …` sentence is a `t()` line, never `m()`.
- **A `space` cut never crosses ink.** It falls on a measured blank row, and every region stays above the printed footer; see "Answer space and page cuts" in [02-book-format.md](02-book-format.md).
- **A cut moves paper, never ink — check what sits *between* two regions** (sm05a page 4, 2026-12-02). A
  region's bottom edge is where its `space` opens, and everything at or below that row moves down while
  anything printed above it stays. When a heading for the *next* question stands just above such a cut
  (the "Challenge Zone" title reached 498.0 while Q6's cut was at 497.3), the heading is left behind: the
  two questions end up 148.67 pt apart instead of 8.67, and the 0.7 pt of the heading's own underline
  below the cut is carried away as a stray sliver. Moving the heading inside the same slice cannot fix
  it, and neither can a smaller crop. The fix is the one in the bullet above — **bake the room into the
  page and drop the `space`**: insert the blank band where the room is needed (just above the heading),
  let the page grow, and shift every region, anchor and text row below it by the same amount. Verify on
  the **rendered sheet**, not the image: `node tools/qa/cz_probe.mjs sm05a` rebuilds the page's slicing at
  3 px/pt and reports the ink gap and any ink the page image does not have.
- **Answer space printed inside a frame.** When the page prints a frame around the answer space
  (Practice 1, Practice 2 and Section 2's Practice 2 on sm05b) and the teacher's working is taller
  than that frame, keep the answer box **scrolling** inside its region. Do not open `space` there:
  a cut inside the frame leaves the outline broken (the frame's bottom edge and corners move down
  away from its sides), and a cut at the frame's own bottom edge draws the red box across the
  printed line. Do not shrink the text either. The frame is part of the printed page and must stay
  whole; the working is not part of it, so it is the working that scrolls. Accepted by the teacher
  on sm05b (2026-11-25) — **superseded for sm05b p1 and p2 on 2026-12-02**, when the teacher chose
  the option below instead ("grow the frame"); those two answers no longer scroll. **One recorded
  exception**, sm05b p2b: when the answer cannot scroll at
  100 % — the reader's fit pass shrinks that answer to 50 % instead — the teacher accepted opening
  the page below the frame's bottom edge (647 pt of working in a 590 pt frame, 60 pt opened, the
  last two lines below the rule). See "Accepted exceptions" in `docs/chapters/sm05b.md`; prefer
  scrolling, and record any such case rather than letting it pass silently.
- **Or grow the frame itself** — the teacher's choice for sm05a page 6 (2026-12-01, "option A"),
  where scrolling was rejected and the frames had to enclose the answers. A printed frame is one
  `re` rect in the PDF (a stroke, not four separate rules), so `space` can never extend it: the cut
  is blank paper and the left/right rules stop at the old bottom. Redraw the page instead:
  1. measure the **answer's line-box** bottom, not its ink — `place()` counts the `.ln` padding and
     the key's underline, so a frame that clears the glyphs by 8 pt can still force a scrollbar
     (sm05a p2 needed 331.4 for ink at 318.6);
  2. cut the page image on blank rows and paste the lower bands in at the new offsets, fill the
     joins with paper white, copy the old bottom rule's own pixel rows to the new bottom (same
     0.5 pt ink and antialiasing) and extend the left/right rules down to it;
  3. rewrite the page's `height`, every region, anchor and text row in `layout.json` with the same
     offset function, drop the affected `space` values (the room is real paper now) and pin the new
     regions in `extract.overrides` so a re-extract keeps the coordinates;
  4. write down in the chapter doc that the page image is hand-baked — `extract_pages.py` re-renders
     it from the untouched PDF and would put the old page back under the new coordinates.
  sm05a page 6: p2's bottom 293.6 → 333.5 and p3's 546.0 → 663.5, "Practice 3:" left 10.1 pt
  outside the p2 box, page 841.92 → 957.98 pt (the sheet is 29 pt **shorter** than before because
  145 pt of `space` became real paper). Check the joins at 8× zoom and shoot the whole page.
  **sm05b page 3, 2026-12-02** (p1 and p2, two frames on one page): make **one cut per frame**, each
  at its own bottom rule's first pixel row, and do the lower frame first if you work top-down — the
  rule itself (2–3 px, grey 44–102) then moves down with the paper, so nothing is redrawn; fill the
  gap with paper white and copy the frame's two **side-rule columns** (2 px wide, found by scanning
  a column of the rule with a 230 threshold) through every inserted row. p1 +578 px, p2 +314 px
  (+192.67 / +104.67 pt); page 841.92 → **1139.25**. Then shift `layout.json`'s text rows and anchors
  by the same offset function (rows below the first cut +192.67, rows below the second +297.33),
  rewrite the page `height` and `extract.footer`, and pin p1/p2/q1 in `extract.overrides`. Clearance
  reported to the teacher: 11.97 pt (p1) and 12.16 pt (p2) of paper under the answer's line-box.
- **Two columns only when they fit at 100 % type.** Before bending anything into a row, measure the
  boxes the reader would draw: `getBoundingClientRect()` of each `.abox` (or `offsetWidth`) at 12.5 px.
  The reader lays boxes left to right with a **7 pt** gutter and keeps **30 pt** of the region for the
  step buttons (+2 pt), so the available width is `region − 32`, not the region. sm05b p1's (a)+(b)
  came to **262 + 7 + 222 = 491 pt** against 480 pt (448 usable): two columns impossible, so it stayed
  one column and the frame grew instead — the brief's own fallback. Report the three widths and both
  totals, never a silently overlapped pair.
- **Before trying a new look**, back up the project folder so it can be reverted in one step.

## 2. Worked solutions

- **Follow the teacher's method exactly:** the same unknown, the same order of steps, and the same final sentence as the red-boxed working in the ANS.
- **Hong Kong conventions:**
  - "Let $x$ be …" when the key defines the unknown;
  - $\because$ … and $\therefore$ …;
  - integer reasoning written out: "$\because$ $k$ is an integer.", then "$\therefore$ The maximum possible value of $k$ is 7.";
  - final answers underlined where the key underlines them: `\\underline{26}`.
- **One step per line.** Each algebra step is its own `m()` line, so a tap reveals exactly one move.
- **Side reasons** are short and start with the operation: "+ 10", "÷ 2", "÷ (−6): reverse", "collect like terms", "set up from the question". Always flag a sign reversal.
- **Geometry reasons** use the bracket phrase a marker accepts, and a parallel-line reason names the lines. The reason stays on the same line as the step, at the same size as the working, immediately to its right. The phrases are: `given`; `SAS` / `SSS` / `ASA` / `AAS` / `RHS`; `common side`; `adj. ∠s on st. line`; `vert. opp. ∠s`; `corr. ∠s, AB // CD`; `alt. ∠s, AB // CD`; `int. ∠s, AB // CD`; `corr. ∠s equal` / `alt. ∠s equal` / `int. ∠s supp.`; `∠ sum of △`; `ext. ∠ of △`; `base ∠s, isos. △`; `corr. sides, ≅ △s` / `corr. ∠s, ≅ △s`; `opp. sides of //gram`; `opp. ∠s of //gram`; `diags. of //gram`; `diags. bisect each other`; `opp. sides equal`; `opp. ∠s equal`; `2 sides equal and //`; `mid-pt. theorem`; `Pyth. theorem`.
- **Parts** get `h("(a)")` headings, normally one box per part.
- **Teacher margin notes** (`note()`) are for the key's pink side remarks, such as "Number of pages must be an integer, so …".
- **MC questions:**
  - test each statement I, II, III in turn, by working or with a counterexample (the "LQ method" substitutes values);
  - end with "$\therefore$ The answer is D." only if the teacher wants the letter shown;
  - leave answer squares empty unless asked (JM26 (B) removed the letters for Q23–Q30).
- **Check every final answer** against the ANS before release.

## 3. Number lines (HKDSE style)

The same style is used in the answer boxes (`nl()`) and in the graphics (`ray()`):

1. The axis has arrowheads at both ends, ticks, and real minus signs (−12, not -12).
2. A **short vertical line** rises from the boundary value.
3. A **circle** sits on top: **hollow** for $<$ and $>$ (the value is not included), **filled** for $\le$ and $\ge$.
4. The **arrow** runs from the circle in the direction of the solutions.
5. Integer solutions are red dots on the axis. In graphics, the answer value gets an orange ring, and sample values are labelled pins stacked so they never overlap.

For **ranges of two related variables** (e.g. "given $x > 0$, find the range of $y = 3x - 24$"), use the x–y picture:
- the x number line along the bottom and the y line up the left side, both in the style above;
- the given range in green, the resulting range in blue, and their overlap shaded orange;
- the relation drawn as a line, thick red where it satisfies the condition;
- dashed guides from the boundary point to both axes;
- a legend such as "given: x > 0, so: y > −24", adding "negative coefficient: sign reversed" when the sign flips.

## 4. Review links

Review links connect the wording of a question to the part of the answer it becomes. On the question they show as faint dashed boxes; in the answer they show as coloured dotted underlines (so neighbouring pieces in a formula do not clash). Tapping one opens a solid box on the question and a solid underline (with a light tint) on the answer, with a remark tag and a short leader line. Nested answer links stack their underlines downwards.

- **Link every word problem.** Skip printed worked examples, and questions where no phrase maps to a step (e.g. pure-algebra MC).
- **What to link:**
  - the definition of each unknown ("BC = x cm" → $x$);
  - each quantity built from it ("longer than BC by 4 cm" → $(x + 4)$);
  - the relation words ("at least" → $\ge$, "is shorter than twice" → $< 2(\dots)$, "not more than" → $\le$);
  - conditions ("x is a positive integer");
  - what is asked ("greatest value of x").
- **Link only what matters.** Box the exact phrase that maps to an answer part, not the whole sentence. In JM26 (B) Q5, "two consecutive even numbers" was unlinked, and only "the smaller number is x − 2" was linked.
- **Colours:**
  - amber for the inequality condition ("at least 23", "greater than 61 cm");
  - pink, blue and green for the quantities;
  - purple for a fifth link, usually what is asked.

  Within a question, each colour means one thing on both sides.
- **Tags** are short notes: "$AB = x + 4$", "at least → $\ge$", "least integer with $n \ge 8$".
- On the answer side, mark the smallest piece that matches: `L()` inside maths, or `[[key|words]]` in a sentence. Use `lk()` only when the whole line is the match.

## 5. Interactive graphics

A graphic should make the reasoning visible, not just repeat the algebra.

- **It must match the question.** It opens with a question card (the question in brief, then the same "Let …" lines and inequality as the worked solution) and uses the solution's letters.
- **It must suit the form.** Use pictures, bar models, counters, number lines and shapes. Don't use graphs of functions unless the class has learned them. JM26 (B) Q11 replaced a cost/income graph with a picture of oranges and two money bars.
- **Standard parts:**
  - the picture, which redraws live;
  - a slider for the unknown, with − / + and ▶ play;
  - a readout with the substituted calculation and ✓ satisfies or ✗ fails;
  - a caption explaining the current value ("Exactly 300 pages is not MORE than 300");
  - quick buttons for the key values ("Least value: 101", "Too few: 60", "Just enough: 72").
- **Colours:**
  - green means satisfies, red means fails;
  - amber marks the answer or boundary;
  - blue is the unknown;
  - soft tints are for areas.
- **Good fits by question type:**

  | Question type | Graphic |
  | --- | --- |
  | Polygon perimeter and side counts | Polygon slider, with the sides unrolled onto a ruler |
  | Consecutive numbers | The pair on a number line, with the +2 jump |
  | Money and counts | Counters or items plus money bars |
  | Journeys | Bar models of distance |
  | Mixtures | A beaker filling in layers |
  | Angles | An n-gon with angle arcs |
  | Two related variables | The x–y range picture |
  | MC | Sliders for the variables, a live true/false for each statement, and a "find a counterexample" search |
  | Percentage change | Original bar vs new bar, with the change marked |
  | Successive changes, growth and decay | A bar per period with the factor between bars (JM27 (A) `timeline()`) |
  | Reverse percentage ("… ago", "original") | The same timeline, with a slider for the start until the given bar matches |
  | Threshold ("less than half", "double") | The timeline with an amber threshold line |
- **No overlaps.** Labels, pins and legends must never collide. Check every graphic's QA screenshot at the default value and at the extremes.

## 6. Ink and tools

Ink behaviour belongs to the engine and is the same in every book, so there is nothing to author per chapter. If the teacher asks for an ink feature, add it to `engine/ink/` for all books.

## 7. Measuring a printed figure (for panel animations)

The printed physics diagrams in this book are **not black ink**. The trajectory lines are
yellow-green at high saturation; only the labels (75°, 60°, …) are black. So a luminance
threshold (grey < 128) finds the labels and misses the curves, and a fit scored against that
mask converges on a label instead of a curve.

- Mask the curves by saturation, not brightness: max(r,g,b) - min(r,g,b) > 40 and max(r,g,b) > 90.
- Each trajectory is a parabola whose apex x is the midpoint of launch x and landing x (checked on
  p7: 414.4 / 444.8 / 456.0 against midpoints 414.4 / 444.8 / 456.0). So a curve is pinned by three
  numbers: launch point, landing point, apex height. Read the apex height from the saturated runs at
  the apex column; do not fit a free-form curve.
- p7 measured apex heights above the launch point y = 216.0: 15° 7.7, 30° 31.3, 45° 65.5,
  60° 95.3, 75° 120.0 pt. The family is drawn with a vertical stretch of about 1.5–1.6× against
  real physics, and the stretch is not uniform — do **not** rebuild them with a single factor.
- Animate the ball on the measured parabola and leave the printed curves untouched; the poster and
  the last frame must be a straight crop of pages/pNN.jpg (native 3 px/pt), so nothing shifts when
  the animation ends.
- The green landing discs are the shared endpoints: p7 has three, at x = 454.0 (15°/75°),
  514.8 (30°/60°) and 537.2 (45°), centre y = 216.3. Complementary angles share a range but **not**
  a flight time: t ∝ sin θ, so the shallow one lands first.

## 8. Panel overlays: measure them, then watch every frame

p1 `ResolvingVelocity` shipped broken for a whole release and no check caught it, because
`--still` compares only the opening frame (guides) or the closing frame (media) — both are the
printed figure, so overlays that are misplaced or out of shot still PASS.

What went wrong on p1 (2026-11-20):

- the overlay arrows used a second coordinate set: `v` ran from (406, 206) to (566, 82), so its tip
  sat 21 pt above the camera frame. Nothing of the triangle was in shot; only a stray `θ` and
  duplicated labels landed on the page.
- a white cover hid the printed "y (vertical) component of velocity" for the first seconds.
- the film re-drew labels the print already carries ("vx = v cos θ" twice, "vy = v sin θ", θ).

Rules from here on:

1. Measure every overlay point on pages/pNN.jpg (colour mask + line fit) and keep it as a named
   constant with a comment saying where it was measured. On p1 the printed figure gives: v from
   (403.0, 258.9) to (521.7, 164.4) at 38.6°, the green guide at y = 265.5 from x 403.7 to 522.3,
   the red guide at x = 402.2 from y 259.0 to 142.3.
2. `--still` proves only that the poster is the print. Before rendering the film, pull three or
   four frames from the middle of it (`ffmpeg -v error -y -ss <t> -i <mp4> -frames:v 1 f.png`) and
   check that every overlay sits on the line it explains.
3. Do not re-draw what the print already has. Fill its dashed guides with solid arrows in the
   printed colours (sample them: p1 green #19eb16, red #fe030a, blue #1404ff), or highlight and
   follow them; add new words only where the print has none.
4. A white cover is only for page text that bleeds into the figure's bounding box (for example the
   last lines of a question). Never cover the figure's own labels.
5. Vectors act at the centre: the tail of a velocity, weight or acceleration arrow is the object's
   centre, never the top of the ball. If the arrow needs room below the object, grow the canvas —
   the Q6 widget went from `HT 250` to `270` so the v_y arrow stays whole when the ball reaches
   the floor.

## 9. Long division and aligned equation blocks

These are set with KaTeX arrays. The helpers are **per book**: they live in
`books/<id>/solutions.js`, and `books/_template/solutions.js` starts empty. Copy the block from
`books/sm05a/solutions.js` (from `const raw` through `eqParts`) into a new book verbatim — do not
re-derive it, and do not change the numbers below. Each rule here was bought with a rejected draft.

### 9.1 Long division — `DIV(divisor, rows)` / `divLines(rows)`

- **One array, one cell per line.** Every line of the sum is one cell, so all lines share the same
  power slots: a term sits under the same power, a sign under the same sign, and a bare `x` is
  padded so it lines up with the `x` of a wider coefficient.
- **Pad every power column to the widest coefficient** in the sum (`\phantom{0}`). KaTeX does not
  support a zero-gap column spec: `{r@{}r}` fails with "Unknown column alignment: @".
- **Divisor and bracket stand in the dividend's own line**, so they share its baseline. The bracket
  is `\Big)` — a shade taller than the leading power, its tip level with the rule — and a `\,` sits
  between the bracket and the dividend.
- **The rule is a zero-width `\mathrlap` overline** over the dividend, lifted by a
  `\rule{0pt}{1.18em}` strut to the bracket's tip and drawn `0.54em` left of the cursor that
  follows the bracket. The `\mkern` pair sits **outside** the rlap: a negative kern inside one moves
  the dividend's own line. The overline pads its own right end by 3mu — the same as the `\,` after
  the bracket — so widening by 0.54em alone ends the rule level with the bars.
- **Every subtraction bar is an underline of that line**, padded out to the grid's right edge minus
  one thin space (KaTeX pads an underline by 0.2em). A line whose first sign comes after the first
  slot opens the underline with `{}` so the sign keeps binary spacing and the line does not shift
  left.
- **A leading negative** carries a phantom `-` in the other lines' slot-0 filler so the digits still
  line up; its own `-` opens with `{}`, because the rule's rlap is an ord atom and a bare `-` after
  it would take binary space in the dividend's line only.
- **Bars never start left of the line's own first sign.** The rule starts at the bracket's tip; the
  rule and every bar end at the same right edge.
- **A zero remainder prints nothing.** When the remainder is 0 the grid stops at its last
  subtraction bar — the key leaves that line blank, so do not add a row with `0` in it. Drop the
  last row from the coefficient list instead of writing `{ c: [..., 0] }`; a printed `0` there is
  a step the key does not have (sm05b review, 2026-11-25: it was the only thing circled on six
  divisions).
- **No numeric coefficients** (all `k`): write the grid out by hand, starting the working lines
  under the dividend's `+kx` and letting the widest line set the rule and every bar's right end.

### 9.2 Aligned equation blocks

- `eqBlock(rows)` — equals in one column (`\begin{array}{rl}`, `&{}=`).
- `eqSym(rows)` — the same, with a ∵ / ∴ standing at the left margin of the lines that carry one.
- `eqOr(rows)` — adds the "… or …" branch, each half with its own equals column.
- `eqParts(width, groups)` — one block revealed one part at a time: pad every row to the block's
  widest left-hand side with `\smash{\hphantom{…}}` and lay its own wording over that with
  `\mathllap`, so all parts keep one equals column. A part's prose line joins the equation that
  follows it. Use `&{}\mathrel{=}`, not `&{}=`: the reader breaks a long line before a `=` at brace
  depth 0, and an array must never be cut there.
- **Several separate blocks** where the key sets several: each keeps its own equals column,
  exactly as the ANS has it. Comparing two coefficient pairs means two `eqBlock`s, so each pair's
  `=` sits in one column.
- **"Prove (x − a) is a factor" blocks.** The key sets `f(a) =` at the left margin, its `f` level
  with the `f` of the `f(x) = …` line above; the substitution stays on that same line, to the right
  of `f(a) =`; `= 0` goes on the next line with its `=` under the first one (so the block reads
  `f(−4) = [ … ] − 21(−4) + 21` / `= 0`). Do **not** put `f(a)` and the substitution in an equals
  array (the column pushes `f(a)` off the margin and reads `f(a) = 0` above the substitution), and
  do not add a `= 0` at the right of the substitution line. Set the two lines as plain `m()` steps
  wrapped in `align()`. When the same block also carries the `f(x) = …` line above, set all of
  `f(x)`, `f(a)` and `= 0` as rows of **one** `eqBlock`/`EQ`, so the three equals share a column
  (sm05b Q17(a)); sm05b p2b(b), Q15(b) and Q16(b) are the other three shapes.
- **A substitution that must stay on one line.** KaTeX's `\dfrac` inside `\left(…\right)` makes
  such a line wider than the answer column, and the reader then breaks it before the `=`. Use
  `\tfrac` (a small stacked fraction, which is what the key prints anyway): sm05b Q13's
  `f(−½) = 2(−½)³ + 17(−½)² + 40(−½) + 16 = 0` fits at 100 % on one line.
- **Where the `= 0` goes.** In a plain substitution chain it ends the same line, as the key writes
  it (`f(−½) = … + 16 = 0`; teacher's mark on sm05b Q13, 2026-11-25). In the "prove (x − a) is a
  factor" blocks above it goes on its own line, because that layout is about putting `f(a)` under
  `f(x)`. Same chapter, two shapes — follow the key for that block, and the teacher's mark if it
  says otherwise.
- **A short pair under a long line joins that line's equals column.** When the key sets
  `∴ (4−3)[3(4)² + b(4) + 16] = …` and then `4b = −88` / `b = −22` (sm05b Q10(b)), the short lines
  are the same array as the long one, right-aligned into its column, so all three `=` fall in one
  place. Check the key at 4× before deciding: sm05b's does line them up (page x ≈ 215), while its
  Q10(a)(i) block is ragged, and the teacher asked for the column in both.
- **An array must survive the reader's "wrap" pass.** When the authored layout does not fit, the
  reader re-lays the answer out and cuts a maths string at every `=` it meets at brace depth 0; an
  array cut there loses its `\begin`/`\end` and is printed as raw red TeX. Write the array's own
  sign as `&{}\mathrel{=}`, and give the same treatment to any `=` written inside a cell — a row
  like `f(1) = 3(1)³ + … = −20 ≠ 0` carries two. sm05b's `eqSafe()` / `guard()` do this; sm05a's
  arrays happened to fit and never reached that pass, which is why the hazard only showed up on
  the second book.
- **A chain that starts `f(…) = …` is revealed one row per tap** (teacher's finer rule, sm05b,
  2026-11-26 — it **supersedes** the earlier "split after row 1" rule). Part 1 is the statement —
  `f(<constant>) = 0` **or** `f(<constant>) = <expression>`, e.g. `f(1) = 2b + 36` or
  `f(−1) = 2a + 12`; part 2 substitutes the constant into the function; then each simplification
  is its own part, with a cut before the factorisation; the solved values follow. In practice every
  row of the block is one part: a 4-row block is 4 taps, a 5-row block 5, a 6-row `… or …` block 6.
  Write the block's rows once and let the helper cut them: `EQSPLIT(width, rows)`,
  `EQCOLSPLIT(width, symbol, rows)`, `EQCOLORSPLIT(width, symbol, rows)` in sm05b's solutions.js,
  which default to every boundary (pass `cuts` to keep a group together). The same treatment
  applies when the chain starts `f(x) = 0` (p2c, and q15–q20's (c)/(b)(ii) blocks) or
  `f(x) − g(x) = 0` (q20(b)(ii)): statement → substitute/expand → simplify → factorise → solve,
  one row per tap.
- **When the teacher gives a total for a question, the counter is the check.** The red marks are
  the cuts and the number is the total number of taps for the whole question — every block and
  every prose line together. If your own reading gives a different number, the number wins: keep
  the marks' grouping where it is unambiguous and merge the remaining chain rows until the
  reader's counter reads the target. Two tools, both in sm05b's solutions.js: the third argument of
  `EQSPLIT` / `EQCOLSPLIT` (`[1, 2]` = statement, substitution, then the remaining rows as one
  part), and `CHAIN([...])` for two or three hanging lines revealed together — an `aligned` block
  with the relation as `\mathrel{}`, plus a `0.277em` negative kern when the left side is empty,
  because `aligned` otherwise adds its own column separation and the relation would sit right of a
  plain `= …` line. Measure every merged row's equals x against the pre-merge build: the count is
  not worth a moved column (sm05b's `aligned` variants were tried until one reproduced the plain
  line's x exactly). Record the agreed totals and the merged groups in the chapter file, so the
  next round starts from them.
- **A row on its own tap costs a line of height.** Each part is a `.ln`, so the row sits on a
  42.5 px step line instead of the array's 28.1 px rhythm: ≈ +14 px per row, ≈ +45 px for a 4-row
  block, +74 px for 6 rows. An answer tuned to its region then tips in one of three ways — it
  scrolls, it gets cut into side-by-side columns (silent: `check_book.mjs` reports nothing, so
  audit `.abox` offsets), or it falls into the shrink-to-fit pass at 50 % type. Give it the room
  the QA warning names in `extract.overrides.<id>.space`, re-build `layout.json`, and audit again.
  sm05b's finer round needed: q2 12, q3 32, q4 50, q5 55, q6 65, q8 131, q9 229, q10 221, p2b 60,
  q15 30, q16 26, q18 11. If an answer still cannot fit its printed frame at 100 %, say so and
  report the numbers — never shrink the text (sm05b p2b: 647 pt of working in a 590 pt frame).
- **Choosing the parts:** a part ends where the working changes tack — statement, substitution,
  simplification, factorising, solving. An MC answer box appears with the last part; it is not a
  step of its own.
- **Equals must line up with the ANS**, not merely be consistent with each other. Match the key's
  grouping question by question, then check it on a screenshot of that page.

## 10. Solution-guide clips

A guide is a silent animation of a worked answer. The reader owns the player — ▶ / ❚❚, ↻ Replay, and a
scrubber — and a guide never adds widgets, captions, music or a caption strip.

**Two deliveries.**

- **`media` — the answer itself.** The clip lies over a question's answer region in `layout.json`, so
  the reader's pen draws on it (the ink canvases are appended after the overlay), and the round button
  on the panel's top-right corner plays it. Because the clip *is* the answer, give that
  question `printed: true` in `solutions.js` (no typed boxes, no strip) and **delete its `space`** from
  `layout.json` and from `extract.overrides` — a `space` cut opens blank paper under the region even
  when no answer box is built there. The region stays exactly as `layout.json` has it: `media.js`
  stretches the clip with `object-fit: fill`, so render at that region's aspect.
- **`guides` — a figure's solution.** The typed answer stays; the film button in its control strip (or
  the corner chip of a printed answer) opens the modal player.

**Shared rules.**

- **Draw the answer's own tex.** Read it from `SOLUTIONS` (`boxes[i].steps.find(s => s.m).m`) and set
  it exactly as the answer does: `.abox` type (12.5 px serif, `line-height` 1.32), KaTeX at `1.04em`,
  `displayMode: false` with a leading `\displaystyle`. Never retype the maths for a clip: a second copy
  is how the video and the answer drift apart.
- **A printed answer's steps are data, not a solution.** When a clip replaces the answer, `printed: true`
  alone is not enough: `buildOverlay` skips a printed solution, but a browser holding an older
  `solutions.js` (p1 without the flag) draws the typed boxes under the clip — that is the stray answer
  the teacher kept seeing on sm05a p1 (2026-11-27). So the steps of a printed answer move out of
  `SOLUTIONS` entirely: `export const P1_STEPS = […]`, `SOLUTIONS` keeps `{ id: "p1", printed: true,
  boxes: [] }`, and the stage imports `P1_STEPS` and builds `const p1 = { boxes: P1_STEPS }`. There is
  then no older file in which those boxes could come back.
- **When `tools/render_media.py` and `tools/manim/guide.py` are absent** (this starter has neither),
  the route is an HTML stage plus Chrome: `books/<id>/media/guide-<q>.html` exposes
  `window.GUIDE = { width, height, fps, duration, ready, render(t), audit(), geometry() }`, and
  `node tools/render_guide.mjs <id> <q>` serves the repo, screenshots frame *n* at `n / fps`, and
  encodes H.264 / yuv420p with ffmpeg. `render(t)` must be a pure function of *t* — no timers, no
  `requestAnimationFrame`, no randomness — or two runs disagree.
- **A KaTeX array lays its rows out first, so reveal rows where they already stand.** Hide a row
  with `opacity` and fade it in, never by re-rendering a shorter array: the row then arrives already in
  its own place and nothing above it moves. The array's row `<span>`s sit in the inner `.vlist` of
  `.mtable > .col-align-l` (a cell may hold vlists of its own — take the one with the most `pstrut`
  children).
- **The poster is frame 0: the plain sum, before it starts.** A solution region should read as "the
  sum is here, press play"; the answer arrives with the animation, not on the poster. (For an old-style
  summary panel the poster was the last frame; that is not this delivery.)
- **A panel at rest shows its controls and nothing else (engine, 2026-12-02).** A clip that starts from
  an empty panel paints its first step on frame 0, and the poster is the *last* frame, so a page that
  was never played already showed the answer's first line. `engine/viewer/media.js` now puts a white
  `.media-curtain` on every `media` panel: exactly the video's rectangle, `pointer-events: none`, above
  the video (`z-index: 0`, painted after it) and under the ink canvases, which are later siblings of the
  overlay. The play button (z 6) and the scrubber (z 5) stay above it. It lifts for good on the first
  `play` or on any seek past 0.01 s, and a return to 0 or a replay never brings it back; a reload is a
  fresh visit and covers the panel again. The PDF never draws a panel and a print rule hides the
  curtain, so nothing in the stage, the mp4 or the poster changes — **do not re-render a clip for this**.
  Keep `z-index: 0` on the curtain: a positive z-index would paint it over the reader's ink.
- **A clip may hand text back to the page (engine, 2026-12-02).** When part of an answer belongs beside
  the *printed* question once the clip has finished with it (sm05b p1: `k = −41` after
  `(a) Find the value of k.`), do not leave it in the frame and do not redraw the page: put it in
  `book.json` `media[].texts` — `{ at: [x, y], tex, from, fade, to }` in page points, rendered by
  `engine/viewer/media.js` into `.media-text` (KaTeX at the answer's 12.5 px / 1.04 em). The same
  contract as a colour band: hidden at rest on frame 0, follows the clip's clock (pause, seek,
  scrubber), `to` may be `end`, and it is never ink, never the PDF, never a print. **Align it on the
  printed baseline, not by eye:** measure the printed line's ink bottom in `pages/pNN.jpg`
  (sm05b p1: 121.67 pt), render the text, and move `at[1]` until the first atom's bottom matches
  (measured 121.66 — 0.01 pt). Leave 6–8 pt of clear paper after the printed ink (measured 6.99 pt) and
  keep the whole thing above the panel. `hint_probe` proves it (`<q>-idle` etc. are not enough).
- **A stand-alone second column, inside the printed frame.** When the frame is fixed and the working
  runs past its bottom, a block can stand beside another (sm05b p1(b): the division left, the two
  conclusion lines right). Lay the block in the flow first, measure its rows, then move the last rows
  with `position: absolute` from a stage `arrange(part, …)` callback (measure every row **before** the
  first move — a row that leaves the flow changes the next row's top). Give the new column's **ink**
  the gap the teacher asked for, not its box: the book indents every maths row by `0.9em`
  (11.25 pt), so `left = previousInkRight + 14 − 11.25`. Bottom-align the pair to the block's ink
  (both ink bottoms equal), declare the window in `spec.gaps` so `guide_audit` checks it
  (sm05b p1: 13.98 pt in a 12–16 window), and prove the flow rows with
  `baseline_probe --box=2 --from=<first row> --count=<rows that keep their place>`.
- **One scale for every part, and it is 1:1.** The type never changes size between (a) and (b). Measure
  **after `document.fonts.ready`**: before the KaTeX fonts load the fallback glyphs are ≈ 7 % narrower,
  so a width taken too early comes out wrong (221.7 pt instead of 237.8 pt on sm05a p1) and the columns
  land off-centre.
- **Both parts side by side, at the book's own type size.** (Teacher, 2026-11-27: (a) and (b) as the
  answer sheet sets them; "final solution 用 100% 字級，唔准縮".) Take the region from the **printed
  frame's interior** — measure the frame lines in the page image, and stop the region **below the
  printed question lines**: the frame's top belt is the question itself, so a panel that reaches it
  hides the question the answer belongs to. **And the panel top must stay ≥ 8 pt under the question's
  ink** (teacher, 2026-12-01: the first highlight was touching the question) — the gap is measured in
  the page image, not guessed from the layout. sm05a p1: frame x 35.8–563.5, y 477.7–786.8; the
  question belt's ink runs to y 515.0, so the region is `[36.5, 524.0, 563.0, 785.28]` = 526.5 ×
  261.28 pt at 1600 × 794 px (0.01 % skew). Then: (a) left, (b) right, **one top line**, each label over its own division and each
  division followed by its own one-sentence conclusion, all at 12.5 px with the reader's own line boxes
  (`.ln` padding 0.06em / 0.5em, `.katex` 1.04em). A block is as wide as its widest line (usually the
  conclusion); centre the pair and let the gutter take the difference.
  sm05a p1 measured: (a) 237.8 pt, gutter 24, (b) 246.8, margins 8.95 each, heights 183.9 / 152.7 in a
  261.28 pt region — 77 pt of white below for the callouts.
- **A stacked pair at 100 % does not fit, and this is arithmetic, not an opinion.** The two divisions
  need 240.0 pt and the two conclusions 33.2 — 273.2 pt with no labels at all — against 261.28 pt of
  answer space. Side by side needs only the taller of the two. Do not answer the shortfall with a
  smaller type: the 0.81 pull-back was rejected on 2026-11-27 after it shipped (`final frame 1:1`), so
  **there is no camera any more** — the stage is the frame, and the last frame is the typed answer.
- **A scrubber, not a second control bar.** `media.js` gives every media panel a range strip
  (`book.json` `media[].scrub = { left, width, top|bottom, height }`, page points) because only the book
  knows which part of its clip stays empty. It is the one part of a panel with `pointer-events: auto`;
  the pen still draws over the rest, and a stroke that starts on the strip seeks instead of inking
  (`input` is in the ink module's ignore list). A side-by-side answer has no empty corner, so sm05a p1
  puts it in the white band under the working (left 386, top 239.6 of 526.5 × 261.28 — 1.2 % of the
  panel), clear of both the conclusions and the callout band.
- **Check it, then look at it:** `node tools/qa/guide_check.mjs <id> <q>` covers both deliveries.
  Inline: one media panel exactly on the region, the video's edges on the panel's, the video aspect
  within 0.3 % of the region's, **no printed page text under the panel** (the region stops below the
  question lines), **nothing but the panel on the answer page** (`.media` 1, `.qa` 0, `.abox` 0,
  `.ln` 0 — a stale typed answer cannot hide there), no film button, ▶ / ❚❚ / ↻ behaving, the scrubber
  inside the panel and under 5 % of its area, a stroke across it seeking without drawing, a pure white
  poster corner, and **ink drawn over the video still there after a reload, above the video**.
  Dialog: the button, the modal, play/pause/replay/Esc, the poster. Then pull two frames out of the
  finished MP4 (`ffmpeg -ss <t> -i <mp4> -frames:v 1`) and read them: the encode, not the stage, ships.
- **Ship it:** the `media` (or `guides`) entry in `book.json`, the media files, and a `sw.js` CACHE
  bump — the bump is what versions every data url and the clip itself, so a reader stuck on an old
  worker still gets this release ([04-qa-and-release.md](04-qa-and-release.md) §5). `sw.js` already
  caches `/media/*.mp4` and answers Safari's byte ranges from the cached file.

### 10.1 A clip must show the thinking, not just the printing

A clip that only writes the division out, one line at a time ("just printing the solution"), was
rejected on sm05a p1 (2026-11-27). So was a callout rebuild that treated every operation the same
(more below). The device the teacher settled on is **operation, all its terms lit at once, the
arithmetic, and the result landing**.

- **One beat per move: 3.0 s, ±0.15 s.** sm05a p1 has run 3.4/3.6 s (first cut) and 2 s (the teacher
  found it too quick to read), and settled on **3 s flat** for every move on 2026-11-27 — 19 moves
  plus the two conclusions come to **67.7 s**. The entry and exit animation of a beat live **inside**
  its 3 s (the device lights at 0.62 s and is gone by 2.82 s), so a beat is never stretched by its own
  animation. `guide_audit` fails any beat outside 3.0 ± 0.15 s. If a count runs past 100 s, stop and
  tell the teacher before rendering.
- **Every operation lights every term it involves, at the same moment.**
  - **DIVIDE** — the working row's leading term, the divisor's leading term, and the new quotient term
    (which arrives as it lights).
  - **MULTIPLY** — the whole divisor, the quotient term, and the product row.
  - **SUBTRACT** — **no callout box at all**: bracket the product row in place (a parenthesis each
    side, a red minus to its left) and light the working row, the product row and the result together.
  - **BRING DOWN** — the whole intact tail at once (`−9x + 28`, not one term), with downward arrows
    from the terms to their landing places.
  This is the general rule for every polynomial long division, not p1's numbers.
- **"One term per bring-down" is superseded** (the teacher reversed it on 2026-11-27). The old rule
  split `−9x` and `+28` into two beats because `P1A` prints the 28 in two rows; the teacher wants the
  untouched tail brought down in one move and then no separate `+28` beat. Consequence: the next
  subtraction's result is `3x + 28`, not `3x`, and its working row is `4x² − 9x + 28`. A term may be
  lit again as part of a row an operation acts on; what must not happen is the same term *arriving* in
  two separate bring-down beats.
- **Callout style:** a white panel with a blue border — the one-word label and `n / N` on its top
  line, then this question's arithmetic in KaTeX, 0.82× the working's type. MULTIPLY writes its factor
  on one line and the product under it, at the "="; DIVIDE and BRING DOWN are one line.
- **Label words** (teacher, 2026-12-01): an **ordering** beat (the dividend/divisor re-sorted by
  degree) is labelled `Rearrange`, shown as written rather than shouted. A **0-coefficient remark
  carries no label word at all** — the sentence is the whole box, and only its `n / N` counter stays,
  right-aligned on the same empty top line (box, position and counter untouched). Every other beat is
  labelled with its operation. `guide_audit` reads the caption each box shows and fails a beat that
  breaks this.
- **Where a callout goes (teacher, 2026-11-27 — supersedes the fixed side column):** at the **lower
  left of the step it belongs to**. Its left edge sits on the left edge of the beat's **leftmost
  highlighted ink**, and its top sits **8 pt under the bottom of the beat's lowest row** — the rows the
  beat highlights *and* the row it writes — so the box never comes closer than 8 pt to the step it is
  talking about (it used to be 4 pt; the teacher asked for the gap on 2026-11-27). It may then lie over
  anything else (a finished row, the other column, a conclusion, printed page text), but **never over
  the step itself**: that overlap is measured and must be zero. A box that would leave the frame is
  slid back inside and the shift is reported in points; the type is never shrunk to make it fit, and a
  box is never re-wrapped to dodge something — report the geometry instead. Round the top **up**, never
  to nearest: rounding down eats into the 8 pt.
- **When the frame ends before the box does, the box goes 8 pt ABOVE the beat's lowest row** instead of
  below it (`flip` in the audit), which keeps the same 8 pt clearance and the same "never over its own
  step"; it then lies over finished rows, which is allowed. A frame that is exactly the working (sm05a
  q2 is 148.2 pt for a 142.6 pt division) has no room under the last rows, and a box pushed back inside
  the frame would sit in the step's own band — the flip is the honest alternative. Never solve this by
  shrinking the frame's type or by moving the maths. A flipped box is rounded **down** to the pixel,
  never up: above the step the rounding direction is reversed, or the 8 pt gap would be eaten.
- **No leaders and no arrow heads.** The box is the whole pointer: DIVIDE, MULTIPLY, SUBTRACT and the
  remarks carry no line and no arrow. **BRING DOWN keeps its downward arrows** from the intact tail to
  the terms it lands on, and its box still has no leader.
- **The conclusion ties the sentence to the working.** After each part, show the answer's own
  conclusion (`∴ Quotient = …, Remainder = …`, from its `t()` step). When it appears, light the
  sentence's quotient **and** the division's quotient row **blue** at the same moment, and the
  sentence's remainder **and** the division's last remainder **green** at the same moment. This is the
  only colour coding in the clip.
- **Highlight with a tint behind the ink**, never on top and never by recolouring the glyphs: an amber
  fill (≈ 0.18) with a thin amber edge around the terms or the whole row. One tint rect per target;
  every tint of a beat is driven by one opacity so they cannot drift apart.
- **Read terms back from the rendered array.** KaTeX gives every atom a span; `\phantom` atoms are
  painted in the **transparent colour** (not `.mphantom` — test the colour, and drop the zero-width
  spaces KaTeX puts in rules and struts). Take only *innermost* atoms, split a row at `+`/`−`; a
  superscript's digit is its own atom next to its base, so a term is a run of atoms, not one span.
  Then a term can be revealed, highlighted and measured without a second copy of the maths.
- **The callout's coverage is the audit's geometry check.** For every beat it measures the box
  against the step's own rows' ink (must be 0 px²), the **vertical gap** from the box's top down to
  that ink (must be ≥ 8 pt, printed per box; sm05a p1 measures 8.0–8.3 pt), and against every other
  piece of ink in the frame (allowed; the area and the rows it touches are printed, so the teacher can
  see what each box lies over). It also fails if any leader is drawn, if an arrow appears on a beat
  that is not BRING DOWN, if a box leaves the frame, if a box had to be clamped, or if a beat is
  outside 3.0 ± 0.15 s. Since 2026-12-01 it also measures the **question clearance**: the panel top
  *and* the highest tint (ink top − 4 pt) must both sit ≥ 8 pt under the question's ink bottom, read
  from the page image at 3 px/pt (`QUESTION_INK_BOTTOM` in the audit).
- **The ink model is half the job.** A KaTeX atom's box is the ~1.28 em line strut, not the glyph, so
  neighbouring rows' boxes overlap and no lane ever looks free: shrink each atom to its ink band
  (≈ 0.20 of the box off the top, 0.18 off the bottom) and take only the 1 px border of a
  `.underline-line` / `.overline-line`. **But never shrink a delimiter**: `\Big)` fills nearly the
  whole of its box, and shrinking it hides the bracket's tail from the lane check — that is how a
  leader ends up drawn through the bracket while the audit says "no crossings".
- **The bring-down arrows are not leaders.** They must start under the dividend's term and end on the
  landing term, and in an answer where the subtraction bars span the whole row they will pass the
  product's rule. Draw them in front (the arrow is the gesture); the audit checks them against glyph
  ink only and reports the rule crossing separately.
- **The frame is the answer space** when the clip replaces an answer, at the book's own scale: 12.5 pt of
  `.abox` type is 12.5/526.5 of the frame width, i.e. 38 px of a 1600 px frame (3.0389 px per page
  point). Nothing is cropped and nothing is scaled: the stage *is* the frame.
- **Audit the arithmetic, the highlights and the geometry.** `node tools/qa/guide_audit.mjs <id> <q>`
  re-reads the terms each move actually reveals and compares them with the callout's result (DIVIDE,
  MULTIPLY: the "=" RHS; SUBTRACT: work − product = result, as polynomials; BRING DOWN: tail = landing),
  prints every move's highlighted terms, the lane each leader took, the arrows' glyph/rule hits, and
  flags any callout outside the frame or over its own step. It also prints the measured frame (both
  columns' widths and heights, the gutter, the corner, the type size), every box's rect in page points
  and what it lies over, and counts the remarks separately. All 17 of sm05a p1's moves match; no box
  covers its own step (0 px² on every beat); no leader is drawn; the two bring-down arrows cross only
  the subtraction rule. On sm05a p1 two boxes are clamped: (b) BRING DOWN, slid 46.7 pt left to stay
  inside the frame, and the (b) 0-coefficient remark, 3.4 pt left for the same edge.

### 10.2 A missing power written as 0 gets a remark

When the key writes a missing power as a 0 coefficient (`−8x³ + 0x² − 12x`, `2x² + 0x + 3`), the clip
must say so — that the 0 is deliberate, not a typo. This is a general rule for every long division
whose dividend or divisor carries a `0x` placeholder (sm05b Q11–Q13 and Practice 2 will need it).

- **Two remarks, same wording family** (teacher, 2026-11-27): one **before the division** ("Give each
  missing power a 0 coefficient"), lighting only the divisor's `0x`; and one **between the first
  MULTIPLY and its SUBTRACT** ("Add a 0 coefficient for missing power"), lighting **only the product
  row's `0x²`** (teacher, 2026-12-01: by then the divisor's `0x` is already on the page, and that step
  only refills the product). The second one used to carry a second clause ("— give each
  missing power a 0 coefficient"); the teacher trimmed it to the one sentence, so keep a remark to a
  single clause that names what to do, not the general rule. Neither remark carries a label word —
  the sentence is the whole box.
- **A remark stands alone**: no other tint, callout, bracket or leader on screen while it speaks; it is
  the only thing the frame says. Give it the same box as an operation (white, blue border) with its own
  `n / N` and, only for an ordering remark, a label (`Rearrange`). It has **no leader** — its subject
  is the tinted term.
- **Hold it for the same 3 s beat** as an operation (3.0 ± 0.15 s), entry/exit inside the beat.
- **Say what you lit.** Report the exact terms each remark highlights, so the teacher can trim one if
  the wording meant only the other.

### 10.3 A printed working revealed line by line (`reveal.js`)

Not every answer is a division. Practice 3a of sm05a is a chain of aligned rows, and its clip shows the
same rows the page used to draw, one line per beat, with the teacher's thinking beside them. The device
is `books/sm05a/media/reveal.js` + `reveal.css`; a page is thin (`guide-p3a.html`).

- **Same rows, same baselines.** Render the answer's own `t()`/`m()` steps with the reader's markup and
  metrics — `.abox` padding `4px 7px 5px`, `.ln` padding `0.06em 0.1em 0.5em`, `.ln.m` indent `0.9em`,
  12.5 px serif, `.katex` at `1.04em` — then prove it: `node tools/qa/baseline_probe.mjs sm05a p3a`
  compares every line and every KaTeX row against the reading saved in
  `reference/guides/<q>-baselines.json` and fails above 1 px. (p3a: 0.01 px.)
- **Save the reading before the page stops drawing it.** Once `printed: true` and `boxes: []` replace the
  typed answer, the reader has nothing to compare against, so `--read` must be run first.
- **A frame that starts above the block:** the panel must sit 8 pt under the question, but the reader
  draws the block at the region's top. When the two differ by 2 pt, keep the region where the rule needs
  it and draw the block at `topPt: -2` — the rows stay on the reader's baselines and only transparent
  top padding falls outside the frame.
- **Do not cover the printed frame's rules.** A region taken from an answer *area* can end a few points
  below the box's own bottom line; an opaque video over it erases the middle of that rule. Stop the
  panel just above the rule (p3a: 0.3 pt above the line at 361.0) and say so in the report.
- **Notes and cloud are set at the book's own 12.5 pt** (teacher, 2026-12-01) — the same as the working,
  not in a smaller "callout" size. The boxes grow with the type; if one would then cover the step it
  belongs to, report the geometry instead of shrinking the text.
- **Notes sit right of the working** — in one column beside the rows (p3a: aligned with the thinking
  cloud's left edge), except a note whose own group has a long "or" line: that one starts at the first
  visible row's ink + 8–12 pt. Vertically it either takes that row's top (`rowtop`, rising just enough to
  clear the next row's ink when the box is taller than the row) or, when it is taller still, puts its
  **middle on the seam** between that row and the group above it (`boundary`) so it labels both lines and
  touches neither (teacher, 2026-12-01: p3a's `solve quadratic equation`, 21.9 pt tall against a 17.9 pt
  row, sits at 243.9 with its top 131.1, its middle on the 142.2 seam, its bottom 153.0, 12 pt right of
  the row's ink 231.9 and 6.9 pt above the "or" line's ink 159.9). The audit prints the rect and the gap.
  In with their beat and out before the next unless kept to the end. A note may cover finished rows but
  never the step it belongs to: the audit reports `own` in px² against the *visible rows* (not the line's
  whole box) and requires 0.
- **The bubble** (p3a only, so far) is **a plain rectangle that hugs its text** — no cloud, no rounded
  corners (teacher, 2026-12-02, after two rejected cloud shapes: a union of circles cusps at every join, a
  smooth Bézier outline still did not read as a cloud, and a nearly-half-circle rounded rect was the last
  stop before this). A single SVG `rect` with **no rx/ry**, white fill, **pure black `#000` edge**, 3.2
  stage px ≈ 1 page px held by `vector-effect: non-scaling-stroke` (the same width after the shrink). The
  rect is drawn **half an edge inside the box**, so its ink is exactly the box. `buildCloud()` measures
  every line's ink with a `Range`, then makes the box **the union of that ink plus `CLOUD_PAD_PT` = 3.5 pt
  on every side**, and moves the node so the words keep their place on the page while the box closes in
  around them (p3a: 192.02 × 52.80 pt for the three lines, 97.00 × 20.80 pt once shrunk to the last line —
  3.50 pt of padding on all four sides in both states, nothing empty inside). Each line's top is stored
  from the same measurement, so the shrink lifts the last line into the small box exactly. The text lives
  in `.cloud-clip`. The bubble takes its full three-line size from the first line on (the next lines fill
  it; it never grows), then shrinks once (1 s) to its last line and stays. Gate:
  `node tools/qa/cloud_path_probe.mjs sm05a` — no corner radius; black 3.2 px non-scaling edge; the box is
  the ink + 2 × pad in **both** states; the ink equals the box; and the marker band of the first beat
  covers the working's first row from `f(x)` to its last term.
- **A beat may start with highlights instead of the bubble.** p3a's first beat lights the line it is
  about: a **blue marker band inside the clip** (`reveal.js` `highlight: { row, sel, pad }`, measured from
  the row's own ink so it sits on the words) and a **red band on the printed page** for words outside the
  frame (`book.json` `media[].hints` → `.media-hint`, driven by the same clip clock in `media.js`). Both
  leave with the bubble's shrink. The page band is a page-overlay element: above the paper, below the ink
  layer, hidden at rest on frame 0, and never drawn by the PDF export. `cloud: { delay: 2.0 }` holds the
  bubble back one beat so the highlights get their own beat; the working's beats then start at 9 s.
- **A reveal beat is 2.0 s** (Chief, 2026-12-01), not the 3.0 s of a division callout: there is one new
  line to read per beat and nothing moves. The audit reads the constant from `GUIDE.beat`, so a page that
  changes it changes the band too.
- **A beat may reveal one row of an aligned block** (sm05a p3b, 2026-12-02). An answer built from
  `eqSym`/`eqBlock` blocks is 11 lines but 17 rows, and the brief gives each row its own 2 s beat. Do
  **not** split the block into separate `.ln` rows: the array's tight row pitch (17.9 pt) and its aligned
  "=" columns are the page's, and a free-standing row at the reader's normal pitch (23.6 pt) both moves
  the ink and makes 17 rows too tall for the region (401 pt against 368). Instead draw the block whole and
  fade its rows: `rowSpans()` collects each column's vlist rows, a beat names `{ rows: [line], sub: k }`,
  and the line's own opacity stays 1. `baseline_probe` then still compares the 11 line boxes (p3b: 0.01 px)
  and the 17 row baselines (0.00/−0.01 px), and the audit counts **rows**, allowing two rows on one beat
  only when that beat lists two lines (p3b B1 and B17).
- **Colour bands with their own windows** (`marks`, p3b): each band is a `.mark` in the behind layer, sized
  from the ink of a `\htmlClass` span (`{ row, sel }`), from one row of a block (`{ row, sub }`) or from a
  group of lines (`{ rows: [9, 10] }`). Windows are absolute seconds (`from`/`to`); a band whose `to`
  reaches the last frame stays. The audit reports every window, checks each band covers its ink and stays
  in frame, and re-renders the last frame to prove the kept bands are still at their opacity — the check
  that a later beat did not clear them (p3b: the three B16 greens and the B17 block, all 0.40 at 36 s).
  **The colours are proved from the clip's pixels, not from the config**: one frame per band is decoded
  out of the mp4 (ffmpeg → `rgb24`) and the band's own rectangle sampled — glyph ink and bare paper
  dropped, the median compared with `255 − o(255 − c)` over white (p3b: red rgb(240,146,146) vs
  242,148,148; every green 171,214,184 vs 171,216,185, Δ 2). Ask which colour is the *divisor* and which
  the *remainder* before setting it: the teacher's logic is **divisor red, remainder green** (p3b's two
  B2 bands were the other way round first and had to be swapped, 2026-12-02). A note box's `ax + b` is
  set in the maths italic (`katex.renderToString("ax+b", { output: "html" })` at `font-size: 1em`, so
  the book's 12.5 px), and the audit reads the italic glyphs back (`"axb" in KaTeX_Math`).
- **Tight plain boxes for a label** (p3b): the same rectangle as the bubble — no radius, pure black 3.2 px
  non-scaling rule, **3.5 pt** of paper on every side, the box's ink measured from a `Range` over each
  line so a three-line note with coloured words is hugged whole. `note: { kind: "box", lines: [...] }`, one
  html string per line, `.cg`/`.cr` for the green/red words. Placement is `side: "right"` (its height
  centred on the anchor row's ink) or `side: "below"` (top 8 pt under the anchor's ink); a box that would
  leave the frame is pulled back and the shift recorded, never silently resized. The audit prints each
  box's rect, its four paddings and its lines' words with their colours.
- **A clip may carry several page bands** (p3b): `media[].hints` is a list and every entry keeps its own
  window; each `.media-hint` carries `data-hint="k"` so `tools/qa/hint_probe.mjs` walks them all. The band
  must stop before the panel's top row (p3b: bottom 431.2, panel 439.5 — 8.3 pt) and before the printed
  full stop (the words to 357.3, the band to 358.0, the stop at 359.0).
- **The panel's top is a rule, and it can force the region down.** `guide_check` requires
  `region[1] >= (question font-box bottom) + 8`; p3b's question box ends at 431.2, so the region had to move
  437 → **439.5** (8.83 pt under the ink 430.67) and the block is drawn at `topPt: -2.5` to keep the page's
  baselines. Do this before rendering: the clip's `topPt` and the region are one decision.
- **The audit** (`tools/qa/guide_audit.mjs`) branches on `GUIDE.device === "reveal"` and checks: every
  line revealed exactly once in order (or every row, when the stage turns on rows), every beat at the
  stated constant, notes in and out with their beat, the cloud's line spacing and its one shrink, zero
  own-overlap, nothing off-frame, the bands and their kept windows, each tight box's 3.5 pt, and the 8 pt
  clearance from the question's ink. Its question-ink table is keyed by question id — add a new question
  there, or the clearance check silently compares against `undefined`.

### 10.4 Notes that arrive a line at a time, and a box the page keeps (sm05b p1, 2026-12-03)

The teacher's second round on Practice 1 added thinking *inside* the clip and one answer the page holds
in a box. Five devices came out of it; each is a `reveal.js` / `media.js` option, so the next clip gets
them without new code.

1. **A textbox may be kept to the last frame, and then it must clear every later row.** `note: { keep:
   true }` keeps it; the audit measures such a box against **all** rows whose row the stage has not
   retired (sm05b p1: "over nothing — 0 px²"), not only the rows on screen when it arrived —
   `b.overAllPx`, printed next to the beat. On p1 the three-line box lands at B7 beside `f(x) = …` while
   the division and the conclusion lines are still to come, so the "visible at that beat" test alone
   would have passed a box sitting on the division. The retired part (a) rows are excluded on purpose:
   they are gone by then, and the box legitimately stands over their space.
2. **A box that arrives a line at a time** (`note.linesAt: [beat, beat, beat]`): every line has its own
   place in the flow, so the rectangle **grows downward** as the next line lands and is always closed
   under the last line on show — `hAt[k]` holds the height that contains lines 0..k, and `sizeTightBox`
   redraws the SVG so the 3.2 px rule is the same weight at every height. p1: 21.7 → 37.9 → 54.1 pt tall
   at 14.1 / 16.1 s (line 1 comes with the box), 3.5 pt of paper on all four sides at the end. The box's
   own opacity comes from its beat; only lines 1..n fade in on `linesAt`.
   **`linesAt` holds beat INDICES, zero-based, and they are read as `part.plan[beat].start`.** The box
   sits in some beat `i` of the `beats` array, so its own beat is `i` — not `i + 1`. p1 was written
   `linesAt: [7, 8, 9]` while its box sat at index 6, and because only lines `k ≥ 1` use `grow[k]`, the
   **third line landed at beat 9 — the same beat as `By long division,`** (teacher caught it, round 8).
   `[6, 7, 8]` puts line 1 with the box, line 2 one beat later, line 3 two beats later, and the division's
   title keeps its own beat. The tell is in `guide_audit`: it prints `lines at …` per line, and line 3's
   time must be **earlier** than the next content beat. Check the fault on every clip that has a
   multi-line note beside a later text row — p2 was already right (`linesAt: [6, 7, 8]` at index 6).
3. **A band may light a line inside a note** — `marks[]` takes `find: "#box-7 .nbl:nth-child(2)"`, a
   selector into the stage, measured **after** `placeNotes()` (a band measured before the note moved
   lands on the wrong line). The band goes in the `front` layer with the notes and multiplies under the
   words: the paper inside the box turns green, the type stays black, the 3.2 px rule stays black. Do not
   put it in the `behind` layer — the box's white fill hides it.
4. **A band on a row of a long division must exclude the rule.** The dividend's rule is drawn by the
   quotient's own line (`ruleOver` lifts it to the bracket's tip), so `{ row, sub: 0 }` measured 24.75 →
   207.64 pt — the quotient plus the whole rule across empty paper. `{ row: 8, sub: 0, exclude:
   ".overline" }` re-measures the band without the rule wrapper and leaves the quotient's own ink
   (114.37 → 208.63). Excluding it also drops KaTeX's **phantom wrappers**, which are wide boxes whose
   glyphs are hidden inside them: `ownText()` (the atom's own text nodes) decides what really paints.
5. **A page overlay the page keeps may be boxed** (`media[].texts[].box` → `.media-text.boxed`): a plain
   **1 pt** black rule, `padding: 3.5px 4px`, no fill, `line-height: 2`. The line box is not the content
   box here — KaTeX's `\underline` is 2 em tall, and at the reader's 1.32 the underline hangs 2.9 pt
   **out of the box**; setting the line box to the content's own height puts every side inside (paper
   inside 5 / 5.5 / 4.44 / 4.5 pt). Its `at` is the **border box**, so the words sit 4.5 pt in. Place it
   from the printed ink, not from the old text origin: p1's box is at 170.0, 108.5 pt — **6.0 pt** right
   of `(a) Find the value of k.`'s ink (164.00), **3.84 pt** under the polynomial's ink above (104.66)
   and **4.40 pt** above the panel (146.9). A colour band can then light the whole box: the band is the
   border box **+ 1.5 pt** and shows through the box's transparent inside (168.5, 107.0 → 229.7, 144.0).
6. **A highlight beat may leave the panel empty.** p1's B6 (10–12 s) adds nothing to the frame: the two
   pale bands on the page are the whole beat, and the clip really is white there. Say so in the stills
   (`t = 11` is white on purpose), and do not "fix" it by moving a row into that beat.
7. **`hint_probe` must re-set the clip to 0 before every band.** A clip with two bands used to read the
   second one after the first one's seeks, so "hidden at rest" failed on a correct book: the probe now
   pauses and seeks to 0 (`resat()`) before each band and each overlay text, and it also checks a boxed
   text's rule (1 pt, black), its four inside paddings, that no band leaves the box unpainted, and that
   the box's own edge stays above the panel.
8. **Reader stills of a guide panel are composited.** Headless Chrome never paints a `<video>` into a
   screenshot (only the first frame is ever decoded, and `drawImage` from the element yields white), so
   `tools/qa/media_still.mjs` cuts the page crop from the live reader and
   `tools/qa/compose_reader.py` pastes the frame ffmpeg decodes out of the mp4 into the panel's
   rectangle, restoring the play button's own pixels over it. A still of the printed page alone (bands,
   boxed answer) needs no compositing.

### 10.5 The idle panel is blank because the clip is invisible, not because it is covered

The curtain (`.media-curtain`, a white sibling over the video) was verified white in headless Chrome
on all five clips — and the teacher still saw `(a)` + `∵ f(x) is divisible by x − 1.` on an unplayed
panel (2026-12-03). The poster is the clip's own first frame, so any failure of the cover shows the
answer's opening line. **A white sibling cannot be trusted against a video element**: a browser may
promote `<video>` to its own compositing layer and paint it over a sibling div whatever the z-index
says, and that is invisible to a headless probe (a real GPU path differs from the software path).

The rule: **the clip itself must be invisible until the panel is started.**

- `media.js` sets `video.style.visibility = "hidden"` at creation and clears it inside `lift()` (the
  same call that adds `.media-started` on the first play or seek); `styles.css` repeats it as
  `.media:not(.media-started) video { visibility: hidden; }`. Inline wins over a stale stylesheet, and
  the CSS wins over a stale script, so either one is enough.
- `visibility` is not affected by layer order, by `z-index`, or by `mix-blend-mode`; it also hides the
  poster, which a `background`/`::before` cover would not.
- Keep the curtain anyway: it is what the ink sits on before the first play, and what the print
  stylesheet hides.
- The probe must ask the *computed visibility*, not just count pixels: `guide_check` now checks the
  video is `hidden` at rest and `visible` after the first play, beside the painted-pixel count
  (**0 non-white px** of the whole panel on all six clips). A pixel count alone passed while the
  teacher's browser was showing the poster — a green probe is not a proof when the failure is
  paint-order.

### 10.6 Colour the ink, not the paper; and keep a clip's note off the controls

The teacher's third round on sm05b p1 (2026-12-03) took the colour out of the bands and put it into the
letters: "改成文字顏色…只改顏色，位置、字級、行距一律不變".

- **A colour that belongs to the working is the ink's colour** (`spec.recolors`), not a band behind it.
  A band is a *highlight* — a moment, a pointer, something that comes and goes; the colour of an object
  (the divisor is red, the dividend blue, the quotient green) belongs to the glyphs and stays. Recolouring
  also cannot move anything: `baseline_probe` on sm05b p1 read 0.01 / 0.10 px before and after, and the
  row's ink width (181.09 pt) did not change. The colour is interpolated frame by frame from the ink's own
  colour (`.katex` is `#111`), so `render(t)` stays a pure function of the clip's clock and a seek lands
  where a play would.
- **Name the row as well as the rectangle.** `{ row: 8, rect: [...] }` recolours the leaf atoms of that
  row lying inside the rectangle. A rectangle alone is not enough: two rows can share one rectangle of the
  frame — sm05b p1's retired part (a) sits at exactly the height of part (b)'s division — and the first
  run painted `k = -41`'s `k` blue. Measure the selection (`tools/qa/stage_info.mjs --recolors` prints the
  atoms and their text) before rendering; the text read back (`"x3−2x2−41x+42"`, `"x−1"`, `"x2−x−42"`)
  is the proof the right words were caught.
- **A bracket, a rule and a division sign are not text atoms** and stay black (sm05b p1's `)` and the
  dividend's rule). That is correct: they are structure, not the object being named.
- **Highlight with pale yellow only when something is about to be used**: sm05b p1 lights the whole
  bracket (`x² − x − 42`) and the note that says "don't forget to factorize completely", for one beat,
  and clears both before the last step. The bracket's band goes in the **behind** layer, so the three
  term colours underneath keep their own colours and only the paper turns yellow; the note's band goes in
  the **front** layer with `mix-blend-mode: multiply`, so the box's white paper turns yellow while its
  green words and black rule stay (they darken slightly — that is what a highlighter does).
- **A note inside a clip can land on the reader's scrubber, and only pixels can prove it doesn't.** The
  scrubber is a reader element and the note is video, so there is no pair of DOM rects to compare: map
  both to page points, then measure the *painted* extents on a composited still
  (`tools/qa/note_scrub_probe.py`; sm05b p1: box 290.83, 320.56 → 473.33, 341.39, bar 425.00, 276.11 →
  530.83, 288.89, intersection **0.00 pt²**, gap **31.67 pt**). The still must restore the bar's own
  pixels over the composited frame — the paste covers the whole panel and used to erase the scrubber, so
  a probe that "measures the bar" on an unrestored still measures nothing.
- **A coloured 12.5 px glyph loses chroma to the clip's 4:2:0 subsampling.** The stage is exact
  (`#e00000`, `#2f6fd0`, `#2e9e4f` in the DOM), but the decoded glyph cores read rgb(164,12,13),
  rgb(48,97,171), rgb(54,135,78) — still the right hue, Δ 23–60. Big areas keep their tint (the pale
  bands read Δ 2). So `guide_audit` gates a recolour on the **dominant channel** matching the book's
  colour, and fails only a Δ the encoding cannot explain (> 80) — do not tighten that to the bands'
  Δ 25 or every correct clip fails.
- **Name the spans in a copy of the tex, never in `solutions.js`.** `\htmlClass{mk-bracket}{(…)}` and the
  three inner spans are built on the stage's own clone; the row's ink width proves the grouping moved
  nothing.
- **`guide_audit`'s tint classifier must know every colour the book uses.** It knew green, red and
  yellow, so a correct blue band was reported as "other" and failed the run; blue is now one of the
  branches. Add the branch with the colour.

### 10.7 When a beat is cut, and what counts as one object (sm05b p1, fourth round)

The teacher's fourth round (2026-12-03) deleted a beat, corrected a misreading and re-drew one row's colours.

- **A beat that only lights the printed page can be cut whole.** sm05b p1's B6 (pale yellow on the printed
  polynomial and on the boxed `k = -41`) was a beat with no row and two `media[].hints` bands. Cutting it
  means: remove the `beats` entry, remove the `hints` entries, and shift **every** absolute time in the
  stage after it by one beat (the recolours' `from`, the `marks` window, the `notes`' implicit
  `start + 0.12 … start + BEAT − 0.34`). `book.json` page overlays keep their own absolute times on purpose
  (`texts[0].from` stayed 8.0: the box still lands with B5). Verify with `stage_info.mjs`: duration falls
  32 → 30 s, the beat count 15 → 14, and each `from` moved by exactly −2.
- **A time the teacher quotes may come from the previous cut.** He wrote "fade out 27.0 s 前後" for a
  timeline that now fades at 25.36–25.66 s — he was reading the old 15-beat clip. Recompute the window from
  the beat grid instead of pasting his number, and say in the report which window the new cut actually has.
- **One object, one span.** "`x² − x − 42` is not coloured term by term — the whole bracket is green"
  means one `\htmlClass{mk-bracket}{(x^{2}-x-42)}` and one recolour (`sel: ".mk-bracket"`, 1 element),
  not three term spans. Same for `f(x)` and `(x - 1)`: each names one thing, and the parens go with it.
  Keep the class name the band already finds the object by, so the pale-yellow band and the ink colour
  name the same span.
- **A band over a note box is the book's choice, not a rule.** v91–v93 lit the box in the front layer; the
  teacher dropped that band and kept only the one on the bracket. `hint_probe` therefore *reports* whether
  a box is lit and fails only a band that crosses the box **partially** (a lit corner is always a bug).
  When the answer to "do you want this band?" is "keep it", keep it and report the rect — do not remove
  what was not asked to be removed.

### 10.8 Turning a second answer into a clip (sm05b p2, 2026-12-03)

Practice 2 was the book's other scrolling frame (96 pt too tall). It became a clip the same way p1 did,
and the round left six rules.

- **Read the reader's baselines BEFORE `printed: true`.** The typed answer is the only ruler the stage
  can be checked against, and once `book.json` carries the clip's `media` entry the reader draws the
  panel instead of the answer. So: copy `solutions.js` and `book.json` aside, put the typed `boxes`
  back and take the `media` entry out, run `baseline_probe <id> <q> --read` (it writes
  `reference/guides/<q>-baselines.json`), then restore both files. Doing it in the other order leaves
  nothing to compare and the check degrades to "the stage looks right".
- **A block the reader set as one row stays one row, and its rows are revealed with `sub`.** Splitting
  sm05b p2's ∵ block into separate `.ln` rows (`EQCOLSPLIT`) gives the same picture but shifts every
  later row index, so the stage no longer lines up with the reader and `baseline_probe` can only
  compare a prefix. `beats: [{ rows: [1], sub: 0 }, { rows: [1], sub: 1 }]` reveals the two rows of
  the one line and keeps the indices (p2: rows 0-2 match the reader to **0.01 px**).
- **`EQCOLSPLIT`'s `width` is the widest LEFT column, not the substitution.** p1 passed the
  substitution because one of its rows has the substitution as its left side; p2's rows are `f(1)` /
  `f(-1)`, so passing the substitution made every row a 460 pt phantom-the-width-of-the-polynomial
  and ate the frame. Pass `f(-1)` and each row is its real ~340 pt.
- **A retired row that holds an aligned block is judged on its rows.** The container stays at opacity
  1 by design and each row fades on its own, so a check that reads the `.ln`'s opacity calls a fully
  faded block "still visible". `guide_audit` now takes the brightest `.mtr`-row of a `.mtable` line.
- **A note for one row of a block anchors to the whole row.** `anchor: { row, sub }` measures that
  cell's own box, not the row's, and the box lands on top of the block; anchor to the row, nudge with
  `dy` (p2: −7.3, and +8.8 → +8.1 when that box gained a second line — see §10.10), and keep the box
  right of the block's widest ink so no overlap is even possible.
- **A pinned region under 8 pt is recorded per question.** p2's frame top is 6.00 pt under the last
  question glyph, like p1's 6.57 pt: both are in `guide_audit`'s and `guide_check`'s floor maps. The
  number to report is the gap, and what makes it safe is that the first ink inside the panel is
  10.75 pt under the question.
- **Hanging a three-line conclusion**: `\phantom{\therefore\;}\mathrel{=} …` puts the continuation's
  `=` on the first term after `∴` (p2: the `=` starts at 246.8 pt, the `5` at 246.9); a bare
  `\phantom{\therefore}` leaves it 3.5 pt left of the term.
- **A finished panel may leave exactly one strip for the scrubber.** p2's content ends at 137.6 pt on
  the right and the panel is 202.2 pt tall (§10.9 took 1.3 pt off it); the only 120 × 14 clear band
  is the bottom right, so
  `media[].scrub` moved to (352, 176) — and `guide_check` proves the bar still paints (track and
  thumb) whatever is behind it.

### 10.9 The panel's edges, and what a page overlay can and cannot reach (sm05b p2, sixth round)

- **A panel's bottom edge must clear the printed frame's own rule.** p2's region stopped at 604.1 and
  the video (up to 604.1) covered the rule, which is one pixel row at **603.65 pt** in
  `pages/p03.jpg` (1786 px for 595.32 pt = 3.000 px/pt). Find the rule first (`Page` rows whose dark
  count spans the frame's width), then stop the region **0.5–0.9 pt above its top edge** and prove the
  fix on the reader's own pixels: a continuous dark run along the rule's row, no gap (p2: **1729 px in
  one run** from 65.83 to 546; before: **0 px**) — `tools/qa/rule_still_probe.py <still> <crop>` does
  that count, and `tools/qa/band_tint_probe.py <still> <crop> <box>` reports the tint a band actually
  paints (p2's pale blue reads rgb(194,223,247), exactly its value over white).
- **H.264 wants even dimensions.** A 675 px tall stage dies in libx264 ("Could not open encoder
  before EOF"); nothing is written and the error text points at ffmpeg, not at the height. 480 pt of
  page is 1600 px, so the even height that keeps the aspect exact is **674 px = 202.2 pt**; the region
  follows (602.8, not the 603.2 asked for) and the 0.4 pt difference is reported, not hidden.
- **The page overlay paints UNDER the panel.** `.media-text` and `.media-hint` live in the sheet's
  `.overlay`, which is an earlier layer than the panel's own: a text at x inside the panel and y below
  its top edge is simply invisible (p2's `f(x)` at page 72,402 never painted — DOM opacity 1,
  visibility visible, no pixels). So a page overlay can only live on the paper **above** the panel;
  when the paper is thinner than the type (p2: 6.0 pt between the printed ink 394.6 and the panel
  400.6, against 14 pt for a 12.5 px word), put it **beside** on the same baseline and say the number.
  Drawing over the panel would be an engine change and needs the teacher's approval.
- **A band with no `fade` stays to the last frame.** `hint_probe` used to demand every band be gone
  after its fade; now a band without `fade` is checked as *kept* (still painted at the last frame) and
  a band with one as *gone*. Say which the book asks for.
- **A note longer than the room beside its row goes in two lines.** p2's instruction is 304 pt on one
  line against 266 pt of room; as two lines (190.8 pt) it fits in the free column. It still lives one
  beat — about 1 s fully opaque at 12.5 px — so a long sentence is read on pause; keep the wording
  short or ask for a longer window. **Where it goes is the teacher's call, and the room beside row 0
  may be shorter than the box**: on p2 (seventh round) the instruction had to stand right of
  `Let f(x) = …`, where the paper down to the `f(1)` row is 31.55 pt against a 36.6 pt box. See §10.10.
- **Two notes on one row of an aligned block: the numbers decide.** `factor theorem` could not stand
  beside `f(−1) = 0` because `try x = −1` already holds that row's right-hand column (57.9 + 8 + 80.1
  pt from 360.5 would run past the 480 pt frame), so it stands beside `∴ x + 1 is a factor of f(x).`
  — the conclusion the theorem explains.

### 10.10 A note taller than the paper beside its row, and whose colour a bracket wears (sm05b p2, seventh)

- **`over` is measured against the rows ON SCREEN in that beat, not against the whole frame.**
  `reveal.js` skips rows that are still hidden and rows a `hide` has already retired, so a note may
  stand over paper that a **later** beat will write on, as long as no frame holds both. p2's
  instruction (B1, 0.12–1.66 s) hangs 5.05 pt into the band `f(1)` takes at 2.0 s, and the audit
  correctly prints `over nothing`. Report that number and the two times — do **not** claim the box
  clears the row it will never share a frame with, and do not move the row to make the gap look better
  (row positions are fixed by `baseline_probe`'s fixture).
- **The frame's own margin is 2 px, not 2 pt.** `placeNotes` clamps `top < 2 → top = 2` in **stage
  px**; at 3.333 px/pt that is **0.6 pt** of paper, so a box pinned to the top of a tall frame sits
  0.6 pt from the edge. When the layout squeezes, that clamp is where the box ends up — say so in the
  comment instead of leaving it to look accidental.
- **A taller note keeps the `dy` that centred the shorter one at its row.** `side: "right"` centres
  the box on the row's whole ink; on an aligned block the row you name is one sub-row, so `dy` is what
  puts the box beside **that** line. Adding a line changes the height, so recompute `dy` from the
  sub-row's ink centre (`try x = −1` at 1 line used 8.8, at 2 lines 8.1) — and never anchor `sub`
  when the box must clear the whole block: p2's sub-row ink is only the `f(−1)` atoms 52.8 pt in.
- **A bracket that IS the quotient wears the quotient's colour.** p2's `(5x² + 5x − 30)` came out of
  the division as the quotient, so it is green `#2e9e4f` like the quotient above it, even though its
  neighbour `(x + 1)` is the red divisor; the factored polynomial on the first line stays blue because
  that line is the dividend. One object, one colour — decide it from where the factor came from, and
  report the pixel proof (green reads rgb(48,140,77) against rgb(46,158,79), Δ 18 under 4:2:0).

### 10.11 A clip taller than the answer region, and the two pointers a stage may draw (sm05b q8, 2026-12-08)

Q8's answer is **349.5 pt of 12 rows** inside a **245.7 pt** printed region. The page had always shown
it by opening paper under the region (`space: 115`), so the clip's panel is the **answer area** —
region ∪ that space — and nothing printed moves. Five rules came out of it.

- **A panel may be the answer AREA, not the region.** When `region_height + space ≥ the answer`, the
  panel's rect is `[x0, y0, x1, y1 + space]` and `media[].region` carries it; `layout.json`, the page
  image, the overrides and `space` stay exactly as they were. The reader still cuts the page at the
  region's own bottom edge, so the printed folio keeps its place (q8: 782 + 115 = **901**, the panel
  ends at **897.0**, 4.0 pt above it) and the page renders exactly as it did with the typed answer.
  `guide_check` pairs a panel by `SAMEREGION(media.region, q.region)` **or** by
  `SAMEREGION(media.region, region ∪ space)` when the question has `space > 0`, and says which of the
  two it found; its aspect, "no page text under the panel" and button checks then follow the panel's
  own rect. A panel of this kind is only honest when the extra paper is **blank** — measure it.
- **The video height must still be an even number of pixels** (§10.9). 360.7 pt × 3.3333 = 1202.3 px,
  so the clip is 1202 px tall and the video is 0.03 % short of the box — inside `guide_check`'s
  0.3 % window, and invisible. Do not "fix" it by moving the panel's bottom edge off `region ∪ space`:
  the pairing is exact to 0.01 pt.
- **Two devices are allowed on a declared stage: a rule under a row, and a leader arrow.** The book
  otherwise draws none (`leaders()` must stay empty, and `guide_audit` still fails on it). Declare them
  as `spec.underlines` / `spec.arrows`; both live in the `front` layer and follow the clock like a
  band. The checks that keep them honest: a rule must sit **0.5–3 pt under its own row's ink** and span
  it (±1 pt); an arrow must start **3–12 pt** off its row's ink, point forward, stay in the frame, and
  **cross no other row's ink** — the audit walks the segment against every sub-row's ink, which is how
  q8's second arrow was found to need the box 28 pt right of `Let f(x)`'s tail.
- **A highlight on a right-aligned row lights the WORDS, not the row.** `f(−1) = 0` and `f(−5) = 0`
  are the *value* column of an array whose left column is the widest substitution, so the row's ink runs
  from `∴` at 25.2 to the statement at 257.1..326.7 with **224 pt of empty paper** between them. A band
  on the whole row was 341.7 pt of blue with nothing in it (teacher: highlight the words). Use a
  hand-placed `rect` measured off the row's own glyph runs plus ~1.5 pt: q8's are
  **255.60, 78.13, 72.60 × 17.39** and **246.90, 163.50, 72.60 × 17.39**. `guide_audit` prints such a
  band as `(hand-placed)` and proves its tint from the clip's pixels like any other.
- **A band that must stay needs `keep: true`, not `to: duration`.** A band whose window ends at the
  duration has already started its 0.3 s fade at `duration − 0.05`, so the audit's "kept to the last
  frame" check reads 0.14 instead of 0.55 and fails it. `marks` accepts `keep`, which pushes the
  window 5 s past the end so the fade never runs.

**Second round (same day): a substitution beat, and a plain word with no box.** The teacher wanted each
substitution set up — the polynomial lit, `sub −1` over its tail, then the substitution row's LHS lit,
all of it gone before the next row. Three rules came out of it.

- **"A highlight does not fade" is the default; a stage may declare an exception, and only a declared
  one is checked.** q8's four yellow bands carry `sub: true` and end at 15.75 / 25.75 s — **0.25 s
  before the row after the substitution** (16.0 / 26.0), proved by **0 tinted px** in their rects at
  16.15 / 26.15 s. The flag matters: `guide_audit` holds only flagged bands to that window, because
  p3b has a pale-yellow band that legitimately ends on the next beat. When a band ends early, say what
  it may hold through — q8's row-2 band holds while its substitution row lands (one new row), the LHS
  bands hold through none.
- **A hand-placed band can be cut to the words it is about.** `f(−1) = 0`'s LHS band stops **15.77 pt
  short of the `=`** (307.37) and `f(−5)`'s **15.81 pt** short (298.70): the audit reads the row's own
  `.mrel` `=` atom and fails a band that reaches it. Set the right edge from the last glyph of the LHS
  (+0.8 pt), not from the row's box.
- **A word can stand on the frame with no box at all — but q8's two were withdrawn the same day.**
  `spec.texts` (`.plain`: the book's 12.5 pt type, line box 0.8 em = 10 pt, placed by hand in frame
  points) drew `sub −1` / `sub −5` over `−17x − 10` in v100; the teacher had **both removed in v101**,
  keeping only the bands, and the path was deleted from `reveal.js`/`reveal.css`/the two QA tools. Recorded
  here so it is not reinvented silently: it only ever fitted because there was no paper for a box — the
  arrow leaving row 0 crosses exactly that space, so the word had to sit in the wedge **under the shaft**
  (**0.99 pt** under the arrow, **2.73 pt** above the row's ink, as far right as the arrow's slope allowed),
  and its glyphs had to be measured out of the clip (31.5 × 9.0 pt, inside the line box by
  L0.7 / T0.2 / R1.88 / B1.1 pt) because the line box alone would have flattered the clearance. If a label
  is ever asked for again, that geometry is the constraint to report **before** drawing it.

### 10.12 Default animation timing & question-highlight fade-in (teacher rules, 2026-12-10)

Three standing rules apply by default to all `reveal.js` teaching animations across the series:

- **Single-frame textbox or highlight steps run 3.0 s** (`noteBeat: 3.0`, with highlight-only beats flagged `hl: true`). Plain algebra/text steps stay **2.0 s**.
- **Multi-frame textboxes run 2.0 s per frame.** Any textbox that stays on screen for more than one beat (`keep: true`, `hold > 1`, or a growing `linesAt` box and each of its line-reveal beats) keeps **2.0 s** per frame rather than 3.0 s, since total on-screen time across frames is already ≥ 4–6 s.
- **Printed-question highlights fade in smoothly.** `engine/viewer/media.js` `paintHints()` eases opacity in with a cubic ease-out (`fadeIn: 0.35` default; `0.30` when synchronised with a clip highlight entering on the same beat) instead of snapping instantly.



