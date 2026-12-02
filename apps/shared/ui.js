/**
 * GD Labs Shared UX/UI Foundation (ADR-004)
 *
 * Implements the 30-rule UX, motion, and visual-craft standard across all
 * Cloudflare Worker apps with zero external dependencies.
 *
 * Pillars:
 *  1. UX Fundamentals (consistent primary CTA, labels above inputs, actionable
 *     errors, scroll preservation, progress indicators, obvious selected states,
 *     separated destructive actions, teaching empty states, explained disabled
 *     buttons, readable 65ch line measure).
 *  2. Motion & Interaction (success pulse, shared-element expansion, icon blur
 *     crossfade, rubber-band/spring feel, masked reveals, staged focus dimming,
 *     frequency-calibrated durations, Fitts's law targets, Hick's law clarity,
 *     Doherty <400ms feedback).
 *  3. Craft & Micro-Hacks (tabular numbers, optical centering, concentric radii,
 *     alpha borders, layered shadows, balanced headlines, origin-aware popovers,
 *     strong ease-out, masked scroll edges, tactile active press).
 */

export const GD_UI_CSS = `
/* === GD Labs ADR-004 Shared UX/UI Foundation === */
:root {
  --gd-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --gd-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --gd-dur-fast: 140ms;
  --gd-dur-med: 240ms;
  --gd-dur-slow: 340ms;

  --gd-border-alpha: rgb(255 255 255 / 0.10);
  --gd-border-alpha-strong: rgb(255 255 255 / 0.18);
  --gd-danger-border: rgb(255 69 58 / 0.32);
  --gd-danger-bg: rgb(255 69 58 / 0.10);
  --gd-danger-text: #ff6961;
  --gd-success-ring: rgb(52 199 89 / 0.42);

  --gd-shadow-sm:
    0 1px 2px rgb(0 0 0 / 0.24),
    0 4px 10px rgb(0 0 0 / 0.16);
  --gd-shadow-md:
    0 1px 2px rgb(0 0 0 / 0.24),
    0 8px 20px rgb(0 0 0 / 0.22),
    0 18px 40px rgb(0 0 0 / 0.18);
  --gd-shadow-lg:
    0 2px 4px rgb(0 0 0 / 0.28),
    0 14px 32px rgb(0 0 0 / 0.32),
    0 32px 64px rgb(0 0 0 / 0.28);

  --gd-radius-outer: 20px;
  --gd-radius-pad: 8px;
  --gd-radius-inner: max(6px, calc(var(--gd-radius-outer) - var(--gd-radius-pad)));
}

[data-theme="light"] {
  --gd-border-alpha: rgb(15 23 42 / 0.10);
  --gd-border-alpha-strong: rgb(15 23 42 / 0.20);
  --gd-shadow-sm:
    0 1px 2px rgb(15 23 42 / 0.06),
    0 4px 10px rgb(15 23 42 / 0.05);
  --gd-shadow-md:
    0 1px 2px rgb(15 23 42 / 0.06),
    0 8px 20px rgb(15 23 42 / 0.07),
    0 18px 38px rgb(15 23 42 / 0.05);
  --gd-shadow-lg:
    0 2px 4px rgb(15 23 42 / 0.08),
    0 14px 30px rgb(15 23 42 / 0.10),
    0 28px 56px rgb(15 23 42 / 0.08);
}

/* Balanced headlines & readable prose measure */
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; }
.gd-prose { max-width: 65ch; }

/* Tabular numerals for jitter-free data alignment */
.gd-tabular,
time,
td,
.metric-value,
.card-value,
.perf-box-val,
.stat-val,
.timer-display,
.rest-countdown,
.calorie-hero-num,
.calorie-hero-target,
.target-val,
.spend-big {
  font-variant-numeric: tabular-nums;
}

/* Concentric corner radii helper */
.gd-concentric {
  border-radius: var(--gd-radius-outer);
  padding: var(--gd-radius-pad);
}
.gd-concentric-inner {
  border-radius: var(--gd-radius-inner);
}

/* Optical centering for directional play/chevron icons */
.gd-optical-play {
  display: inline-block;
  transform: translateX(1px);
}

/* Tactile button press & strong ease-out (Doherty <400ms) */
button:not(:disabled),
a.button,
.cta-hero-btn,
.btn-action,
.btn-schedule-action,
.health-tab-btn,
.tab-btn,
.day-chip,
.check-pill,
.finish-btn,
.gd-app-nav a,
.nav-tab-link {
  transition-timing-function: var(--gd-ease-out);
}

button:not(:disabled):active,
a.button:active,
.cta-hero-btn:active,
.btn-action:active,
.btn-schedule-action:active,
.day-chip:active,
.check-pill:active,
.finish-btn:active {
  transform: scale(0.97);
}

/* Fitts's law: comfortable tap targets on touch pointers */
@media (pointer: coarse) {
  button,
  .gd-app-nav a,
  .nav-tab-link,
  .tab-btn,
  .cal-filter-btn,
  .cal-nav-btn,
  .btn-schedule-action,
  .check-pill {
    min-height: 44px;
  }
}

/* Labels above inputs */
.gd-field {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
}
.gd-field > label,
.gd-field-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-secondary, var(--muted, #94a3b8));
  letter-spacing: 0.01em;
}

/* Actionable error messages that explain the fix */
.gd-error-fix {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  background: var(--gd-danger-bg);
  border: 1px solid var(--gd-danger-border);
  color: var(--gd-danger-text);
  font-size: 0.82rem;
  line-height: 1.45;
  max-width: 65ch;
}

/* Explained disabled button hint */
button:disabled {
  opacity: 0.52;
  cursor: not-allowed;
}
.gd-disabled-hint {
  font-size: 0.76rem;
  color: var(--text-secondary, var(--muted, #94a3b8));
  line-height: 1.45;
  max-width: 65ch;
}

/* Separate destructive actions from ordinary actions */
.gd-danger-zone {
  margin-left: auto;
  padding-left: 0.65rem;
  border-left: 1px solid var(--gd-border-alpha);
}

/* Empty states that teach */
.gd-empty-guide {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.5rem;
  padding: 2rem 1.25rem;
  border-radius: 16px;
  border: 1px dashed var(--gd-border-alpha-strong);
  background: rgb(255 255 255 / 0.02);
}
.gd-empty-guide p {
  max-width: 52ch;
}

/* Multi-step / session progress bar */
.gd-stepper {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  width: 100%;
}
.gd-stepper-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary, var(--muted, #94a3b8));
  font-variant-numeric: tabular-nums;
}
.gd-stepper-track {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: var(--gd-border-alpha);
  overflow: hidden;
}
.gd-stepper-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--accent, var(--green, #34c759));
  transition: width var(--gd-dur-med) var(--gd-ease-out);
}

/* Pulse to confirm success */
@keyframes gd-success-pulse {
  0% { transform: scale(1); box-shadow: 0 0 0 0 var(--gd-success-ring); }
  45% { transform: scale(1.03); box-shadow: 0 0 0 8px rgb(52 199 89 / 0); }
  100% { transform: scale(1); box-shadow: 0 0 0 0 rgb(52 199 89 / 0); }
}
.gd-pulse-success {
  animation: gd-success-pulse 380ms var(--gd-ease-spring);
}

/* Crossfade icons with blur */
@keyframes gd-icon-blur-in {
  from { opacity: 0; filter: blur(4px); transform: scale(0.84); }
  to { opacity: 1; filter: blur(0); transform: scale(1); }
}
.gd-icon-swap {
  animation: gd-icon-blur-in 200ms var(--gd-ease-out);
}

/* Reveal content with clip-path mask */
@keyframes gd-mask-reveal {
  from { opacity: 0; clip-path: inset(0 0 100% 0 round 8px); transform: translateY(4px); }
  to { opacity: 1; clip-path: inset(0 0 0 0 round 8px); transform: translateY(0); }
}
.gd-reveal-mask {
  animation: gd-mask-reveal var(--gd-dur-med) var(--gd-ease-out) both;
}

/* Origin-aware popovers & dialogs */
@keyframes gd-pop-in {
  from { opacity: 0; transform: scale(0.95) translateY(4px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
.gd-popover {
  transform-origin: top right;
  animation: gd-pop-in var(--gd-dur-fast) var(--gd-ease-out) both;
  box-shadow: var(--gd-shadow-lg);
}
.gd-popover[data-origin="top-left"] { transform-origin: top left; }
.gd-popover[data-origin="center"] { transform-origin: center center; }
.gd-popover[data-origin="bottom"] { transform-origin: bottom center; }

/* Stage the focus: dim sibling items when one card is hovered/focused */
@media (hover: hover) {
  .gd-focus-stage:has(> .gd-focus-item:hover) > .gd-focus-item:not(:hover),
  .gd-focus-stage:has(> .gd-focus-item:focus-visible) > .gd-focus-item:not(:focus-visible) {
    opacity: 0.62;
    transition: opacity var(--gd-dur-med) var(--gd-ease-out);
  }
}

/* Masked scroll edges (applied dynamically only when overflowing) */
.gd-scroll-fade-x {
  overscroll-behavior-x: contain;
}
.gd-scroll-fade-x[data-fade="right"] {
  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
  mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
}
.gd-scroll-fade-x[data-fade="left"] {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 28px);
  mask-image: linear-gradient(90deg, transparent, #000 28px);
}
.gd-scroll-fade-x[data-fade="both"] {
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 24px), transparent);
  mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 24px), transparent);
}

/* Reduced motion safeguard */
@media (prefers-reduced-motion: reduce) {
  .gd-pulse-success,
  .gd-icon-swap,
  .gd-reveal-mask,
  .gd-popover {
    animation: none !important;
  }
  button:not(:disabled):active,
  a.button:active,
  .cta-hero-btn:active,
  .day-chip:active,
  .check-pill:active,
  .finish-btn:active {
    transform: none !important;
  }
}
`;

