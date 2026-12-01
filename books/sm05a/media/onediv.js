/**
 * One long division, animated — the p1 device for a solution that has a single
 * part (q2, q4). The page's own tex is read back from the rendered array, so the
 * clip never holds a second copy of the maths.
 *
 *   import { boot } from "./onediv.js";
 *   boot({ id, region: [w, h], at: [x, y], width, height, steps, conclAt, moves });
 *
 * `steps` is the answer's box (from solutions.js), `moves` the beats in the order
 * the working makes them, `conclAt` the conclusion block's offset in page points
 * (the reader sets it beside the division). Type is the book's 12.5 px at 1:1:
 * `width` px for `w` page points, nothing scaled.
 *
 * The device, as on p1: every operation lights all the terms it uses at the same
 * moment; SUBTRACT has no callout (the product row is bracketed in place with a
 * red minus); a missing power written as 0 is introduced by a standalone remark.
 * A callout sits at the lower left of the step it belongs to — left edge on the
 * beat's leftmost highlighted ink, top 8 pt under the beat's lowest row — and
 * never over that step. No leaders and no arrow heads anywhere (there is no
 * bring-down in these two questions).
 */
const K = () => window.katex;
const PT_PER_PX = 1;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - x) ** 3;
const step = (t, at, dur = 0.3) => ease(clamp01((t - at) / dur));
const NEVER = Infinity;
const ALWAYS = -1e7;

/** The callout's top: 8 pt under the bottom of the beat's lowest row. */
const CAL_GAP_PT = 8;
const LEAD_IN = 0.9;
/** Every move holds for one beat, 3 s, entry and exit inside it. */
const BEAT = 3.0;
/** Where in a beat the terms all light up together, and go out again. */
const LIGHT = 0.62;
const TAIL = 4.0;

