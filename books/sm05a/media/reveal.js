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
 * its ink, and the cloud's dots are the only pointer.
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
/** Typography, in stage px: the frame is PT px per page point, so 10 pt of the
    page is 10·PT px here. Every ink rect and every box below is in those px. */
const NOTE_PX = 30;
const CLOUD_PX = 33.33;
const CLOUD_LINEH = 1.28;
const CLOUD_PAD = 33.33;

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
  function katexRows(ln) {
    const lx = ln.querySelector(".lx");
    if (!lx) return [];
    const col = lx.querySelector(".mtable > .col-align-l");
    if (!col) return [lx];
    const vl = [...col.querySelectorAll(".vlist")]
      .map((v) => [...v.children].filter((c) => c.querySelector(":scope > .pstrut")))
      .reduce((a, b) => (b.length > a.length ? b : a), []);
    return vl.length ? vl : [lx];
  }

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

  const overlap = (a, b) => {
    if (!a || !b) return 0;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  };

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
        subs: katexRows(ln).map((sub) => ({ el: sub, ink: inkOf(sub) })),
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
      /* "clear": right of the widest ink the beat itself puts down (3 pt clear),
         so a note beside the last group can never touch its "or" line. */
      if (note.left === "clear") left = Math.max(...b.rows.map((i) => part.rows[i].ink.right)) + 3 * PT;
      let top;
      if (note.align === "center") top = (target.top + target.bottom) / 2 - h / 2;
      else if (note.align === "rowtop") top = r.box.top;
      else if (note.align === "below") top = (part.cloud ? part.cloud.top + 2 * CLOUD_PAD + part.cloud.lineH : target.bottom) + 8 * PT;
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
    c.lineH = CLOUD_PX * CLOUD_LINEH;
    c.lines = c.spec.lines.map((html) => {
      const line = el("div", "cl");
      line.innerHTML = html;
      line.style.left = `${CLOUD_PAD}px`;
      node.append(line);
      return line;
    });
    front.append(node);
    c.w = c.lines.map((line) => line.offsetWidth + 2 * CLOUD_PAD);
    c.left = part.rows[0].ink.right + 26 * PT;
    c.top = 2;
    c.dots = [0, 1, 2].map(() => {
      const d = el("div", "dot");
      front.append(d);
      return d;
    });
    Object.assign(node.style, { left: `${c.left}px`, top: `${c.top}px` });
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
    let shown = 0;
    for (let k = 0; k < c.at.length; k++) shown += step(t, c.at[k], 0.3);
    const n = Math.max(1, Math.min(c.at.length, shown));
    const wFull = Math.max(...c.w.slice(0, Math.max(1, Math.ceil(n))));
    const w = (1 - shrink) * wFull + shrink * c.w[c.w.length - 1];
    const h = 2 * CLOUD_PAD + (1 - shrink) * n * c.lineH + shrink * c.lineH;
    Object.assign(c.node.style, { width: `${w}px`, height: `${h}px`, opacity: String(fadeIn) });
    c.lines.forEach((line, k) => {
      const own = step(t, c.at[k], 0.3);
      const last = k === c.lines.length - 1;
      const lift = last ? shrink * (c.lines.length - 1) * c.lineH : 0;
      line.style.opacity = String(own * (last ? 1 : drop));
      line.style.top = `${CLOUD_PAD + k * c.lineH - lift}px`;
    });
    /* Three dots march from the first row's ink to the cloud's left edge: the
       cloud's tail, in the only gap the working leaves it. */
    const ink = part.rows[0].ink;
    const cy = (ink.top + ink.bottom) / 2;
    c.dots.forEach((d, k) => {
      const r = (2 + k * 1.2) * PT;
      Object.assign(d.style, {
        width: `${r * 2}px`, height: `${r * 2}px`,
        left: `${ink.right + (4 + k * 7) * PT - r}px`, top: `${cy + (2 - k * 4) * PT - r}px`, opacity: String(fadeIn),
      });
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
      b.ownPx = Math.round(b.rows.reduce((n, i) => n + overlap(b.rect, part.rows[i].ink), 0));
      b.over = b.rect
        ? shown.filter((r) => !b.rows.includes(r.i)).map((r) => ({ row: r.i, px: Math.round(overlap(b.rect, r.ink)) })).filter((c) => c.px > 0)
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