/**
 * Lightweight browser helpers for scroll preservation, success pulse,
 * icon blur-crossfade, and adaptive masked scroll edges.
 */
export const GD_UI_SCRIPT = `(() => {
  const scrollMap = new Map();
  const storageKey = () => "gd_scroll:" + location.pathname;

  function saveScroll(scope = "page") {
    scrollMap.set(scope, window.scrollY || 0);
    try {
      sessionStorage.setItem(storageKey() + ":" + scope, String(Math.round(window.scrollY || 0)));
    } catch {}
  }

  function restoreScroll(scope = "page") {
    let y = scrollMap.get(scope);
    if (y === undefined) {
      try {
        const raw = sessionStorage.getItem(storageKey() + ":" + scope);
        if (raw !== null) y = Number(raw);
      } catch {}
    }
    if (Number.isFinite(y) && y > 0) {
      requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "auto" }));
    }
  }

  function pulseSuccess(el) {
    if (!el || !el.classList) return;
    el.classList.remove("gd-pulse-success");
    void el.offsetWidth;
    el.classList.add("gd-pulse-success");
  }

  function animateIconSwap(el) {
    if (!el || !el.classList) return;
    el.classList.remove("gd-icon-swap");
    void el.offsetWidth;
    el.classList.add("gd-icon-swap");
  }

  function updateScrollFade(el) {
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 4) {
      el.removeAttribute("data-fade");
      return;
    }
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft < max - 4;
    const mode = left && right ? "both" : right ? "right" : left ? "left" : "";
    if (mode) el.setAttribute("data-fade", mode);
    else el.removeAttribute("data-fade");
  }

  function bindScrollFades(root = document) {
    const selectors = ".gd-scroll-fade-x, .table-scroll, .days-carousel-wrap, .gd-app-nav, .tab-bar, .tab-list";
    root.querySelectorAll(selectors).forEach((el) => {
      el.classList.add("gd-scroll-fade-x");
      if (el.dataset.gdFadeBound !== "1") {
        el.dataset.gdFadeBound = "1";
        el.addEventListener("scroll", () => updateScrollFade(el), { passive: true });
      }
      updateScrollFade(el);
    });
  }

  window.addEventListener("pagehide", () => saveScroll("page"));
  window.addEventListener("resize", () => bindScrollFades(document), { passive: true });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      restoreScroll("page");
      bindScrollFades(document);
    });
  } else {
    restoreScroll("page");
    bindScrollFades(document);
  }

  window.gdUI = { saveScroll, restoreScroll, pulseSuccess, animateIconSwap, bindScrollFades, updateScrollFade };
})();`;