export function boot(spec) {
  const WIDTH = spec.width;
  const HEIGHT = spec.height;
  const FPS = 30;
  const REGION_PT = { w: spec.region[0], h: spec.region[1] };
  const REGION_AT = spec.at;
  /** Distance from the frame's top to the working's first line. Non-zero so the
      first highlight's tint (4 pt of overhang) still starts inside the frame:
      the panel itself must sit 8 pt under the question's ink. */
  const TOP_PT = spec.topPt || 0;
  /** The reader sets the answer block this far in from the region's left edge. */
  const LEFT_PT = spec.leftPt || 0;
  /** Stage px per page point: the region is `w` pt wide and the clip `width` px. */
  const PT = WIDTH / REGION_PT.w;
  const MOVES = spec.moves;
  const STEPS = spec.steps;
  const CONCL_AT = spec.conclAt || [0, 0];

  const stage = document.getElementById("stage");
  const camera = el("div", "camera");
  camera.id = "camera";
  stage.append(camera);

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /** The answer's t() steps: plain text with $…$ set by KaTeX, as the reader does. */
  function inlineHTML(tex, mark) {
    const out = [];
    let i = 0;
    let n = 0;
    while (i < tex.length) {
      const a = tex.indexOf("$", i);
      if (a < 0) { out.push(esc(tex.slice(i))); break; }
      const b = tex.indexOf("$", a + 1);
      if (b < 0) { out.push(esc(tex.slice(i))); break; }
      out.push(esc(tex.slice(i, a)));
      const inner = tex.slice(a + 1, b);
      out.push(K().renderToString(mark ? mark(inner, n) : inner, { throwOnError: false, displayMode: false, trust: () => true }));
      n += 1;
      i = b + 1;
    }
    return out.join("");
  }

  const divTex = (box) => box.steps.find((s) => s.m != null).m;
  const conclTex = (box) => box.steps.filter((s) => s.t != null).map((s) => s.t);

  function el(tag, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }
  function svgEl(tag, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  /* -------------------------------------------------------------- the stage --- */
  const scene = el("div", "scene");
  const behind = el("div", "layer behind");
  const front = el("div", "layer front");
  const partEl = el("div", "part");
  const lines = conclTex(STEPS);
  /* The quotient is the maths of the first conclusion line, the remainder the
     maths of the second; each is marked so the tie-up tints can find it. */
  partEl.innerHTML = `<div class="inner"><div class="block"></div><div class="concl"></div></div>`;
  partEl.querySelector(".block").innerHTML = K().renderToString(`\\displaystyle ${divTex(STEPS)}`, {
    throwOnError: false,
    displayMode: false,
    trust: () => true,
  });
  partEl.querySelector(".concl").innerHTML = lines
    .map((tex, i) => {
      const last = Math.max(0, ((tex.match(/\$/g) || []).length >> 1) - 1);
      return `<div class="cline">${inlineHTML(tex, (inner, n) => (n === last ? `\\htmlClass{tie-${i === 0 ? "q" : "r"}}{${inner}}` : inner))}</div>`;
    })
    .join("");
  scene.append(behind, partEl, front);
  camera.append(scene);

  const inner = partEl.querySelector(".inner");
  const blockEl = partEl.querySelector(".block");
  const conclEl = partEl.querySelector(".concl");

  /* ------------------------------------------------------------------ geometry ---
     KaTeX renders an array as one vlist per column; the rows are its children.
     Within a row every atom is a span; \phantom atoms are drawn in the transparent
     colour, so the visible atoms are exactly the printed ink. */
  function rowElements(node) {
    const col = node.querySelector(".mtable > .col-align-l");
    return [...col.querySelectorAll(".vlist")]
      .map((v) => [...v.children].filter((c) => c.querySelector(":scope > .pstrut")))
      .reduce((a, b) => (b.length > a.length ? b : a), []);
  }

  function visibleAtoms(row) {
    const clear = (node) => /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(node).color);
    const shown = (node) => getComputedStyle(node).visibility !== "hidden";
    const textOf = (node) => {
      let s = "";
      const walk = (n) => {
        if (n.nodeType === 3) { if (n.parentElement && !clear(n.parentElement)) s += n.textContent; return; }
        if (n.nodeType !== 1 || !shown(n)) return;
        for (const c of n.childNodes) walk(c);
      };
      walk(node);
      return s.replace(/[\s\u200b\u200c\u200d\ufeff]/g, "");
    };
    const isAtom = (node) => /^m(ord|bin|rel|open|close|op|inner|frac|sqrt|punct|delim)/.test(String(node.className || ""));
    const out = [];
    for (const node of row.querySelectorAll("*")) {
      if (!isAtom(node) || clear(node)) continue;
      if ([...node.querySelectorAll("*")].some((k) => isAtom(k) && !clear(k) && textOf(k))) continue;
      const text = textOf(node);
      const r = node.getBoundingClientRect();
      if (!text || r.width < 0.01) continue;
      out.push({ el: node, cls: String(node.className), text, x0: r.left, x1: r.right, cy: (r.top + r.bottom) / 2, top: r.top, bottom: r.bottom });
    }
    return out;
  }

  /** The visible atoms after the divider's bracket, split at + and −. */
  function groupTerms(atoms) {
    const terms = [];
    for (const a of atoms) {
      if (/^mbin/.test(a.cls) || !terms.length) {
        terms.push({ atoms: [], text: "", x0: a.x0, x1: a.x1, top: a.top, bottom: a.bottom, cy: a.cy });
      }
      const t = terms[terms.length - 1];
      t.atoms.push(a.el);
      t.text += a.text;
      t.x0 = Math.min(t.x0, a.x0);
      t.x1 = Math.max(t.x1, a.x1);
      t.top = Math.min(t.top, a.top);
      t.bottom = Math.max(t.bottom, a.bottom);
      t.cy = (t.top + t.bottom) / 2;
    }
    return terms;
  }
  function termsFromAtoms(atoms) {
    const bracket = atoms.findIndex((a) => a.text.includes(")"));
    return groupTerms(bracket >= 0 ? atoms.slice(bracket + 1) : atoms);
  }
  function divisorTerms(atoms) {
    const bracket = atoms.findIndex((a) => a.text.includes(")"));
    return groupTerms(bracket >= 0 ? atoms.slice(0, bracket) : atoms);
  }
  function shrinkToInk(r) {
    const h = r.bottom - r.top;
    return { top: r.top + h * 0.20, bottom: r.bottom - h * 0.18, left: r.left, right: r.right };
  }
  function unionRect(list) {
    if (!list.length) return null;
    let box = null;
    for (const r of list) {
      box = box
        ? { top: Math.min(box.top, r.top), bottom: Math.max(box.bottom, r.bottom), left: Math.min(box.left, r.left), right: Math.max(box.right, r.right) }
        : { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    }
    return box;
  }
  function atomInkRects(row, atoms) {
    const out = [];
    for (const a of atoms) {
      const delim = /delim/.test(a.cls) || a.text === ")" || a.text === "(";
      out.push(delim
        ? { top: a.top, bottom: a.bottom, left: a.x0, right: a.x1 }
        : shrinkToInk({ top: a.top, bottom: a.bottom, left: a.x0, right: a.x1 }));
    }
    for (const line of row.querySelectorAll(".underline-line, .overline-line")) {
      const r = line.getBoundingClientRect();
      if (r.width > 0.5 && r.height > 0) out.push({ top: r.bottom - 2, bottom: r.bottom, left: r.left, right: r.right, bar: true });
    }
    return out;
  }
  function inkRectOf(row, atoms) {
    return unionRect(atomInkRects(row, atoms));
  }
  function termsBox(terms) {
    if (!terms.length) return null;
    const x0 = Math.min(...terms.map((t) => t.x0));
    const x1 = Math.max(...terms.map((t) => t.x1));
    const top = Math.min(...terms.map((t) => t.top));
    const bottom = Math.max(...terms.map((t) => t.bottom));
    return { x0, x1, top, bottom, cy: (top + bottom) / 2 };
  }
  function rectFor(spec) {
    const [row, a, b] = spec;
    if (a === "div") return b == null ? part.divLead : termsBox(part.divTerms.slice(b, b + 1));
    if (a === "divall") return termsBox(part.divTerms);
    const terms = part.terms[row];
    if (a == null) return termsBox(terms);
    return termsBox(terms.slice(a, b + 1));
  }
  function textFor(spec) {
    const [row, a, b] = spec;
    if (a === "div") return (b == null ? part.divTerms.slice(0, 1) : part.divTerms.slice(b, b + 1)).map((t) => t.text).join(" ");
    if (a === "divall") return part.divTerms.map((t) => t.text).join(" ");
    const terms = part.terms[row];
    const slice = a == null ? terms : terms.slice(a, b + 1);
    return slice.map((t) => t.text).join(" ");
  }

  /* ------------------------------------------------------------------ layout --- */
  function layout() {
    /* The conclusion stands beside the division, where the reader sets it: the
       same block, at the same top, `CONCL_AT` page points to the right. */
    partEl.style.transform = `translate(${(LEFT_PT * PT).toFixed(2)}px, ${(TOP_PT * PT).toFixed(2)}px) scale(${PT.toFixed(4)})`;
    conclEl.style.left = `${CONCL_AT[0]}px`;
    conclEl.style.top = `${CONCL_AT[1]}px`;
    const b = inner.getBoundingClientRect();
    part.block = { left: b.left, top: b.top, width: b.width, height: b.height };
    window.GUIDE.stack = {
      framePt: [REGION_PT.w, REGION_PT.h],
      atPt: REGION_AT,
      colPt: [Number((blockEl.getBoundingClientRect().width / PT).toFixed(1))],
      partPt: [Number((inner.getBoundingClientRect().height / PT).toFixed(1))],
      conclAtPt: CONCL_AT,
      topPt: TOP_PT,
      fit: 1,
      typePt: 12.5,
    };
    window.GUIDE.fit.left = Math.round(b.left);
    window.GUIDE.fit.scale = PT;
  }

  function overlapArea(a, b) {
    if (!a || !b) return 0;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  }

  /* ------------------------------------------------------------------ overlay --- */
  function buildOverlay(allInk) {
    const scheduled = MOVES.map((m, index) => ({ ...m, index, dur: BEAT }));

    scheduled.forEach((m) => {
      m.targets = m.at.map((spec) => ({ spec, rect: rectFor(spec) })).filter((t) => t.rect);
      m.tints = m.targets.map(({ rect }) => {
        const node = el("div", "tint");
        Object.assign(node.style, {
          left: `${rect.x0 - 6}px`, top: `${rect.top - 4}px`,
          width: `${rect.x1 - rect.x0 + 12}px`, height: `${rect.bottom - rect.top + 8}px`,
        });
        behind.append(node);
        return node;
      });

      if (m.kind === "REMARK") {
        /* The ordering beat is a remark with the label "Rearrange"; a
           0-coefficient remark has no label word at all (teacher, 2026-12-01)
           and keeps only its counter and its sentence. */
        const cap = m.label !== undefined ? m.label : "REMARK";
        const box = el("div", "callout remark");
        box.innerHTML = `<div class="cl-label"><span${/[a-z]/.test(cap) ? ' class="mix"' : ""}>${esc(cap)}</span>` +
          `<span class="cl-step">${m.index + 1} / ${scheduled.length}</span></div>` +
          `<div class="cl-text">${esc(m.note)}</div>`;
        front.append(box);
        m.box = box;
      } else if (m.kind !== "SUBTRACT") {
        const text = m.kind === "MULTIPLY"
          ? [m.tex.slice(0, m.tex.lastIndexOf("=")).trim(), "=" + m.tex.slice(m.tex.lastIndexOf("=") + 1)]
          : [m.tex];
        const box = el("div", "callout");
        box.innerHTML = `<div class="cl-label"><span>${m.kind}</span>` +
          `<span class="cl-step">${m.index + 1} / ${scheduled.length}</span></div>` +
          text.map((line) => `<div class="cl-math">${K().renderToString(`\\displaystyle ${line}`, { throwOnError: false, displayMode: false })}</div>`).join("");
        front.append(box);
        m.box = box;
      }

      if (m.kind === "SUBTRACT") {
        // The product row is m.at[1] by construction: work, product, result.
        const r = rectFor(m.at[1]);
        const cy = r.cy;
        m.bracket = { rect: r, nodes: [] };
        for (const [cls, x] of [["paren", r.x0 - 15], ["paren", r.x1 + 15], ["minus", r.x0 - 46]]) {
          const node = el("span", cls);
          node.textContent = cls === "minus" ? "−" : x < r.x0 ? "(" : ")";
          node.style.left = `${x}px`;
          node.style.top = `${cy}px`;
          node.style.transform = "translate(-50%, -50%)";
          front.append(node);
          m.bracket.nodes.push(node);
        }
        const pbox = m.bracket.nodes[0].getBoundingClientRect();
        const qbox = m.bracket.nodes[1].getBoundingClientRect();
        m.bracket.box = {
          left: pbox.left, right: qbox.right,
          top: Math.min(pbox.top, qbox.top), bottom: Math.max(pbox.bottom, qbox.bottom),
        };
      }
    });

    /* Place each callout at the lower left of the step it belongs to: 8 pt under
       the bottom of the beat's lowest row. When the frame ends before the box
       does, the box goes 8 pt ABOVE that row instead — still clear of its own
       step, over finished work only (the teacher's case for covering finished
       rows), and with the same 8 pt of clearance. `flip` says which happened. */
    scheduled.forEach((m) => {
      if (!m.box) return;
      const h = m.box.offsetHeight;
      const w = m.box.offsetWidth;
      m.rows = [...new Set([...m.at, ...m.show].map(([row]) => row))];
      const targets = [...m.at, ...m.show].map((spec) => rectFor(spec)).filter(Boolean);
      const leftPt = Math.min(...targets.map((r) => r.x0));
      const deepest = m.rows.reduce((a, row) => ((part.ink[row]?.bottom ?? -1) > (part.ink[a]?.bottom ?? -1) ? row : a), m.rows[0]);
      const ink = part.ink[deepest];
      const bottomPt = part.ink[deepest] ? part.ink[deepest].bottom : 0;
      let wantTop = bottomPt + CAL_GAP_PT * PT;
      m.flip = false;
      if (wantTop + h > HEIGHT - 4 && ink) {
        const above = ink.top - CAL_GAP_PT * PT - h;
        if (above >= 4) {
          wantTop = above;
          m.flip = true;
        }
      }
      const left = Math.round(Math.max(4, Math.min(WIDTH - 4 - w, leftPt)));
      /* Ceil keeps a box below its step at least 8 pt clear. A flipped box sits
         ABOVE its step, so the same rounding would eat into that gap: floor it
         instead, which can only push it further away. */
      const rawTop = m.flip ? Math.floor(wantTop) : Math.ceil(wantTop);
      const top = Math.max(4, Math.min(HEIGHT - 4 - h, rawTop));
      m.shift = { dx: Number((left - leftPt).toFixed(1)), dy: Number((top - wantTop).toFixed(1)) };
      Object.assign(m.box.style, { left: `${left}px`, top: `${top}px` });
      m.boxRect = { left, top, w, h, bottom: top + h, right: left + w };
      m.gapPt = Number((m.flip ? (ink.top - m.boxRect.bottom) / PT : (m.boxRect.top - bottomPt) / PT).toFixed(2));

      const own = m.rows.map((row) => part.ink[row]).filter(Boolean);
      m.own = { px: own.reduce((n, inkRect) => n + overlapArea(m.boxRect, inkRect), 0) };
      m.over = allInk
        .filter((inkRect) => !(inkRect.row != null && m.rows.includes(inkRect.row)))
        .map((inkRect) => ({ part: spec.id, row: inkRect.row, px: Math.round(overlapArea(m.boxRect, inkRect)) }))
        .filter((c) => c.px > 0);
      m.overPx = m.over.reduce((n, c) => n + c.px, 0);
    });

    part.moves = scheduled;

    /* The conclusion's own tie-ups: the quotient in blue, the remainder in green. */
    const qt = conclEl.querySelector(".tie-q");
    const rt = conclEl.querySelector(".tie-r");
    /** A DOM node or a measured ink rect, as {left, top, width, height} in stage px. */
    const asRect = (x) => {
      if (!x) return null;
      if (typeof x.getBoundingClientRect === "function") {
        const r = x.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      }
      return { left: x.x0, top: x.top, width: x.x1 - x.x0, height: x.bottom - x.top };
    };
    const tintOf = (what, cls) => {
      const r = asRect(what);
      if (!r) return null;
      const tint = el("div", `tint ${cls}`);
      Object.assign(tint.style, {
        left: `${r.left - 6}px`, top: `${r.top - 4}px`,
        width: `${r.width + 12}px`, height: `${r.height + 8}px`,
      });
      behind.append(tint);
      return tint;
    };
    part.tie = {
      blue: [tintOf(qt, "blue"), tintOf(termsBox(part.terms[0]), "blue")].filter(Boolean),
      green: [tintOf(rt, "green"), tintOf(termsBox(part.terms[part.terms.length - 1]), "green")].filter(Boolean),
    };
  }

  /* ------------------------------------------------------------------- build --- */
  const part = { el: partEl, behind, front, concl: conclEl, inner };
  function measure() {
    part.rows = rowElements(partEl);
    part.atoms = part.rows.map(visibleAtoms);
    part.terms = part.atoms.map(termsFromAtoms);
    part.divTerms = divisorTerms(part.atoms[1]);
    part.divLead = termsBox(part.divTerms.slice(0, 1));
    part.ink = part.rows.map((row, i) => inkRectOf(row, part.atoms[i]));
    // The conclusion is ink too: a box may lie over it, and that is reported.
    const range = document.createRange();
    range.selectNodeContents(conclEl);
    const crects = [...range.getClientRects()];
    part.conclInk = crects.length ? unionRect(crects) : null;
    const allInk = [
      ...part.ink.map((r, row) => r && { row, ...r }),
      part.conclInk && { row: "concl", ...part.conclInk },
    ].filter(Boolean);
    buildOverlay(allInk);
  }

  /* ---------------------------------------------------------------- timeline --- */
  function applySchedule() {
    let t = LEAD_IN;
    for (const m of part.moves) { m.s = t; t += m.dur; }
    part.lastEnd = t;
    part.conclAt = t + 0.5;
    part.blueAt = t + 1.2;
    part.greenAt = t + 2.2;
    part.end = t + TAIL;
    const n = part.rows.length;
    part.rowTime = new Array(n).fill(NEVER);
    part.termTime = part.terms.map((ts) => new Array(ts.length).fill(NEVER));
    part.rowTime[1] = ALWAYS;
    part.terms[1].forEach((_, k) => { part.termTime[1][k] = ALWAYS; });
    part.rowTime[0] = ALWAYS;
    for (const m of part.moves) {
      const at = m.s + LIGHT;
      for (const [row, a, b] of m.show) {
        if (a == null) {
          part.rowTime[row] = at;
          part.terms[row].forEach((_, k) => { if (part.termTime[row][k] === NEVER) part.termTime[row][k] = ALWAYS; });
        } else {
          if (part.rowTime[row] === NEVER) part.rowTime[row] = ALWAYS;
          for (let k = a; k <= b; k++) part.termTime[row][k] = at;
        }
      }
    }
  }

  /* ------------------------------------------------------------------ render --- */
  function render(t) {
    part.rows.forEach((row, r) => {
      const rt = part.rowTime[r];
      const master = rt === NEVER ? 0 : rt === ALWAYS ? 1 : step(t, rt, 0.32);
      row.style.opacity = String(master);
      part.terms[r].forEach((term, k) => {
        const tt = part.termTime[r][k];
        const o = tt === NEVER ? 0 : tt === ALWAYS ? 1 : step(t, tt, 0.30);
        if (term.shown !== o) {
          term.shown = o;
          for (const atom of term.atoms) atom.style.opacity = String(o);
        }
      });
    });

    for (const m of part.moves) {
      const u = t - m.s;
      const dev = step(u, LIGHT, 0.30) * (1 - step(u, m.dur - 0.52, 0.30));
      for (const tint of m.tints) tint.style.opacity = String(dev);
      if (m.box) {
        const vis = step(u, 0.02, 0.24) * (1 - step(u, m.dur - 0.46, 0.28));
        m.box.style.opacity = String(vis);
      }
      if (m.bracket) {
        const vis = step(u, 0.25, 0.28) * (1 - step(u, m.dur - 0.50, 0.30));
        for (const node of m.bracket.nodes) node.style.opacity = String(vis);
      }
    }

    part.concl.style.opacity = String(step(t, part.conclAt, 0.35));
    for (const node of part.tie.blue) node.style.opacity = String(step(t, part.blueAt, 0.30));
    for (const node of part.tie.green) node.style.opacity = String(step(t, part.greenAt, 0.30));
  }

  /* ------------------------------------------------------------------- audit --- */
  const norm = (s) => s
    .replace(/−/g, "-")
    .replace(/\\left|\\right|\\,|\\;|\\!|\\div/g, "")
    .replace(/[{}^_\s]/g, "")
    .replace(/^\+/, "");
  const dropZero = (s) => s.replace(/[+-]0x(\d)?/g, "");
  const same = (a, b) => dropZero(norm(a)) === dropZero(norm(b));
  const rhsOf = (tex) => {
    const at = tex.lastIndexOf("=");
    return at >= 0 ? tex.slice(at + 1) : tex;
  };
  function monomial(text) {
    const s = text.replace(/−/g, "-").replace(/\+/g, "");
    const m = /^([+-]?)(\d*)(?:x(\d*))?$/.exec(s);
    if (!m) return null;
    const coef = (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : Number(m[2]));
    if (!s.includes("x") && m[2] === "") return null;
    const power = m[3] === undefined ? 0 : m[3] === "" ? 1 : Number(m[3]);
    return [power, coef];
  }
  function polyOf(terms) {
    const p = new Map();
    for (const t of terms) {
      const m = monomial(t.text);
      if (!m) return null;
      p.set(m[0], (p.get(m[0]) || 0) + m[1]);
    }
    return p;
  }
  function subtractOk(m) {
    const work = polyOf(m.at[0][1] == null ? part.terms[m.at[0][0]] : part.terms[m.at[0][0]].slice(m.at[0][1], m.at[0][2] + 1));
    const prod = polyOf(part.terms[m.at[1][0]]);
    const res = polyOf(m.show[0][1] == null ? part.terms[m.show[0][0]] : part.terms[m.show[0][0]].slice(m.show[0][1], m.show[0][2] + 1));
    if (!work || !prod || !res) return false;
    for (const p of new Set([...work.keys(), ...prod.keys(), ...res.keys()])) {
      if ((work.get(p) || 0) - (prod.get(p) || 0) !== (res.get(p) || 0)) return false;
    }
    return true;
  }

  function audit() {
    const out = [];
    part.moves.forEach((m, i) => {
      const targets = m.at.map((spec) => ({ spec, text: textFor(spec) }));
      const shows = m.show.map((spec) => ({ spec, text: textFor(spec) }));
      let ok = true;
      let check = m.tex || "—";
      if (m.kind === "REMARK") {
        check = m.note;
      } else if (m.kind === "DIVIDE" || m.kind === "MULTIPLY") {
        check = rhsOf(m.tex);
        ok = shows.every((s) => same(s.text, check));
      } else if (m.kind === "SUBTRACT") {
        check = `${textFor(m.at[0])} − ${textFor(m.at[1])}`;
        ok = subtractOk(m);
      }
      out.push({
        part: spec.id, move: i + 1, label: m.kind,
        /* What the box shows above the sentence: "" for a 0-coefficient remark,
           "Rearrange" for the ordering beat. */
        caption: m.label !== undefined ? m.label : m.kind,
        // The specs it highlights, so the audit can say which terms lit.
        atSpecs: m.at,
        atTexts: m.at.map((spec) => textFor(spec)),
        note: m.note || "",
        start: Number(m.s.toFixed(2)), dur: m.dur,
        callout: m.kind === "REMARK" ? m.note : m.tex ? m.tex.replace(/[{}]/g, "").replace(/\\div/g, " ÷ ") : "—",
        points: targets.map((t) => `${t.spec[0]} ${t.text}`).join(" + "),
        shows: shows.map((s) => `${s.spec[0]} ${s.text}`).join(" + "),
        check: check.replace(/[{}]/g, "").replace(/\\div/g, " ÷ "),
        remark: m.kind === "REMARK",
        ok,
        ownPx: m.own ? m.own.px : 0,
        overPx: m.overPx ?? 0,
        over: (m.over || []).map((c) => `${c.row}`).join(","),
        shift: m.shift ? [m.shift.dx, m.shift.dy] : [0, 0],
      });
    });
    return out;
  }

  function geometry() {
    const out = [];
    for (const m of part.moves) {
      const row = { part: spec.id, move: m.index + 1, label: m.kind, start: Number(m.s.toFixed(2)) };
      if (m.boxRect) {
        const r = m.boxRect;
        row.box = { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), w: Math.round(r.w), h: Math.round(r.h) };
        row.clipped = r.left < 2 || r.top < 2 || r.right > WIDTH - 2 || r.bottom > HEIGHT - 2;
        row.rows = m.rows || [];
        row.ownPx = Math.round(m.own ? m.own.px : 0);
        row.gapPt = m.gapPt;
        row.flip = !!m.flip;
        row.overPx = Math.round(m.overPx ?? 0);
        row.over = m.over || [];
        row.shift = m.shift || { dx: 0, dy: 0 };
        row.leaders = 0;
      }
      if (m.bracket) {
        const b = m.bracket.box;
        row.bracket = { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom) };
        const own = new Set([m.at[1][0]]);
        let hits = 0;
        for (let k = 0; k < part.ink.length; k++) {
          if (own.has(k) || !part.ink[k]) continue;
          const ink = part.ink[k];
          if (b.left < ink.right && b.right > ink.left && b.top < ink.bottom && b.bottom > ink.top) hits++;
        }
        row.crossings = hits;
        row.clipped = b.left < 0 || b.right > WIDTH || b.top < 0 || b.bottom > HEIGHT;
      }
      out.push(row);
    }
    return out;
  }

  /* -------------------------------------------------------------------- boot --- */
  const DURATION = LEAD_IN + MOVES.length * BEAT + TAIL;

  const ready = document.fonts.ready.then(() => {
    layout();
    measure();
    applySchedule();
    render(0);
    return true;
  });

  window.GUIDE = {
    width: WIDTH, height: HEIGHT, fps: FPS, duration: DURATION,
    ready, render, audit, geometry,
    frameCount: Math.round(DURATION * FPS),
    fit: { scale: PT, left: 0 },
    columns: () => [{ leftPt: 0, topPt: TOP_PT, widthPt: Number((part.block.width / PT).toFixed(2)), heightPt: Number((part.block.height / PT).toFixed(2)) }],
    inkRects: () => part.ink,
    /** Each array row's baseline, in page points: the like-for-like y check. */
    baselines: () => part.rows.map((r) => {
      const p = r.querySelector(".pstrut");
      return p ? Number((p.getBoundingClientRect().bottom / PT).toFixed(2)) : null;
    }),
    labels: () => [],
    leaders: () => [],
    /* The region in page points, and the highest ink in the frame (frame pt).
       The audit measures the teacher's clearance from these two: the first
       highlight's tint overhangs the ink by 4 pt, so the visible top of the
       animation is topInkPt - 4. */
    region: { at: REGION_AT, pt: [REGION_PT.w, REGION_PT.h] },
    topInkPt: () => Math.min(...part.ink.filter(Boolean).map((r) => r.top)),
  };
  window.GUIDE.ready.then(() => {
    window.GUIDE.auditRows = audit();
    window.GUIDE.geoRows = geometry();
  });
  void PT_PER_PX;
  void svgEl;
}
