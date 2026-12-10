/**
 * A printed working revealed line by line, with the teacher's thinking beside it
 * (p3a). The rows are the page's own steps: the same .abox / .ln markup and the
 * same 12.5 px serif as engine/styles.css, so every line lands on the reader's
 * baseline (tools/qa/baseline_probe.mjs checks it to 1 px).
 *
 *   import { boot } from "./reveal.js";
 *   boot({ id, region: [w, h], at: [x, y], width, height, topPt, leftPt,
 *          beat, steps, beats: [{ rows, note }], cloud });
 *
 * `beats` is the working in the order the pen makes it: each beat reveals one or
 * more rows and may bring a note with it. A note appears with its beat and leaves
 * before the next one, unless `keep` is set. `cloud` is the thinking bubble that
 * grows beside the first row, one line per beat, then shrinks to its last line and
 * stays to the end.
 *
 * Nothing here draws a leader: the notes sit right of their own step and clear of
 * its ink, and the thinking cloud is the only pointer to the turn of thought.
 */
const K = () => window.katex;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - x) ** 3;
const step = (t, at, dur = 0.3) => ease(clamp01((t - at) / dur));
const NEVER = Infinity;
const ALWAYS = -1e7;

/** The note's left edge: this far right of the ink it belongs to. */
const SIDE_GAP_PT = 12;
/** Clearing the widest ink of the working (the "or" row of the last group). */
const CLEAR_GAP_PT = 10;
/** Typography. The notes and the cloud are set in the book's own 12.5 pt type
    (teacher, 2026-12-01), the same as the working; these are page points, scaled
    by PT like the working itself. */
const TYPE_PT = 12.5;
const CLOUD_LINE_PT = TYPE_PT * 1.28;
const CLOUD_PAD_T = 20;
const CLOUD_PAD_B = 12;
const CLOUD_PAD_X = 10;
/** The cloud's left edge: this far right of the first row's ink. */
const CLOUD_GAP_PT = 16;

