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
  const TAIL = spec.tail ?? 2.2;
  /* The clock, known before anything is measured. With a cloud, beat 1 carries the
     bubble's first line and the next line is a beat away; the last line holds one
     beat, then the bubble shrinks (1 s) and the working carries on. */
  const CLOUD_DIR = spec.cloud ? (spec.cloud.lineDur ?? BEAT) : 0;
  const CLOUD_END = spec.cloud ? spec.cloud.lines.length * CLOUD_DIR + 1.0 : BEAT;
  const DUR = CLOUD_END + (spec.beats.length - 1) * BEAT + TAIL;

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
      out.push(K().renderToString(tex.slice(a + 1, b), { throwOnError: false, displayMode: false }));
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
  function inkBands(node) {
    const hidden = (n, stop) => {
      for (let p = n; p && p !== stop; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.visibility === "hidden" || /rgba\(0, 0, 0, 0\)|transparent/.test(cs.color)) return true;
      }
      return false;
    };
    const isAtom = (n) => /^m(ord|bin|rel|open|close|op|inner|frac|sqrt|punct|delim)/.test(String(n.className || ""));
    const textOf = (n) => n.textContent.replace(/[\s\u200b\u200c\u200d\ufeff]/g, "");
    const rects = [];
    for (const n of node.querySelectorAll("*")) {
      if (!isAtom(n) || hidden(n, node)) continue;
      if ([...n.querySelectorAll("*")].some((k) => isAtom(k) && !hidden(k, node) && textOf(k))) continue;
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
    const plan = spec.beats.map((b, i) => ({ ...b, index: i, start: 0, dur: BEAT }));
    plan[0].start = 0;
    let t;
    if (spec.cloud) {
      part.cloud = {
        spec: spec.cloud,
        at: spec.cloud.lines.map((_, k) => k * CLOUD_DIR),
        dir: CLOUD_DIR,
        shrinkAt: spec.cloud.lines.length * CLOUD_DIR,
        shrinkDur: 1.0,
      };
      t = part.cloud.shrinkAt + part.cloud.shrinkDur;
    } else {
      t = BEAT;
    }
    for (let i = 1; i < plan.length; i++) { plan[i].start = t; t += BEAT; }
    part.plan = plan;
    part.end = DUR;
    part.rowAt = new Array(rows.length).fill(NEVER);
    for (const b of plan) for (const row of b.rows) part.rowAt[row] = b.start;
    part.rowAt[plan[0].rows[0]] = ALWAYS;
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
      const h = b.node.offsetHeight;
      let left = note.left === "cloud" && part.cloud ? part.cloud.left : column;
      /* "firstrow": right of the first visible row of the group it names (the
         other rows' long tails are lower down and do not block it). */
      if (note.left === "firstrow") {
        const rowsInGroup = part.rows[anchor.row].subs;
        left = (rowsInGroup.length ? rowsInGroup[0].ink.right : r.ink.right) + SIDE_GAP_PT * PT;
      }
      let top;
      if (note.align === "center") top = (target.top + target.bottom) / 2 - h / 2;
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
      if (left + w > WIDTH - 4) left = WIDTH - 4 - w;
      if (left < 4) left = 4;
      if (top + h > HEIGHT - 4) top = HEIGHT - 4 - h;
      if (top < 2) top = 2;
      Object.assign(b.node.style, { left: `${left}px`, top: `${top}px` });
      b.rect = { left, top, right: left + w, bottom: top + h, w, h };
      b.gapPt = Number(((b.rect.top - target.top) / PT).toFixed(2));
    }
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
    /* The lines live in their own clipped box: the bubble may paint half an edge
       outside its box, the text may not. */
    const clip = el("div", "cloud-clip");
    node.append(clip);
    c.lines = c.spec.lines.map((html) => {
      const line = el("div", "cl");
      line.innerHTML = html;
      line.style.fontSize = `${TYPE_PT * PT}px`;
      line.style.height = `${CLOUD_LINE_PT * PT}px`;
      line.style.lineHeight = `${CLOUD_LINE_PT * PT}px`;
      line.style.left = `${CLOUD_PAD_X * PT}px`;
      clip.append(line);
      return line;
    });
    front.append(node);
    /* The bubble is drawn at its full three-line size from the first line on
       (teacher, 2026-12-01) and only shrinks once, to this last line's size. */
    c.w3 = Math.max(...c.lines.map((line) => line.offsetWidth)) + 2 * CLOUD_PAD_X * PT;
    c.w1 = c.lines[c.lines.length - 1].offsetWidth + 2 * CLOUD_PAD_X * PT;
    c.h3 = (CLOUD_PAD_T + c.lines.length * CLOUD_LINE_PT + CLOUD_PAD_B) * PT;
    c.h1 = (CLOUD_PAD_T + CLOUD_LINE_PT + CLOUD_PAD_B) * PT;
    c.left = part.rows[0].ink.right + CLOUD_GAP_PT * PT;
    c.top = 2 * PT;
    /* One closed path, drawn once in the design points and then scaled into the
       bubble's current box (so the shrink is a transform, not a redraw). */
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", cloudPath());
    path.setAttribute("vector-effect", "non-scaling-stroke");
    c.group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    c.group.append(path);
    svg.append(c.group);
    c.path = path;
    Object.assign(node.style, { left: `${c.left}px`, top: `${c.top}px`, width: `${c.w3}px`, height: `${c.h3}px` });
    sizeCloud(c, c.w3, c.h3);
  }

  /** Put the bubble's path into a w × h box: the path is drawn in the design
      points CLOUD_SPACE, so the box is a scale — the same cloud at every size. */
  function sizeCloud(c, w, h) {
    c.shownW = w;
    c.shownH = h;
    c.svg.setAttribute("width", w);
    c.svg.setAttribute("height", h);
    c.group.setAttribute("transform", `scale(${(w / CLOUD_SPACE[0]).toFixed(5)} ${(h / CLOUD_SPACE[1]).toFixed(5)})`);
  }

  /** The cloud, as points on one closed outline in a unit square (x right, y
      down): four bumps over the top (the middle one biggest), a big arc down each
      side and two shallow bumps under the bottom (teacher's reference,
      2026-12-01). The curve through them is drawn by `cloudPath()`. */
  const CLOUD_DESIGN = [
    [0.000, 0.460], [0.028, 0.300], [0.075, 0.200], [0.130, 0.080],
    [0.205, 0.190], [0.295, 0.035], [0.390, 0.165], [0.500, 0.000],
    [0.615, 0.175], [0.720, 0.050], [0.800, 0.180], [0.900, 0.210],
    [0.965, 0.280], [1.000, 0.425], [0.972, 0.610], [0.910, 0.790],
    [0.790, 0.900], [0.630, 0.865], [0.470, 0.920], [0.320, 0.885],
    [0.180, 0.905], [0.080, 0.855], [0.022, 0.730], [0.004, 0.590],
  ];

  /** The design box the outline is fitted to, in page points. */
  const CLOUD_SPACE = [205, 80];

  /** A closed smooth loop through `pts`, as cubic segments [p0, c1, c2, p1].
      Centripetal Catmull-Rom (alpha = 0.5) and not the uniform one: where the
      points are unevenly spaced — which a bumpy outline is — the uniform form
      overshoots and can even loop back on itself. The control points on either
      side of every join are collinear by construction, so the outline has no
      corner anywhere (no cusp between the bumps). */
  function cloudSegments(pts) {
    const n = pts.length;
    const t = [0];
    for (let i = 1; i <= n + 2; i++) {
      const a = pts[(i - 1) % n];
      const b = pts[i % n];
      t.push(t[i - 1] + Math.sqrt(Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), 1e-6)));
    }
    const segs = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const k1 = (t[i + 2] - t[i + 1]) / (3 * (t[i + 2] - t[i]));
      const k2 = (t[i + 2] - t[i + 1]) / (3 * (t[i + 3] - t[i + 1]));
      segs.push([
        p1,
        [p1[0] + (p2[0] - p0[0]) * k1, p1[1] + (p2[1] - p0[1]) * k1],
        [p2[0] - (p3[0] - p1[0]) * k2, p2[1] - (p3[1] - p1[1]) * k2],
        p2,
      ]);
    }
    return segs;
  }

  /** The loop as one closed `d` of cubic Béziers, mapped so its outline fills
      CLOUD_SPACE exactly (the bbox of the curve, not of the points). */
  function cloudPath() {
    const segs = cloudSegments(CLOUD_DESIGN);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const at = (seg, s) => {
      const u = 1 - s;
      return [
        u * u * u * seg[0][0] + 3 * u * u * s * seg[1][0] + 3 * u * s * s * seg[2][0] + s * s * s * seg[3][0],
        u * u * u * seg[0][1] + 3 * u * u * s * seg[1][1] + 3 * u * s * s * seg[2][1] + s * s * s * seg[3][1],
      ];
    };
    for (const seg of segs) {
      for (let k = 0; k <= 24; k++) {
        const [x, y] = at(seg, k / 24);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
    const sx = CLOUD_SPACE[0] / (x1 - x0);
    const sy = CLOUD_SPACE[1] / (y1 - y0);
    const map = (p) => [(p[0] - x0) * sx, (p[1] - y0) * sy];
    const f = (v) => v.toFixed(3);
    const d = [];
    segs.forEach((seg, i) => {
      const a = map(seg[0]);
      const c1 = map(seg[1]);
      const c2 = map(seg[2]);
      const b = map(seg[3]);
      if (i === 0) d.push(`M${f(a[0])} ${f(a[1])}`);
      d.push(`C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(b[0])} ${f(b[1])}`);
    });
    d.push("Z");
    return d.join(" ");
  }

  /* ------------------------------------------------------------------- render --- */
  function render(t) {
    part.rows.forEach((r) => {
      const at = part.rowAt[r.i];
      const o = at === NEVER ? 0 : at === ALWAYS ? 1 : step(t, at, 0.34);
      r.ln.style.opacity = String(o);
    });

    for (const b of part.beats) {
      if (!b.node) continue;
      const o = step(t, b.from, 0.26) * (1 - step(t, b.to - 0.3, 0.3));
      b.node.style.opacity = String(o);
    }

    const c = part.cloud;
    if (!c) return;
    const fadeIn = step(t, 0.18, 0.4);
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
      const lift = last ? shrink * (c.lines.length - 1) * CLOUD_LINE_PT * PT : 0;
      line.style.opacity = String(own * (last ? 1 : drop));
      line.style.top = `${CLOUD_PAD_T * PT + k * CLOUD_LINE_PT * PT - lift}px`;
    });
  }

  /* -------------------------------------------------------------------- audit --- */
  function audit() {
    return part.beats.map((b) => {
      const shown = b.rows.map((i) => part.rows[i]);
      const text = shown.map((r) => r.ln.textContent.replace(/\s+/g, " ").trim()).join(" | ");
      return {
        part: spec.id, move: b.index + 1,
        label: b.note ? (b.note.kind === "remark" ? "REMARK" : "NOTE") : "REVEAL",
        caption: b.note ? b.note.kind : "reveal",
        note: b.note ? b.note.text : "",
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
      const row = { part: spec.id, move: b.index + 1, label: b.note ? b.note.kind : "REVEAL", start: Number(b.start.toFixed(2)) };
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
    planBeats();
    part.beats = part.plan.map((b, i) => ({
      ...b,
      node: b.note ? buildNote(b, i) : null,
      from: b.note ? b.start + 0.12 : null,
      to: b.note ? (b.note.keep ? part.end + 5 : b.start + BEAT - 0.34) : null,
    }));
    buildCloud();
    placeNotes();
    for (const b of part.beats) {
      const shown = part.rows.filter((r) => part.rowAt[r.i] <= b.start);
      /* Measured against the visible rows, not the line's whole box: a note may
         sit beside the empty right part of a row and still cover nothing. */
      b.ownPx = Math.round(b.rows.reduce((n, i) => n + part.rows[i].subs.reduce((m, s) => m + overlap(b.rect, s.ink), 0), 0));
      b.over = b.rect
        ? shown.filter((r) => !b.rows.includes(r.i)).map((r) => ({ row: r.i, px: Math.round(r.subs.reduce((m, s) => m + overlap(b.rect, s.ink), 0)) })).filter((c) => c.px > 0)
        : [];
      b.overPx = b.over.reduce((n, c) => n + c.px, 0);
    }
    render(0);
    return true;
  });

  window.GUIDE = {
    device: "reveal",
    id: spec.id,
    width: WIDTH, height: HEIGHT, fps: FPS, duration: DUR,
    beat: BEAT,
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
    /** The bubble's silhouette, for tools/qa/cloud_path_probe.mjs: the path in
        design points plus the outline's own points. */
    cloudShape: () => (part.cloud ? {
      d: part.cloud.path.getAttribute("d"),
      space: CLOUD_SPACE,
      points: CLOUD_DESIGN,
      boxPx: { w: Number(part.cloud.w3.toFixed(2)), h: Number(part.cloud.h3.toFixed(2)) },
      shrunkPx: { w: Number(part.cloud.w1.toFixed(2)), h: Number(part.cloud.h1.toFixed(2)) },
    } : null),
  };
  window.GUIDE.ready.then(() => {
    window.GUIDE.auditRows = audit();
    window.GUIDE.geoRows = geometry();
    window.GUIDE.beats = part.beats.map((b) => ({
      move: b.index + 1, start: Number(b.start.toFixed(2)), dur: b.dur, rows: b.rows,
      note: b.note ? { text: b.note.text, kind: b.note.kind, from: b.from, to: b.to, keep: !!b.note.keep } : null,
    }));
  });
}
