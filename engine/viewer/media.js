import { BOOK, BOOK_DIR, loadVideo } from "../book.js";

const PAGE_W = 595.32;
/** Half the play button: it straddles the panel's top-right corner. */
const HALF = 12;
/** Clearance between the button and the page edge. */
const EDGE = 4;

/**
 * Animations (book.json "media") laid over the printed summary panels they
 * replace. The poster is the last frame, so a panel that is never played still
 * reads like the printed one.
 *
 * Each panel carries its own controls: the play/pause/replay button on the top
 * right, and a scrubber along an edge of the panel. `item.scrub` places it in
 * page points — `{ left, width, bottom, height }`, or `{ right }` instead of
 * `width` — because only the book knows which corner its clip keeps empty; the
 * default is a full-width bar along the bottom. The scrubber is the one part of
 * a panel that takes pointer events, so the pen still draws everywhere else.
 */
export function addMedia(pageNo, overlay) {
  for (const [n, item] of (BOOK.media || []).entries()) {
    if (item.page !== pageNo) continue;
    const [x0, y0, x1, y1] = item.region;
    const box = document.createElement("div");
    box.className = "media";
    // A page can hold more than one panel (q2 and q4 share a page), so each one
    // names its own index; QA and debugging can then point at one of them.
    box.dataset.media = String(n);
    Object.assign(box.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
    const video = document.createElement("video");
    // Versioned with the rest of the book's data, so a release replaces the clip
    // itself and not only the words around it (sw.js keeps an unversioned copy
    // for the offline case). A failed versioned url is retried once without it.
    Object.assign(video, { muted: true, playsInline: true, preload: "metadata" });
    video.setAttribute("playsinline", "");
    video.setAttribute("muted", "");
    loadVideo(video, BOOK_DIR + item.src, BOOK_DIR + item.poster);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "media-play";
    button.dataset.media = String(n);
    // item.ctrl = [dx, dy] (pt) nudges the button off the panel's top-right corner, for a panel whose
    // printed frame line runs through that corner; +dx moves it right, +dy moves it down. Omitted = 0.
    const [dx, dy] = item.ctrl || [0, 0];
    button.style.right = `${-Math.min(HALF, PAGE_W - EDGE - x1) - dx}px`;
    button.style.top = `${-Math.min(HALF, y0 - EDGE) + dy}px`;
    const title = item.title || "Play the animation";
    const label = (text, what) => {
      button.textContent = text;
      button.title = what;
      button.setAttribute("aria-label", what);
    };
    label("▶", title);
    /* A panel that has never been played shows nothing but its controls
       (teacher, 2026-12-02). The poster is the clip's own first frame, so without
       a cover the answer's first line was on show before play was pressed.

       Two covers, because one of them turned out not to be enough: the video (and
       its poster) is HIDDEN until the clip is started, and a white curtain over it
       is the second line of defence. The first version relied on the curtain alone,
       and a browser that promotes the video to its own compositing layer painted
       the poster OVER a sibling div, whatever the z-index said (teacher's second
       round, 2026-12-03). `visibility` cannot be beaten by layer order, and it is
       set inline as well as in styles.css so a stale stylesheet cannot undo it.

       The curtain is exactly the video's rectangle, white, painted after the video
       (same z-index 0) and before the ink canvases, which are LATER SIBLINGS of the
       overlay this panel lives in; it takes no pointer events, so the pen still
       draws and the button and scrubber still work. It lifts for good the first
       time the clip is played or seeked away from 0 and never comes back —
       dragging to 0 must not blank the panel again. */
    const curtain = document.createElement("div");
    curtain.className = "media-curtain";
    curtain.setAttribute("aria-hidden", "true");
    video.style.visibility = "hidden";
    const lift = () => {
      box.classList.add("media-started");
      video.style.visibility = "";
    };
    video.addEventListener("play", () => { box.classList.add("playing"); lift(); label("❚❚", "Pause the animation"); });
    video.addEventListener("pause", () => {
      box.classList.remove("playing");
      label(video.ended ? "↻" : "▶", video.ended ? "Replay the animation" : "Resume the animation");
    });
    box.append(video, curtain, button);

    /* ---------- the hints ---------- */
    /* Printed ink that lights up with the clip: a colour band in page points over
       the words a beat is about (teacher, 2026-12-02 — the printed question line
       is above the panel, so the clip itself cannot light it). The band lives in
       the page's overlay: above the paper, below the ink layer, and never part of
       the PDF export, which draws the page image, the answers and the strokes
       only. Its opacity follows the clip's own clock, so pause, seek and the
       scrubber all keep it on the right frame; once its fade is over it is gone
       from the page (visibility hidden) and comes back only if the clip is sought
       back into its window. */
    /* A clip may carry several bands (teacher, 2026-12-02): each keeps its own
       window and carries its index, so the QA probe can walk them all. */
    const hints = (item.hints || []).map((hint, k) => {
      const [hx0, hy0, hx1, hy1] = hint.at;
      const node = document.createElement("div");
      node.className = "media-hint";
      node.dataset.media = String(n);
      node.dataset.hint = String(k);
      Object.assign(node.style, {
        left: `${hx0}px`,
        top: `${hy0}px`,
        width: `${hx1 - hx0}px`,
        height: `${hy1 - hy0}px`,
        background: hint.color || "#e00000",
      });
      overlay.append(node);
      return { node, from: hint.from ?? 0, fadeIn: hint.fadeIn ?? 0.35, fade: hint.fade || null, max: hint.opacity ?? 0.42 };
    });
    const paintHints = () => {
      const t = video.currentTime || 0;
      /* At rest on frame 0 the page is still the printed page: no band until the
         clip has started (or been seeked into). */
      const started = !video.paused || t > 0.02;
      for (const h of hints) {
        let o = 0;
        if (started && t >= h.from) {
          if (h.fadeIn > 0) {
            const u = Math.min(1, Math.max(0, (t - h.from) / h.fadeIn));
            o = h.max * (1 - (1 - u) ** 3);
          } else {
            o = h.max;
          }
        }
        if (h.fade) {
          const [f0, f1] = h.fade;
          const k = Math.min(1, Math.max(0, (t - f0) / Math.max(0.001, f1 - f0)));
          o *= 1 - k;
        }
        h.node.style.opacity = String(o.toFixed(3));
        h.node.style.visibility = o > 0.002 ? "visible" : "hidden";
      }
      paintTexts(started, t);
    };

    /* ---------- the printed words a clip hands back to the page ---------- */
    /* A clip may carry text in page points (book.json "media[].texts"), not only
       colour bands: sm05b p1 leaves `k = -41` beside the printed question once
       part (a) is answered, so the page keeps the answer the clip has finished
       with. Same contract as a band — hidden at rest, follows the clip's clock,
       never part of the PDF (export.js knows neither class) and never inked. */
    const texts = (item.texts || []).map((spec, k) => {
      const node = document.createElement("div");
      node.className = spec.box ? "media-text boxed" : "media-text";
      node.dataset.media = String(n);
      node.dataset.text = String(k);
      Object.assign(node.style, { left: `${spec.at[0]}px`, top: `${spec.at[1]}px` });
      node.innerHTML = window.katex
        ? window.katex.renderToString(spec.tex, { displayMode: false, throwOnError: false })
        : spec.tex;
      overlay.append(node);
      return { node, from: spec.from ?? 0, to: spec.to ?? Infinity, max: spec.opacity ?? 1, fade: spec.fade ?? 0.3 };
    });
    const paintTexts = (started, t) => {
      if (!texts.length) return;
      for (const x of texts) {
        let o = 0;
        if (started && t >= x.from && t <= x.to) {
          o = x.max * Math.min(1, Math.max(0, (t - x.from) / Math.max(0.001, x.fade)));
        }
        x.node.style.opacity = String(o.toFixed(3));
        x.node.style.visibility = o > 0.002 ? "visible" : "hidden";
      }
    };

    /* ---------- the scrubber ---------- */
    const scr = item.scrub || {};
    const bar = document.createElement("input");
    bar.type = "range";
    bar.className = "media-scrub";
    bar.min = "0";
    bar.max = "1000";
    bar.step = "1";
    bar.value = "0";
    bar.style.height = `${scr.height ?? 14}px`;
    if (scr.top != null) bar.style.top = `${scr.top}px`;
    else bar.style.bottom = `${scr.bottom ?? 3}px`;
    bar.style.left = `${scr.left ?? 8}px`;
    if (scr.width != null) bar.style.width = `${scr.width}px`;
    else bar.style.right = `${scr.right ?? 8}px`;
    bar.title = "Drag to seek within the animation";
    bar.setAttribute("aria-label", "Position in the animation");
    const syncBar = () => {
      /* A seek before the first play must lift the curtain too: the clip's
         own clock is the one thing that proves the reader is looking at it. */
      if (video.currentTime > 0.01) lift();
      if (video.duration) bar.value = String(Math.round((video.currentTime / video.duration) * 1000));
      paintHints();
    };
    let raf = 0;
    const tick = () => {
      syncBar();
      raf = video.paused || video.ended ? 0 : requestAnimationFrame(tick);
    };
    video.addEventListener("play", () => { if (!raf) raf = requestAnimationFrame(tick); });
    video.addEventListener("pause", () => { if (raf) cancelAnimationFrame(raf); raf = 0; syncBar(); });
    video.addEventListener("timeupdate", syncBar);
    video.addEventListener("seeked", syncBar);
    video.addEventListener("loadedmetadata", syncBar);
    bar.addEventListener("input", () => {
      if (!video.duration) return;
      video.currentTime = (Number(bar.value) / 1000) * video.duration;
    });
    /* A range input takes the pen's pointer events too (ink.js ignores input),
       so a stroke that starts on the bar seeks and one that starts beside it
       still draws. touch-action: none keeps the page from panning.
       The bar is the panel's LAST child and carries a z-index above the video
       (styles.css): painted after the video and out of its compositing layer, so
       a clip that plays cannot cover it. Keep the order and the z-index. */
    box.append(bar);
    overlay.append(box);
  }
}

export function toggleMedia(button) {
  const video = button.closest(".media").querySelector("video");
  if (!video.paused && !video.ended) {
    video.pause();
    return;
  }
  if (video.ended) video.currentTime = 0;
  video.play().catch(() => {});
}