export function boot(spec) {
  const WIDTH = spec.width;
  const HEIGHT = spec.height;
  const FPS = 30;
  const REGION_PT = { w: spec.region[0], h: spec.region[1] };
  const REGION_AT = spec.at;
  /** The reader sets the block at the region's top-left; a frame that starts
      higher than the block's own top padding says so with a negative topPt. */
  const TOP_PT = spec.topPt || 0;
  const LEFT_PT = spec.leftPt || 0;
  const PT = WIDTH / REGION_PT.w;
  const BEAT = spec.beat ?? 2.0;
  const NOTE_BEAT = spec.noteBeat ?? BEAT;
  const TAIL = spec.tail ?? 2.2;
  const isMultiFrameBox = (b) => !!(b.note && b.note.kind === "box" && (b.note.keep || (b.note.hold || 1) > 1 || (b.note.linesAt && b.note.linesAt.length > 1)));
  const isSingleFrameBox = (b) => !!(b.note && b.note.kind === "box" && !isMultiFrameBox(b));
  const beatDur = (b) => b.dur ?? (isSingleFrameBox(b) || b.hl ? NOTE_BEAT : BEAT);
  const beatDurs = spec.beats.map(beatDur);
  /* The clock, known before anything is measured. With a cloud, beat 1 carries the
     bubble's first line and the next line is a beat away; the last line holds one
     beat, then the bubble shrinks (1 s) and the working carries on. */
  const CLOUD_DIR = spec.cloud ? (spec.cloud.lineDur ?? BEAT) : 0;
  /* The bubble may start a beat or two after row 1, when the first beat has
     other work to do (p3a: the highlights, teacher 2026-12-02). */
  const CLOUD_DELAY = spec.cloud ? (spec.cloud.delay ?? 0) : 0;
  const CLOUD_END = spec.cloud ? CLOUD_DELAY + spec.cloud.lines.length * CLOUD_DIR + 1.0 : beatDurs[0];
  const DUR = CLOUD_END + beatDurs.slice(1).reduce((a, d) => a + d, 0) + TAIL;

  const stage = document.getElementById("stage");
  const camera = el("div", "");
  camera.id = "camera";
  const scene = el("div", "scene");
  const behind = el("div", "layer behind");
  const front = el("div", "layer front");
  const area = el("div", "area");
  scene.append(behind, area, front);
  camera.append(scene);
  stage.append(camera);

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /** A rect in stage px -> page points inside the frame. */
  const rectPt = (r) => (r ? {
    left: +(r.left / PT).toFixed(2), top: +(r.top / PT).toFixed(2),
    right: +(r.right / PT).toFixed(2), bottom: +(r.bottom / PT).toFixed(2),
    w: +((r.right - r.left) / PT).toFixed(2), h: +((r.bottom - r.top) / PT).toFixed(2),
  } : null);

  function el(tag, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  /** A t() step: plain text with $…$ set by KaTeX, as the reader does. */
  function inlineHTML(tex) {
    const out = [];
    let i = 0;
    while (i < tex.length) {
      const a = tex.indexOf("$", i);
      if (a < 0) { out.push(esc(tex.slice(i))); break; }
      const b = tex.indexOf("$", a + 1);
      if (b < 0) { out.push(esc(tex.slice(i))); break; }
      out.push(esc(tex.slice(i, a)));
      out.push(K().renderToString(tex.slice(a + 1, b), { throwOnError: false, displayMode: false, trust: () => true }));
      i = b + 1;
    }
    return out.join("");
  }

  /* ------------------------------------------------------------- the working --- */
  const box = el("div", "abox");
  box.id = "abox";
  box.innerHTML = spec.steps.steps
    .map((s) => {
      if (s.m != null) {
        return `<div class="ln m"><span class="lx">${K().renderToString(`\\displaystyle ${s.m}`, { throwOnError: false, displayMode: false, trust: () => true })}</span></div>`;
      }
      if (s.t != null) return `<div class="ln t"><span class="lx">${inlineHTML(s.t)}</span></div>`;
      if (s.h != null) return `<div class="ln hd">${inlineHTML(s.h)}</div>`;
      return "";
    })
    .join("");
  area.append(box);
  const rows = [...box.querySelectorAll(".ln")];

  /* --------------------------------------------------------------- the units --- */
  /** The rows inside one line. An aligned array draws each of its rows as a child
      of the column's vlist, and each carries its own strut (the phantom that sets
      the row's height). A line with a one-row array, or with no array at all, is a
      single row. p3b reveals the rows of its four aligned blocks one at a time, so
      the unit of a beat is a row — but the line keeps the page's own geometry,
      because the block is drawn whole and only the rows' opacity changes. */
  function rowSpans(ln) {
    const table = ln.querySelector(".mtable");
    if (!table) return null;
    const cols = [...table.children].filter((c) => /^col-align-/.test(String(c.className || "")));
    const per = cols.map((col) => {
      const vlist = col.querySelector(".vlist-t > .vlist-r > .vlist") || col.querySelector(".vlist");
      return vlist ? [...vlist.children].filter((ch) => ch.querySelector(":scope > .pstrut")) : [];
    });
    const n = Math.max(0, ...per.map((c) => c.length));
    if (n < 2) return null;
    return [...Array(n).keys()].map((k) => per.map((c) => c[k]).filter(Boolean));
  }

  const units = [];
  rows.forEach((ln, i) => {
    const spans = rowSpans(ln);
    if (spans) spans.forEach((sp, k) => units.push({ line: i, sub: k, spans: sp, index: units.length }));
    else units.push({ line: i, sub: null, spans: null, index: units.length });
  });
  for (const u of units) if (u.spans) for (const s of u.spans) s.style.opacity = "0";

  /** The units a beat turns on: the named rows, or every row of the line. */
  function unitsOf(b) {
    const out = [];
    for (const line of b.rows) {
      for (const u of units) {
        if (u.line !== line) continue;
        if (b.sub != null && u.sub !== b.sub) continue;
        out.push(u.index);
      }
    }
    return out;
  }

  /* ---------------------------------------------------------------- geometry --- */
  /** A row's ink band: its line box without the padding .ln adds for the review
      underline (0.06em above, 0.5em below) and for the box's right edge. The
      layout box is what the reader itself measures against, so a note placed
      right of this can never sit on a glyph. */
  function inkOf(node) {
    const r = node.getBoundingClientRect();
    const cs = getComputedStyle(node);
    const px = (v) => parseFloat(v) * PT;
    return {
      top: r.top + px(cs.paddingTop),
      bottom: r.bottom - px(cs.paddingBottom),
      left: r.left,
      right: r.right - px(cs.paddingRight),
    };
  }

  /** The visual rows inside one line, from its visible atoms: the array's rows
      share a y band, and KaTeX draws a phantom (and its \smash padding) with
      visibility hidden, so it contributes nothing. Each band is trimmed to the
      ink, because an atom's box carries the strut's padding. */
  function inkBands(node, skipSel) {
    const hidden = (n, stop) => {
      for (let p = n; p && p !== stop; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.visibility === "hidden" || /rgba\(0, 0, 0, 0\)|transparent/.test(cs.color)) return true;
      }
      return false;
    };
    const isAtom = (n) => /^m(ord|bin|rel|open|close|op|inner|frac|sqrt|punct|delim)/.test(String(n.className || ""));
    const textOf = (n) => n.textContent.replace(/[\s\u200b\u200c\u200d\ufeff]/g, "");
    /* The text an atom sets itself, not the text of its children: a phantom is a
       box whose glyphs are hidden inside it, and with `skipSel` set that box must
       not stand in for ink it never paints. */
    const ownText = (n) => [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.data).join("").replace(/[\s\u200b\u200c\u200d\ufeff]/g, "");
    const rects = [];
    for (const n of node.querySelectorAll("*")) {
      if (!isAtom(n) || hidden(n, node)) continue;
      /* A rule drawn by a wrapper is not part of the words it sits in: sm05b p1's
         division carries the dividend's rule on the quotient's own line, and a
         band on the quotient must not reach across that rule. */
      if (skipSel && n.closest(skipSel)) continue;
      if ([...n.querySelectorAll("*")].some((k) => isAtom(k) && !hidden(k, node) && textOf(k))) continue;
      if (skipSel && !ownText(n)) continue;
      if (!textOf(n)) continue;
      const r = n.getBoundingClientRect();
      if (r.width < 0.2 || r.height < 0.2) continue;
      rects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    const bands = [];
    for (const r of rects) {
      const hit = bands.find((b) => r.top < b.bottom - 2 && r.bottom > b.top + 2);
      if (hit) {
        hit.top = Math.min(hit.top, r.top);
        hit.bottom = Math.max(hit.bottom, r.bottom);
        hit.left = Math.min(hit.left, r.left);
        hit.right = Math.max(hit.right, r.right);
      } else {
        bands.push({ ...r });
      }
    }
    return bands.sort((a, b) => a.top - b.top).map((b) => {
      const h = b.bottom - b.top;
      return { top: b.top + h * 0.15, bottom: b.bottom - h * 0.12, left: b.left, right: b.right };
    });
  }

  const overlap = (a, b) => {
    if (!a || !b) return 0;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  };
  const hitsAny = (box, list) => list.some((r) => overlap(box, r) > 0);

  /* ------------------------------------------------------------------ layout --- */
  const part = { rows: [], beats: [], cloud: null, plan: [], end: 0 };

  function layout() {
    area.style.transform = `translate(${(LEFT_PT * PT).toFixed(2)}px, ${(TOP_PT * PT).toFixed(2)}px) scale(${PT.toFixed(4)})`;
    const r0 = box.getBoundingClientRect();
    part.boxPt = { w: r0.width / PT, h: r0.height / PT };
    /* The block's real extent is its rows', not the box's flow height: a stage may
       lift a block out of the flow (sm05b p1's part (b)), and the flow height then
       says nothing about what is on screen. */
    if (rows.length) {
      const bs = rows.map((ln) => ln.getBoundingClientRect());
      const left = Math.min(...bs.map((b) => b.left));
      const top = Math.min(...bs.map((b) => b.top));
      const right = Math.max(...bs.map((b) => b.right));
      const bottom = Math.max(...bs.map((b) => b.bottom));
      part.boxPt = { w: (right - left) / PT, h: (bottom - top) / PT };
    }
    part.rows = rows.map((ln, i) => {
      const r = ln.getBoundingClientRect();
      return {
        i, ln,
        box: { top: r.top, bottom: r.bottom, left: r.left, right: r.right },
        ink: inkOf(ln),
        subs: inkBands(ln).map((ink) => ({ ink })),
      };
    });
    window.GUIDE.fit.left = Math.round(r0.left);
    window.GUIDE.fit.scale = PT;
    window.GUIDE.stack = {
      framePt: [REGION_PT.w, REGION_PT.h], atPt: REGION_AT,
      colPt: [Number(part.boxPt.w.toFixed(1))], partPt: [Number(part.boxPt.h.toFixed(1))],
      topPt: TOP_PT, fit: 1, typePt: 12.5,
    };
  }

  /* ------------------------------------------------------------------- timing ---
     Beat 1 reveals row 1; the cloud then grows one line per beat; the working
     carries on after it has shrunk to its last line. */
  function planBeats() {
    const plan = spec.beats.map((b, i) => ({ ...b, index: i, start: 0, dur: beatDurs[i] }));
    plan[0].start = 0;
    let t;
    if (spec.cloud) {
      part.cloud = {
        spec: spec.cloud,
        at: spec.cloud.lines.map((_, k) => CLOUD_DELAY + k * CLOUD_DIR),
        dir: CLOUD_DIR,
        delay: CLOUD_DELAY,
        shrinkAt: CLOUD_DELAY + spec.cloud.lines.length * CLOUD_DIR,
        shrinkDur: 1.0,
      };
      t = part.cloud.shrinkAt + part.cloud.shrinkDur;
    } else {
      t = plan[0].dur;
    }
    for (let i = 1; i < plan.length; i++) { plan[i].start = t; t += plan[i].dur; }
    part.plan = plan;
    part.end = DUR;
    part.hides = (spec.hide || []).map((h) => ({ ...h, from: h.from ?? 0, dur: h.dur ?? 0.4 }));
    part.unitAt = new Array(units.length).fill(NEVER);
    for (const b of plan) for (const u of unitsOf(b)) part.unitAt[u] = b.start;
    for (const u of unitsOf(plan[0])) part.unitAt[u] = ALWAYS;
    /* A multi-row line is one opacity-1 container whose rows are faded in one at a
       time; a single-row line fades as a whole. */
    for (const u of units) if (u.sub != null) rows[u.line].style.opacity = "1";
  }

  /* --------------------------------------------------------------- annotations --- */
  function buildNote(b, i) {
    const note = b.note;
    const node = el("div", note.kind === "remark" ? "note remark" : "note");
    node.id = `note-${i}`;
    node.innerHTML = `<div class="t">${esc(note.text)}</div>`;
    node.querySelector(".t").style.fontSize = `${TYPE_PT * PT}px`;
    if (note.maxW) node.querySelector(".t").style.maxWidth = `${note.maxW * PT}px`;
    front.append(node);
    return node;
  }

  /** A tight box: the teacher's plain black rectangle, no round corner, sized to
      the text's own ink plus 3.5 pt on every side (p3b). The lines are set in the
      book's 12.5 pt type and may carry coloured words. The node's box IS the ink
      of the rectangle: the shape sits half an edge inside it.

      A box may arrive a line at a time (`note.linesAt`: one beat index per line,
      sm05b p1's three-line note): every line keeps its own place in the flow, so
      the rectangle grows downward as the next line lands and is always closed
      under the last line on show. `hAt[k]` is the height that holds lines 0..k. */
  function buildTightBox(b, i) {
    const note = b.note;
    const node = el("div", "nbox");
    node.id = `box-${i}`;
    const inner = el("div", "nbox-in");
    inner.style.fontSize = `${TYPE_PT * PT}px`;
    for (const line of note.lines) {
      const d = el("div", "nbl");
      d.innerHTML = line.html ?? esc(line);
      inner.append(d);
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "nbox-shape");
    node.append(svg, inner);
    front.append(node);
    b.node = node;
    b.inner = inner;
    /* Where the text inks, relative to the node's own top-left. */
    const origin = node.getBoundingClientRect();
    const inks = [...inner.children].map((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      const r = range.getBoundingClientRect();
      return { x0: r.left - origin.left, y0: r.top - origin.top, x1: r.right - origin.left, y1: r.bottom - origin.top };
    });
    const ink = {
      x0: Math.min(...inks.map((i2) => i2.x0)), y0: Math.min(...inks.map((i2) => i2.y0)),
      x1: Math.max(...inks.map((i2) => i2.x1)), y1: Math.max(...inks.map((i2) => i2.y1)),
    };
    const pad = BOX_PAD_PT * PT;
    inner.style.left = `${pad - ink.x0}px`;
    inner.style.top = `${pad - ink.y0}px`;
    b.w = ink.x1 - ink.x0 + 2 * pad;
    b.h = ink.y1 - ink.y0 + 2 * pad;
    /* The height that closes the box under line k, and when each line lands. */
    b.hAt = inks.map((i2) => i2.y1 - ink.y0 + 2 * pad);
    b.grow = note.linesAt ? note.linesAt.map((beat) => part.plan[beat].start + 0.12) : null;
    if (b.grow) {
      [...inner.children].forEach((d, k) => { d.style.opacity = k ? "0" : "1"; });
      b.h = b.hAt[0];
    }
    Object.assign(node.style, { width: `${b.w}px`, height: `${b.h}px` });
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("vector-effect", "non-scaling-stroke");
    rect.setAttribute("fill", "#ffffff");
    rect.setAttribute("stroke", "#000000");
    rect.setAttribute("stroke-width", BOX_EDGE);
    svg.append(rect);
    b.svg = svg;
    b.shape = rect;
    sizeTightBox(b, b.h);
    b.shownH = b.h;
    if (note.title) {
      const ttl = el("div", "nbox-title");
      ttl.innerHTML = note.title.html ?? esc(note.title);
      ttl.style.fontSize = `${TYPE_PT * PT}px`;
      ttl.style.bottom = `calc(100% + ${(note.titleGap ?? 3) * PT}px)`;
      node.append(ttl);
    }
    return node;
  }

  /** Draw the tight box at its full width and height h (the shape sits half an
      edge inside the box, and the edge is a non-scaling stroke). */
  function sizeTightBox(b, h) {
    const half = BOX_EDGE / 2;
    b.node.style.height = `${h}px`;
    b.svg.setAttribute("width", b.w);
    b.svg.setAttribute("height", h);
    b.shape.setAttribute("x", half.toFixed(2));
    b.shape.setAttribute("y", half.toFixed(2));
    b.shape.setAttribute("width", Math.max(1, b.w - 2 * half).toFixed(2));
    b.shape.setAttribute("height", Math.max(1, h - 2 * half).toFixed(2));
  }

  function placeNotes() {
    /* One column for the notes: the cloud's left edge, so a note always lines up
       with the thought above it and never reaches the last group's "or" line. */
    const column = part.cloud ? part.cloud.left : Math.max(...part.rows.map((r) => r.ink.right)) + SIDE_GAP_PT * PT;
    for (const b of part.beats) {
      if (!b.node) continue;
      const note = b.note;
      const anchor = note.anchor || { row: b.rows[0] };
      const r = part.rows[anchor.row];
      const target = anchor.sub != null && r.subs[anchor.sub] ? r.subs[anchor.sub].ink : r.ink;
      const w = b.node.offsetWidth;
      /* A box that grows keeps its full height for the layout it will end with;
         the shape is only drawn short until its later lines land. */
      const h = b.grow ? b.hAt[b.hAt.length - 1] : b.node.offsetHeight;
      let left = note.left === "cloud" && part.cloud ? part.cloud.left : column;
      /* "firstrow": right of the first visible row of the group it names (the
         other rows' long tails are lower down and do not block it). */
      if (note.left === "firstrow") {
        const rowsInGroup = part.rows[anchor.row].subs;
        left = (rowsInGroup.length ? rowsInGroup[0].ink.right : r.ink.right) + SIDE_GAP_PT * PT;
      }
      let top;
      if (note.side === "right") {
        /* Beside the row it names, its own height centred on that row's ink. */
        left = target.right + SIDE_GAP_PT * PT;
        top = (target.top + target.bottom) / 2 - h / 2;
      } else if (note.side === "below") {
        /* Under the row it names, the box's top edge 8 pt beneath its ink. */
        top = target.bottom + 8 * PT;
        left = target.left;
      } else if (note.side === "above") {
        /* Over the row it names, its bottom edge 8 pt above that row's ink. */
        top = target.top - 8 * PT - h;
        left = target.left;
      }
      else if (note.align === "center") top = (target.top + target.bottom) / 2 - h / 2;
      else if (note.align === "boundary") {
        /* The box's middle on the top edge of the row it names — the seam between
           that row and the group above it — so it reads as labelling both lines
           without touching either one's ink (teacher, 2026-12-01). */
        top = r.box.top - h / 2;
      }
      else if (note.align === "rowtop") {
        /* Top of the row it names — and, if that would cross a lower row of the
           same group (the last group's "or" line is 19 pt under its top), up just
           enough to clear it. The audit prints the shift. */
        top = r.box.top;
        const guards = b.rows.flatMap((i) => part.rows[i].subs.map((s) => s.ink));
        let up = 0;
        while (up < 15 && hitsAny({ left, top, right: left + w, bottom: top + h + 0.5 * PT }, guards)) {
          top -= 0.5 * PT;
          up += 0.5;
        }
        b.topShift = Number(up.toFixed(1));
      }
      else if (note.align === "below") top = (part.cloud ? part.cloud.top + part.cloud.h1 : target.bottom) + 8 * PT;
      else if (note.align === "above") top = target.top - 8 * PT - h;
      else top = target.top - 2;
      /* A box that names a word near the end of its row sits over that word, not
         over the row's left margin (sm05b p1's "don't forget to factorize
         completely" is over the bracket it is about). */
      if (note.alignX === "right" && note.side !== "right") left = target.right - w;
      /* A last nudge in page points, for a box that has to stand off a neighbour
         the alignment alone cannot see (sm05b p1's note over the bracket, clear of
         the division's own column). */
      if (note.dx) left += note.dx * PT;
      if (note.dy) top += note.dy * PT;
      if (note.side) {
        /* A tight box may be wider than the frame's right margin (p3b's two
           labels sit in a 372 pt column): report it rather than move it, so the
           audit can fail loudly. Only a box that would leave the frame at all is
           pulled back in, and that shift is recorded. */
        if (left + w > WIDTH - 2) { b.shiftX = Number(((WIDTH - 2 - w) - left).toFixed(1)); left = WIDTH - 2 - w; }
        if (left < 2) { b.shiftX = Number((2 - left).toFixed(1)); left = 2; }
      } else {
        if (left + w > WIDTH - 4) left = WIDTH - 4 - w;
        if (left < 4) left = 4;
      }
      if (top + h > HEIGHT - 2) top = HEIGHT - 2 - h;
      if (top < 2) top = 2;
      Object.assign(b.node.style, { left: `${left}px`, top: `${top}px` });
      b.rect = { left, top, right: left + w, bottom: top + h, w, h };
      b.gapPt = Number(((b.rect.top - target.top) / PT).toFixed(2));
    }
  }

  /** The colour bands on the working's own words (p3b): a span the tex marks with
      \htmlClass, or one row of an aligned block. Each band has its own window on
      the clip's clock; a band whose window ends at the last frame stays.

      A band may also name any element of the stage with `find`, which is how the
      line of a note is lit (sm05b p1's "f(x) = (x - 1)q(x)"): the band is drawn
      in the front layer with the notes and multiplies under the words, so the
      type stays black and the paper inside the box turns green. */
  function buildMarks() {    part.marks = (spec.marks || []).map((mk, i) => {
      let ink = null;
      let found = null;
      const stageBox = stage.getBoundingClientRect();
      if (mk.rect) {
        /* A band placed by hand, in frame points (sm05b p1's divisor and dividend:
           two parts of one array row, which no `sub` index can tell apart). It is
           measured from the stage's own atoms once and written down — the audit
           prints it as hand-placed and the stills show where it landed. */
        ink = {
          left: stageBox.left + mk.rect[0] * PT, top: stageBox.top + mk.rect[1] * PT,
          right: stageBox.left + mk.rect[2] * PT, bottom: stageBox.top + mk.rect[3] * PT,
        };
      } else if (mk.find) {
        found = stage.querySelector(mk.find);
        if (!found) return null;
        const r = found.getBoundingClientRect();
        ink = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      } else if (mk.sel) {
        const ln = part.rows[mk.row ?? 0].ln;
        const node = ln.querySelector(mk.sel);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        ink = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      } else if (mk.sub != null && part.rows[mk.row].subs[mk.sub]) {
        ink = mk.exclude
          ? inkBands(part.rows[mk.row].ln, mk.exclude)[mk.sub]
          : part.rows[mk.row].subs[mk.sub].ink;
      } else {
        const list = (mk.rows || [mk.row]).map((i2) => part.rows[i2]);
        ink = {
          left: Math.min(...list.map((r) => r.ink.left)),
          right: Math.max(...list.map((r) => r.ink.right)),
          top: Math.min(...list.map((r) => r.ink.top)),
          bottom: Math.max(...list.map((r) => r.ink.bottom)),
        };
      }
      const s = stage.getBoundingClientRect();
      /* A hand-placed rect already carries its own margin, so it gets no extra. */
      const pad = (mk.pad ?? (mk.rect ? 0 : 0.8)) * PT;
      const padY = (mk.padY ?? (mk.rect ? 0 : 0.4)) * PT;
      const node = el("div", "mark");
      node.dataset.mark = String(i);
      node.style.background = mk.color;
      Object.assign(node.style, {
        left: `${ink.left - s.left - pad}px`,
        top: `${ink.top - s.top - padY}px`,
        width: `${ink.right - ink.left + 2 * pad}px`,
        height: `${ink.bottom - ink.top + 2 * padY}px`,
        opacity: "0",
      });
      (mk.front ? front : behind).append(node);
      const nr = node.getBoundingClientRect();
      return {
        /* `keep` is a band that stays to the last frame: its window is pushed past
           the clip's end so the fade-out never runs (Q8's three highlights). */
        node, from: mk.from ?? 0, to: mk.keep ? DUR + 5 : (mk.to ?? DUR), max: mk.opacity ?? 0.4, spec: mk,
        rect: { left: nr.left, top: nr.top, right: nr.right, bottom: nr.bottom },
        ink: { left: ink.left, top: ink.top, right: ink.right, bottom: ink.bottom },
        color: mk.color, label: mk.label || '', on: found || null, hand: !!mk.rect,
      };
    }).filter(Boolean);
  }

  /* ----------------------------------------------------------- the pointers --- */
  /** A rule drawn under a row of the working (Q8's two underlined statements,
      teacher 2026-12-08). It sits `gap` page points under that row's own ink,
      spans exactly the ink, and is `thick` page points tall — the page's own
      ~1 pt rule, not a highlight: nothing about the row moves. */
  function buildUnderlines() {
    part.underlines = (spec.underlines || []).map((u, i) => {
      const s = stage.getBoundingClientRect();
      const rects = u.rows.map((r) => {
        const ink = part.rows[r].ink;
        const node = el("div", "uline");
        Object.assign(node.style, {
          position: "absolute",
          left: `${ink.left - s.left}px`,
          top: `${ink.bottom - s.top + (u.gap ?? 1.4) * PT}px`,
          width: `${ink.right - ink.left}px`,
          height: `${(u.thick ?? 1) * PT}px`,
          background: u.color || "#111111",
          opacity: "0",
        });
        front.append(node);
        return { row: r, node };
      });
      return {
        label: u.label || `underline ${i + 1}`,
        from: u.from ?? 0, to: u.to ?? DUR,
        rects, rows: u.rows,
      };
    });
  }

  /** A leader arrow from a row's ink to the left edge of a textbox (Q8's two
      arrows into the general form; the teacher asked for arrows on this clip
      only). It starts `gap` points right of the row's ink at the row's middle,
      ends `tip` points short of the box, and carries a head `head` points long.
      The stage reports both ends, so the audit can check that no arrow crosses
      another row's ink. */
  function buildArrows() {
    const s = stage.getBoundingClientRect();
    part.arrows = (spec.arrows || []).map((a, i) => {
      const row = part.rows[a.from.row];
      const ink = a.from.sub != null && row.subs[a.from.sub] ? row.subs[a.from.sub].ink : row.ink;
      const box = part.beats[a.to.box];
      if (!box || !box.rect) return null;
      const gap = (a.gap ?? 6) * PT;
      const tip = (a.tip ?? 4) * PT;
      const head = (a.head ?? 6) * PT;
      const x0 = ink.right - s.left + gap;
      const y0 = (ink.top + ink.bottom) / 2 - s.top + (a.from.dy ?? 0) * PT;
      const x1 = box.rect.left - s.left - tip;
      const y1 = box.rect.top - s.top + (a.to.at ?? 0.5) * box.rect.h;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "arrow");
      svg.setAttribute("width", String(WIDTH));
      svg.setAttribute("height", String(HEIGHT));
      Object.assign(svg.style, { position: "absolute", left: "0", top: "0", opacity: "0" });
      const colour = a.color || "#111111";
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      const ang = Math.atan2(y1 - y0, x1 - x0);
      /* The shaft stops where the head begins, so the head is never double-drawn. */
      const bx = x1 - Math.cos(ang) * head * 0.8;
      const by = y1 - Math.sin(ang) * head * 0.8;
      for (const [k, v] of Object.entries({ x1: x0, y1: y0, x2: bx, y2: by, stroke: colour, "stroke-width": (a.thick ?? 1) * PT })) line.setAttribute(k, String(v));
      const headPts = [
        [x1, y1],
        [x1 - Math.cos(ang - 0.5) * head, y1 - Math.sin(ang - 0.5) * head],
        [x1 - Math.cos(ang + 0.5) * head, y1 - Math.sin(ang + 0.5) * head],
      ].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
      const poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      for (const [k, v] of Object.entries({ points: headPts, fill: colour, stroke: "none" })) poly.setAttribute(k, String(v));
      svg.append(line, poly);
      front.append(svg);
      return {
        label: a.label || `arrow ${i + 1}`,
        node: svg,
        from: a.time ?? 0, to: a.until ?? DUR,
        x0: x0 / PT, y0: y0 / PT, x1: x1 / PT, y1: y1 / PT,
        head: head / PT, colour, startRow: a.from.row, box: a.to.box,
      };
    }).filter(Boolean);
  }

  /* -------------------------------------------------------------- recolouring --- */
  /** The visible leaf atoms of a line: the same filter `inkBands` uses, but here the
      atoms themselves are the target — a recolour paints the ink, not the paper. */
  function textAtoms(node) {
    const isAtom = (n) => /^m(ord|bin|rel|open|close|op|inner|frac|sqrt|punct|delim)/.test(String(n.className || ""));
    const ownText = (n) => [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.data).join("").replace(/[\s\u200b\u200c\u200d\ufeff]/g, "");
    const hid = (n, stop) => {
      for (let p = n; p && p !== stop; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.visibility === "hidden" || /rgba\(0, 0, 0, 0\)|transparent/.test(cs.color)) return true;
      }
      return false;
    };
    const out = [];
    for (const n of node.querySelectorAll("*")) {
      if (!isAtom(n) || !ownText(n) || hid(n, node)) continue;
      if ([...n.querySelectorAll("*")].some((k) => isAtom(k) && ownText(k) && !hid(k, node))) continue;
      out.push(n);
    }
    return out;
  }

  const toRGB = (c) => {
    if (c[0] === "#") {
      const n = parseInt(c.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = c.match(/\d+/g) || [17, 17, 17];
    return [+m[0], +m[1], +m[2]];
  };
  const mixColor = (a, b, k) => {
    const A = toRGB(a), B = toRGB(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
  };

  /** Words painted in one of the book's colours (sm05b p1, 2026-12-03): not a band
      behind the ink but the ink itself, so the page's own type keeps its weight and
      the colour arrives on the clip's clock. A recolour names its targets by `rect`
      (every leaf atom lying inside that frame rectangle), by `sel` (one element
      inside a row) or by `find` (any element of the stage); the colour is
      interpolated from the ink's own colour each frame, so a seek lands exactly
      where a play would, and nothing about the layout changes. */
  function buildRecolors() {
    part.recolors = (spec.recolors || []).map((rc) => {
      let els = [];
      if (rc.rect) {
        const s = stage.getBoundingClientRect();
        const r = {
          left: s.left + rc.rect[0] * PT, top: s.top + rc.rect[1] * PT,
          right: s.left + rc.rect[2] * PT, bottom: s.top + rc.rect[3] * PT,
        };
        const inside = (n) => {
          const b = n.getBoundingClientRect();
          return b.left >= r.left - 0.6 && b.right <= r.right + 0.6 && b.top >= r.top - 0.6 && b.bottom <= r.bottom + 0.6;
        };
        /* Always name the row: two rows can share a rectangle of the frame (sm05b
           p1's retired part (a) sits at the same height as part (b)'s division), so
           a rect alone would recolour the other row's words too. */
        const scan = rc.row != null ? [part.rows[rc.row]] : part.rows;
        els = scan.flatMap((row) => textAtoms(row.ln)).filter(inside);
      } else if (rc.sel) {
        const n = part.rows[rc.row ?? 0].ln.querySelector(rc.sel);
        if (n) els = [n];
      } else if (rc.find) {
        const n = stage.querySelector(rc.find);
        if (n) els = [n];
      }
      if (!els.length) return null;
      const base = getComputedStyle(els[0]).color;
      const bounds = els.reduce((u, e) => {
        const b = e.getBoundingClientRect();
        return { left: Math.min(u.left, b.left), top: Math.min(u.top, b.top), right: Math.max(u.right, b.right), bottom: Math.max(u.bottom, b.bottom) };
      }, { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
      return {
        els, color: rc.color, from: rc.from ?? 0, dur: rc.dur ?? 0.3, label: rc.label || "",
        base, rect: bounds, text: els.map((e) => e.textContent).join("").replace(/\s+/g, " ").trim().slice(0, 40),
      };
    }).filter(Boolean);
  }

  function buildCloud() {
    const c = part.cloud;
    if (!c) return;
    const node = el("div", "cloud");
    node.id = "cloud";
    c.node = node;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "cloud-shape");
    node.append(svg);
    c.svg = svg;
    /* The lines live in their own clipped box, so the text can never leave the
       rectangle while the box shrinks. */
    const clip = el("div", "cloud-clip");
    node.append(clip);
    c.lines = c.spec.lines.map((html, k) => {
      const line = el("div", "cl");
      line.innerHTML = html;
      line.style.fontSize = `${TYPE_PT * PT}px`;
      line.style.height = `${CLOUD_LINE_PT * PT}px`;
      line.style.lineHeight = `${CLOUD_LINE_PT * PT}px`;
      line.style.left = `${CLOUD_PAD_X * PT}px`;
      line.style.top = `${(CLOUD_PAD_T + k * CLOUD_LINE_PT) * PT}px`;
      clip.append(line);
      return line;
    });
    front.append(node);
    /* Where the text really inks, line by line. The bubble is then the ink plus
       CLOUD_PAD_PT on every side — tight, no empty shelf above or below — and the
       node is moved so the text keeps its place on the page while the box hugs it
       (teacher, 2026-12-02: a plain rectangle, 3–4 pt of padding). */
    const origin = node.getBoundingClientRect();
    const inks = c.lines.map((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      const r = range.getBoundingClientRect();
      return { x0: r.left - origin.left, y0: r.top - origin.top, x1: r.right - origin.left, y1: r.bottom - origin.top };
    });
    const inkA = {
      x0: Math.min(...inks.map((i) => i.x0)), y0: Math.min(...inks.map((i) => i.y0)),
      x1: Math.max(...inks.map((i) => i.x1)), y1: Math.max(...inks.map((i) => i.y1)),
    };
    const inkL = inks[inks.length - 1];
    const pad = CLOUD_PAD_PT * PT;
    const shiftX = inkA.x0 - pad;
    const shiftY = inkA.y0 - pad;
    c.lines.forEach((line, k) => {
      line.style.left = `${CLOUD_PAD_X * PT - shiftX}px`;
      line.style.top = `${(CLOUD_PAD_T + k * CLOUD_LINE_PT) * PT - shiftY}px`;
    });
    c.baseTop = c.lines.map((_, k) => (CLOUD_PAD_T + k * CLOUD_LINE_PT) * PT - shiftY);
    c.lift = inkL.y0 - inkA.y0;                    /* the last line rises this far */
    c.left = part.rows[0].ink.right + CLOUD_GAP_PT * PT + shiftX;
    c.top = 2 * PT + shiftY;
    c.w3 = inkA.x1 - inkA.x0 + 2 * pad;
    c.h3 = inkA.y1 - inkA.y0 + 2 * pad;
    c.w1 = inkL.x1 - inkL.x0 + 2 * pad;
    c.h1 = inkL.y1 - inkL.y0 + 2 * pad;
    /* A plain rectangle — no corner radius at all — with the edge half outside
       the box, so its ink is exactly w × h. */
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("vector-effect", "non-scaling-stroke");
    c.group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    c.group.append(rect);
    svg.append(c.group);
    c.path = rect;
    Object.assign(node.style, { left: `${c.left}px`, top: `${c.top}px`, width: `${c.w3}px`, height: `${c.h3}px` });
    sizeCloud(c, c.w3, c.h3);
  }

  /** The marker band on the working's own line (p3a: from "f(x)" to the end of
      "2(k-39)", which is exactly the KaTeX span of row 1). It goes in the behind
      layer so the type stays on top of it, and it is measured from the rendered
      span, so it hugs the ink instead of the line box. */
  function buildHighlight() {
    const hl = spec.highlight;
    if (!hl) return;
    const row = part.rows[hl.row];
    const mark = row && row.ln.querySelector(hl.sel || ".katex");
    if (!mark) return;
    const r = mark.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const pad = (hl.pad ?? 1.2) * PT;
    const node = el("div", "mark");
    node.id = "mark";
    /* Across, the band is the span itself (p3a: "f(x)" to the closing bracket of
       "2(k - 39)"). Up and down it is the row's own ink band, not the taller
       KaTeX box, so the marker sits on the words instead of floating around
       them. */
    Object.assign(node.style, {
      left: `${r.left - s.left - pad}px`,
      top: `${row.ink.top - s.top - 0.6 * PT}px`,
      width: `${r.width + 2 * pad}px`,
      height: `${(row.ink.bottom - row.ink.top) + 1.2 * PT}px`,
      opacity: "0",
    });
    behind.append(node);
    part.hl = node;
  }

  /** Draw the rectangle at w × h: the shape's edge is centred on the outline half
      an edge inside the box, so the ink covers the box exactly and nothing is
      clipped at any size (the stroke is non-scaling, so the inset is always half
      of the same 3.2 px). */
  function sizeCloud(c, w, h) {
    c.shownW = w;
    c.shownH = h;
    c.svg.setAttribute("width", w);
    c.svg.setAttribute("height", h);
    const half = CLOUD_EDGE / 2;
    c.path.setAttribute("x", half.toFixed(2));
    c.path.setAttribute("y", half.toFixed(2));
    c.path.setAttribute("width", Math.max(1, w - 2 * half).toFixed(2));
    c.path.setAttribute("height", Math.max(1, h - 2 * half).toFixed(2));
  }

  /** The padding inside the bubble, in page points: 3.5 on every side, close
      enough to read as "just big enough" (teacher, 2026-12-02). */
  const CLOUD_PAD_PT = 3.5;
  /** The tight box's padding and edge (p3b): 3.5 pt of paper inside a 1 pt
      black rule, the same weight as the bubble. */
  const BOX_PAD_PT = 3.5;
  const BOX_EDGE = 3.2;
  /** The edge, in stage px: one page pixel at this scale. */
  const CLOUD_EDGE = 3.2;

  /* ------------------------------------------------------------------- render --- */
  function render(t) {
    /* Rows a stage retires on a beat (sm05b p1: part (a) leaves the frame once
       its answer is printed beside the question): one factor per line, applied
       together with the reveal so a later beat cannot bring the row back. */
    const hideF = new Array(rows.length).fill(1);
    for (const h of part.hides || []) {
      const f = 1 - step(t, h.from, h.dur ?? 0.4);
      for (const i of h.rows) hideF[i] *= f;
    }
    /* One unit at a time: a whole line, or one row of an aligned block. */
    for (const u of units) {
      const at = part.unitAt[u.index];
      const o = (at === NEVER ? 0 : at === ALWAYS ? 1 : step(t, at, 0.34)) * hideF[u.line];
      if (u.sub == null) rows[u.line].style.opacity = String(o);
      else for (const s of u.spans) s.style.opacity = String(o);
    }

    for (const b of part.beats) {
      if (!b.node) continue;
      const o = step(t, b.from, 0.26) * (1 - step(t, b.to - 0.3, 0.3));
      b.node.style.opacity = String(o);
      /* A box that arrives a line at a time: each line fades in on its own beat
         and the rectangle closes under whichever line is last on show, so no
         empty shelf is ever drawn inside it. */
      if (b.grow) {
        let h = b.hAt[0];
        [...b.inner.children].forEach((d, k) => {
          if (!k) return;
          const f = step(t, b.grow[k], 0.3);
          d.style.opacity = String(f);
          h += (b.hAt[k] - b.hAt[k - 1]) * f;
        });
        if (Math.abs(h - b.shownH) > 0.2) { b.shownH = h; sizeTightBox(b, h); }
      }
    }

    /* Colour bands: in with their own beat, out with their window's end; a band
       whose window reaches the last frame stays on the page (p3b's three greens). */
    for (const m of part.marks || []) {
      const o = m.max * step(t, m.from, 0.3) * (1 - step(t, m.to - 0.3, 0.3));
      m.node.style.opacity = String(o);
    }

    /* The two pointers this clip is allowed (Q8, teacher 2026-12-08): rules drawn
       under rows, and leader arrows from a row to a textbox. Both follow the clock
       the same way a band does, and both stay to the last frame unless their spec
       gives an end time. */
    for (const u of part.underlines || []) {
      const o = step(t, u.from, 0.3) * (1 - step(t, u.to - 0.3, 0.3));
      for (const r of u.rects) r.node.style.opacity = String(o);
    }
    for (const a of part.arrows || []) {
      const o = step(t, a.from, 0.3) * (1 - step(t, a.to - 0.3, 0.3));
      a.node.style.opacity = String(o);
    }
    /* Recoloured ink: the colour is interpolated frame by frame from the ink's own
       colour, so it is a function of the clip's clock and nothing else. */
    for (const rc of part.recolors || []) {
      const k = step(t, rc.from, rc.dur);
      const c = k >= 1 ? rc.color : mixColor(rc.base, rc.color, k);
      for (const el of rc.els) el.style.color = c;
    }

    const c = part.cloud;
    const hl = part.hl;
    if (hl) {
      /* The marker band on the working's own line leaves with the bubble's shrink,
         the same 1 s as the bubble itself (teacher, 2026-12-02). */
      const at = c ? c.shrinkAt : DUR;
      const dur = c ? c.shrinkDur : 1;
      hl.style.opacity = String(0.42 * step(t, 0.05, 0.35) * (1 - step(t, at, dur)));
    }
    if (!c) return;
    /* The bubble fades in with its first line, not before it: on p3a the first
       beat belongs to the highlights, and an empty box must not sit on screen. */
    const fadeIn = step(t, c.at[0] - 0.1, 0.4);
    const shrink = step(t, c.shrinkAt, c.shrinkDur);
    /* The lines it keeps fade out quickly inside the shrinking bubble, so no
       half-faded text is ever left outside its border. */
    const drop = 1 - step(t, c.shrinkAt, 0.4);
    const w = (1 - shrink) * c.w3 + shrink * c.w1;
    const h = (1 - shrink) * c.h3 + shrink * c.h1;
    Object.assign(c.node.style, { width: `${w}px`, height: `${h}px`, opacity: String(fadeIn) });
    if (Math.abs(w - c.shownW) > 0.2 || Math.abs(h - c.shownH) > 0.2) sizeCloud(c, w, h);
    c.lines.forEach((line, k) => {
      const own = step(t, c.at[k], 0.3);
      const last = k === c.lines.length - 1;
      const lift = last ? shrink * c.lift : 0;
      line.style.opacity = String(own * (last ? 1 : drop));
      line.style.top = `${c.baseTop[k] - lift}px`;
    });
  }

  /* -------------------------------------------------------------------- audit --- */
  function audit() {
    return part.beats.map((b) => {
      const shown = b.rows.map((i) => part.rows[i]);
      const text = shown.map((r) => r.ln.textContent.replace(/\s+/g, " ").trim()).join(" | ");
      return {
        part: spec.id, move: b.index + 1,
        label: b.note ? (b.note.kind === "box" ? "BOX" : b.note.kind === "remark" ? "REMARK" : "NOTE") : "REVEAL",
        caption: b.note ? b.note.kind : "reveal",
        note: b.note ? (b.note.text || (b.note.lines || []).map((l) => (l.html || "").replace(/<[^>]+>/g, "")).join(" | ")) : "",
        sub: b.sub ?? null,
        start: Number(b.start.toFixed(2)), dur: b.dur,
        rows: b.rows, shows: text.slice(0, 90), check: text.slice(0, 90),
        remark: b.note ? b.note.kind === "remark" : false,
        ok: true, ownPx: b.ownPx || 0, overPx: b.overPx || 0,
        over: (b.over || []).map((c) => `${c.row}`).join(","),
        shift: [0, 0],
        atSpecs: b.rows.map((r) => [r]), atTexts: shown.map((r) => r.ln.textContent.replace(/\s+/g, " ").trim().slice(0, 60)),
      };
    });
  }

  function geometry() {
    return part.beats.map((b) => {
      const row = { part: spec.id, move: b.index + 1, label: b.note ? b.note.kind : "REVEAL", start: Number(b.start.toFixed(2)), sub: b.sub ?? null };
      if (!b.rect) return row;
      row.box = { left: Math.round(b.rect.left), top: Math.round(b.rect.top), right: Math.round(b.rect.right), bottom: Math.round(b.rect.bottom), w: Math.round(b.rect.w), h: Math.round(b.rect.h) };
      row.clipped = b.rect.left < 2 || b.rect.top < 2 || b.rect.right > WIDTH - 2 || b.rect.bottom > HEIGHT - 2;
      row.rows = b.rows;
      row.ownPx = b.ownPx || 0;
      row.gapPt = b.gapPt;
      row.topShift = b.topShift || 0;
      row.flip = false;
      row.overPx = b.overPx || 0;
      row.over = b.over || [];
      row.shift = { dx: 0, dy: 0 };
      row.leaders = 0;
      return row;
    });
  }

  /* --------------------------------------------------------------------- boot --- */
  const ready = document.fonts.ready.then(() => {
    layout();
    /* A stage may move rows after seeing where the page's own block puts them
       (sm05b p1: part (b) rides up to the frame's top, and its last two lines
       stand in a new column right of the division). The callback gets the first
       measurement and may reposition rows; everything is measured again after. */
    if (spec.arrange) {
      spec.arrange(part, { PT, rows, box });
      layout();
    }
    planBeats();
    part.beats = part.plan.map((b, i) => {
      const hold = b.note ? (b.note.hold || 1) : 1;
      const next = part.plan[i + hold] ? part.plan[i + hold].start : part.end;
      return {
        ...b,
        node: null,
        from: b.note ? b.start + 0.12 : null,
        to: b.note ? (b.note.keep ? part.end + 5 : next - 0.34) : null,
      };
    });
    /* Built after the beat objects exist: a tight box records its own size and
       rect on the beat it belongs to, which the audit and the report read. */
    part.beats.forEach((b, i) => {
      if (b.note) b.node = b.note.kind === "box" ? buildTightBox(b, i) : buildNote(b, i);
    });
    buildCloud();
    buildHighlight();
    /* The notes are placed before the bands: a band may name an element inside a
       note (sm05b p1 lights one line of its kept textbox), and that line only has
       its place once the note has been put on the frame. */
    placeNotes();
    buildMarks();
    buildUnderlines();
    buildArrows();
    buildRecolors();
    for (const b of part.beats) {
      /* What is on screen when the beat starts: a unit is visible from its beat,
         and the first beat's units from frame 0 — unless the stage has retired the
         row before this beat (sm05b p1's part (a) is gone before the textbox lands,
         so a box over that space covers no ink on screen). */
      const retired = (row) => (part.hides || []).some((h) => h.rows.includes(row) && h.from + (h.dur ?? 0.4) <= b.start + 0.01);
      const holdEnd = b.note ? (b.note.keep ? part.end : b.to) : b.start;
      const onScreen = (row) => !retired(row) && part.unitAt.some((at, k) => units[k].line === row && at <= holdEnd);
      const shown = part.rows.filter((r) => onScreen(r.i));
      /* Measured against the visible rows, not the line's whole box: a note may
         sit beside the empty right part of a row and still cover nothing. */
      b.ownPx = Math.round(b.rows.reduce((n, i) => n + part.rows[i].subs.reduce((m, s) => m + overlap(b.rect, s.ink), 0), 0));
      b.over = b.rect
        ? shown.filter((r) => !b.rows.includes(r.i)).map((r) => ({ row: r.i, px: Math.round(r.subs.reduce((m, s) => m + overlap(b.rect, s.ink), 0)) })).filter((c) => c.px > 0)
        : [];
      b.overPx = b.over.reduce((n, c) => n + c.px, 0);
      /* A box that stays to the end shares the frame with every later row, so it
         must clear them all — not only the rows on screen when it arrived. */
      if (b.rect && b.note && b.note.keep) {
        b.overAll = part.rows
          .filter((r) => !b.rows.includes(r.i) && !retired(r.i))
          .map((r) => ({ row: r.i, px: Math.round(r.subs.reduce((m, s) => m + overlap(b.rect, s.ink), 0)) }))
          .filter((c) => c.px > 0);
        b.overAllPx = b.overAll.reduce((n, c) => n + c.px, 0);
      }
    }
    render(0);
    return true;
  });

  window.GUIDE = {
    device: "reveal",
    id: spec.id,
    width: WIDTH, height: HEIGHT, fps: FPS, duration: DUR,
    beat: BEAT,
    noteBeat: NOTE_BEAT,
    ready, render, audit, geometry,
    frameCount: Math.round(DUR * FPS),
    fit: { scale: PT, left: 0 },
    columns: () => [{ leftPt: LEFT_PT, topPt: TOP_PT, widthPt: Number(part.boxPt.w.toFixed(2)), heightPt: Number(part.boxPt.h.toFixed(2)) }],
    inkRects: () => part.rows.map((r) => r.ink),
    /** Every visible row inside every line, in stage px — what a note must clear. */
    bands: () => part.rows.map((r) => r.subs.map((s) => s.ink)),
    baselines: () => part.rows.map((r) => ({ top: Number((r.box.top / PT).toFixed(2)), bottom: Number((r.box.bottom / PT).toFixed(2)) })),
    labels: () => [],
    leaders: () => [],
    region: { at: REGION_AT, pt: [REGION_PT.w, REGION_PT.h] },
    topInkPt: () => Math.min(...part.rows.map((r) => r.ink.top)),
    cloudInfo: () => (part.cloud ? {
      lines: part.cloud.lines.length,
      at: part.cloud.at.map((v) => Number(v.toFixed(2))),
      shrinkAt: Number(part.cloud.shrinkAt.toFixed(2)),
      shrinkDur: part.cloud.shrinkDur,
      boxPt: { left: Number(part.cloud.left.toFixed(1)), top: Number(part.cloud.top.toFixed(1)) },
    } : null),
    durations: () => ({ beat: BEAT, total: Number(part.end.toFixed(2)) }),
    /** Every row as set, in page points from the stage's top-left, with the text
        and whether the stage moved it out of the printed flow (sm05b p1's part
        (b) rides to the frame's top; its last two lines stand in a new column). */
    rowsInfo: () => part.rows.map((r) => ({
      i: r.i,
      text: r.ln.textContent.replace(/\s+/g, " ").trim().slice(0, 60),
      boxPt: rectPt(r.box), inkPt: rectPt(r.ink),
      moved: !!r.ln.style.position,
    })),
    /** Rows a stage retires (fade out) on a beat, and when. */
    hidesInfo: () => (part.hides || []).map((h) => ({ rows: h.rows, from: h.from, dur: h.dur })),
    /** The rules drawn under rows (Q8): each one's row, span and time window. */
    underlinesInfo: () => (part.underlines || []).map((u) => ({
      label: u.label, from: Number(u.from.toFixed(2)), to: Number(u.to.toFixed(2)),
      rows: u.rows,
      rects: u.rects.map((r) => {
        const b = r.node.getBoundingClientRect();
        const s = stage.getBoundingClientRect();
        return {
          row: r.row,
          left: Number(((b.left - s.left) / PT).toFixed(2)),
          right: Number(((b.right - s.left) / PT).toFixed(2)),
          top: Number(((b.top - s.top) / PT).toFixed(2)),
          h: Number((b.height / PT).toFixed(2)),
        };
      }),
    })),
    /** The leader arrows (Q8): both ends in frame points, so the audit can check
        that an arrow leaves its row and lands on the box without crossing ink. */
    arrowsInfo: () => (part.arrows || []).map((a) => ({
      label: a.label, from: Number(a.from.toFixed(2)), to: Number(a.to.toFixed(2)),
      x0: Number(a.x0.toFixed(2)), y0: Number(a.y0.toFixed(2)),
      x1: Number(a.x1.toFixed(2)), y1: Number(a.y1.toFixed(2)),
      headPt: Number(a.head.toFixed(2)), colour: a.colour, startRow: a.startRow, box: a.box,
    })),
    /** Distances a stage promises between two rows' ink (sm05b p1: the new column
        stands 12–16 pt right of the division), in page points. Measured on the
        rows' own content (`.lx`), because a maths row is indented by its `.ln`
        padding and the ink starts after it. */
    gapsInfo: () => (spec.gaps || []).map((g) => {
      const content = (i) => {
        const r = part.rows[i];
        const b = (r.ln.querySelector(".lx") || r.ln).getBoundingClientRect();
        return { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
      };
      const a = content(g.from);
      const b = content(g.to);
      return {
        label: g.label, from: g.from, to: g.to, min: g.min ?? 0, max: g.max ?? 999,
        gapPt: Number(((b.left - a.right) / PT).toFixed(2)),
        overlapYPt: Number(((Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / PT).toFixed(2)),
        fromInk: rectPt(a), toInk: rectPt(b),
      };
    }) || [],
    /** The rows the working is revealed in, one beat at a time: p3b turns on one
        row of an aligned block per beat, so the unit is a row, not a line. */
    units: () => units.map((u) => ({
      line: u.line, sub: u.sub,
      at: Number((part.unitAt[u.index] === ALWAYS ? 0 : part.unitAt[u.index]).toFixed(2)),
      text: (u.sub == null ? rows[u.line].textContent : u.spans.map((sp) => sp.textContent).join(""))
        .replace(/\s+/g, " ").trim().slice(0, 80),
    })),
    /** The colour bands, in frame points: what each covers, its colour and window. */
    marksInfo: () => (part.marks || []).map((m) => ({
      label: m.label, color: m.color, opacity: m.max,
      from: Number(m.from.toFixed(2)), to: Number(m.to.toFixed(2)),
      rectPt: rectPt(m.rect), inkPt: rectPt(m.ink),
      on: m.on ? m.on.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : null,
      hand: !!m.hand, row: m.spec.row ?? null, lhs: !!m.spec.lhs, sub: !!m.spec.sub,
    })),
    /** The words a stage paints in one of the book's colours, and the ink they
        cover — what tools/qa/guide_audit.mjs samples out of the clip's pixels. */
    recolorsInfo: () => (part.recolors || []).map((rc) => ({
      label: rc.label, color: rc.color, from: Number(rc.from.toFixed(2)), dur: rc.dur,
      count: rc.els.length, text: rc.text,
      rectPt: rectPt(rc.rect),
      doneAt: Number((rc.from + rc.dur).toFixed(2)),
    })),
    /** The tight boxes: the rectangle as drawn and the ink of every line in it,
        with the colour of each coloured word (p3b's three-line note). */
    boxesInfo: () => part.beats.filter((b) => b.node && b.note && b.note.kind === "box").map((b) => ({
      move: b.index + 1, from: Number(b.from.toFixed(2)), to: Number(b.to.toFixed(2)),
      padPt: BOX_PAD_PT, edgePx: BOX_EDGE, rectPt: rectPt(b.rect), shiftX: b.shiftX || 0,
      growAt: b.grow ? b.grow.map((v) => Number(v.toFixed(2))) : null,
      grow: b.grow ? b.hAt.map((v) => Number((v / PT).toFixed(2))) : null,
      kept: !!b.note.keep,
      overAllPx: b.overAllPx || 0,
      overAll: (b.overAll || []).map((c) => c.row),
      inkPt: (() => {
        const rr = [...b.inner.children].map((d) => {
          const range = document.createRange();
          range.selectNodeContents(d);
          return range.getBoundingClientRect();
        });
        return rectPt({
          left: Math.min(...rr.map((r) => r.left)), top: Math.min(...rr.map((r) => r.top)),
          right: Math.max(...rr.map((r) => r.right)), bottom: Math.max(...rr.map((r) => r.bottom)),
        });
      })(),
      lines: [...b.inner.children].map((d, k) => ({
        text: d.textContent.replace(/\s+/g, " ").trim(),
        at: b.grow ? Number(b.grow[k].toFixed(2)) : null,
        words: [...d.querySelectorAll("span")].map((sp) => ({
          text: sp.textContent.replace(/\s+/g, " ").trim(),
          color: (getComputedStyle(sp).color.match(/\d+/g) || []).slice(0, 3).map(Number),
        })),
        /* The glyphs actually set in an italic face (KaTeX's maths italic), with the
           family that carries it — the teacher's "ax + b 用 math italic". */
        italics: [...d.querySelectorAll("span")]
          .filter((sp) => getComputedStyle(sp).fontStyle === "italic" && sp.textContent.trim())
          .map((sp) => ({
            text: sp.textContent.replace(/\s+/g, " ").trim(),
            family: getComputedStyle(sp).fontFamily,
          })),
        upright: [...d.querySelectorAll("span")]
          .filter((sp) => getComputedStyle(sp).fontStyle === "normal" && !sp.querySelector("span") && sp.textContent.trim())
          .map((sp) => sp.textContent.replace(/\s+/g, " ").trim()).slice(0, 12),
      })),
    })),
    /** The bubble and the marker band, for tools/qa/cloud_path_probe.mjs: the
        rectangle as drawn, the ink box of every line inside it, and the mark's
        own rect. All in page points. */
    cloudShape: () => {
      const c = part.cloud;
      if (!c) return null;
      const node = c.node.getBoundingClientRect();
      const lines = c.lines.map((line) => {
        const range = document.createRange();
        range.selectNodeContents(line);
        const r = range.getBoundingClientRect();
        return {
          text: line.textContent.trim(),
          ink: {
            x0: (r.left - node.left) / PT, y0: (r.top - node.top) / PT,
            x1: (r.right - node.left) / PT, y1: (r.bottom - node.top) / PT,
          },
        };
      });
      const num = (n) => Number(n);
      return {
        box: { x: 0, y: 0, w: c.shownW / PT, h: c.shownH / PT },
        fullPt: { w: c.w3 / PT, h: c.h3 / PT, left: c.left / PT, top: c.top / PT },
        shrunkPt: { w: c.w1 / PT, h: c.h1 / PT },
        edgePx: CLOUD_EDGE,
        padPt: CLOUD_PAD_PT,
        rect: {
          x: num(c.path.getAttribute("x")), y: num(c.path.getAttribute("y")),
          w: num(c.path.getAttribute("width")), h: num(c.path.getAttribute("height")),
          rx: c.path.getAttribute("rx"), ry: c.path.getAttribute("ry"),
        },
        lines,
        mark: part.hl ? (() => {
          const r = part.hl.getBoundingClientRect();
          const s = stage.getBoundingClientRect();
          return { left: (r.left - s.left) / PT, top: (r.top - s.top) / PT, w: r.width / PT, h: r.height / PT };
        })() : null,
      };
    },
  };
  window.GUIDE.ready.then(() => {
    window.GUIDE.auditRows = audit();
    window.GUIDE.geoRows = geometry();
    window.GUIDE.beats = part.beats.map((b) => ({
      move: b.index + 1, start: Number(b.start.toFixed(2)), dur: b.dur, rows: b.rows, hl: !!b.hl,
      note: b.note ? {
        text: b.note.text || (b.note.lines || []).map((l) => (l.html || "").replace(/<[^>]+>/g, "")).join(" / "),
        kind: b.note.kind, from: b.from, to: b.to, keep: !!b.note.keep, hold: b.note.hold || 1,
        multiFrame: isMultiFrameBox(b),
      } : null,
      sub: b.sub ?? null,
    }));
  });
}
