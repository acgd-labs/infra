# ADR-004: Unified UX/UI Design & Interaction Standards

- **Status:** Accepted
- **Date:** 2026-12-01
- **Scope:** All GD Labs web surfaces (`apps/landing`, `apps/health`, `apps/finance`, `apps/journal`, `apps/architecture`, and `apps/shared/ui.js`)

## Context

GD Labs ships five independent web surfaces from one repository (four Cloudflare Workers plus the static architecture blueprint). Without a shared design and interaction standard, subtle inconsistencies accumulate across apps: shifting button positions, jittering numbers, abrupt scroll clipping, opaque borders, and uncalibrated animations.

## Decision

Adopt a 30-rule UX/UI baseline shared via `apps/shared/ui.js` (imported into every Worker bundle) and mirrored in `apps/architecture/site/styles.css`. Every interactive surface in this repository must follow three pillars:

### Pillar 1 — UX Fundamentals (10 rules)

1. **Keep the primary button in one spot:** Primary actions remain anchored in predictable, consistent slots across tabs and views so users never hunt for them.
2. **Put labels above inputs:** Every form control places its `<label>` directly above the input (`.gd-field`) for fast vertical scanning and mobile ergonomics.
3. **Make errors explain the fix:** Error messages state what to change to succeed, never generic failure strings (`.gd-error-fix`).
4. **Preserve scroll position:** Switching views, tabs, or returning to a page restores the user's scroll position instead of resetting to the top (`gdUI.saveScroll` / `gdUI.restoreScroll`).
5. **Show progress in multi-step flows:** Multi-step or multi-set workflows (e.g., active workout sets) surface clear completion progress (`.gd-stepper` / progress bar).
6. **Make selected states obvious:** Active tabs, selected days, and current navigation links use unmistakable contrast and elevation (`aria-current="page"`, `aria-selected="true"`).
7. **Separate destructive actions:** Reset, sign-out, or destructive controls are visually separated from ordinary actions (`.gd-danger-zone`) to prevent accidental triggers.
8. **Use empty states to teach:** Empty screens explain what belongs there and how to populate the first item (`.gd-empty-guide`) instead of rendering blank space.
9. **Explain disabled buttons:** Whenever a button is disabled, display why and what unlocks it via `data-disabled-reason` and `.gd-disabled-hint`.
10. **Keep line length readable:** Prose and explanatory copy stay within a `60ch–68ch` measure (`.gd-prose`, `max-width: 65ch`).

### Pillar 2 — Motion & Interaction (10 rules)

11. **Pulse to confirm success:** Saving data, completing a set, or refreshing telemetry triggers a brief confirmation pulse (`.gd-pulse-success` / `gdUI.pulseSuccess`).
12. **Expand the same element (shared layout):** Disclosures, schedule editors, and exercise cards expand in place rather than swapping to disconnected layouts.
13. **Crossfade icons with blur:** Swapping state icons (theme sun/moon, timer play/pause, privacy eye) uses a fast blur crossfade (`.gd-icon-swap`).
14. **Rubber-band past the edge, then spring back:** Scrollable containers contain overscroll cleanly (`overscroll-behavior`) and spring-driven micro-feedback uses `--gd-ease-spring`.
15. **Reveal with masks:** Panels and newly revealed content enter with subtle clip-path mask wipes (`.gd-reveal-mask`) rather than plain opacity fades.
16. **Stage the focus — dim everything else:** Modals dim and blur the background; dense card grids subtly dim sibling cards when one card is focused or hovered (`.gd-focus-stage`).
17. **Calibrate animation to frequency of use:** High-frequency daily controls (set checkmarks, tabs, numeric inputs) animate minimally (`120–160ms`); infrequent surfaces (modals, hero reveals) can be slightly richer (`220–280ms`). Honor `prefers-reduced-motion: reduce` globally.
18. **Fitts's Law — big, close targets:** Interactive targets meet `>= 44px` tap sizing on touch devices (`@media (pointer: coarse)`) and stay grouped near the content they affect.
19. **Hick's Law — fewer choices, faster decisions:** Use progressive disclosure (`<details>`, collapsible secondary controls) so primary screens present only essential decisions.
20. **Doherty Threshold — respond in under 400ms:** Give immediate visual feedback (`< 100ms` tactile press / optimistic state) and cap interactive UI transitions under `280ms`.

### Pillar 3 — Craft & CSS Micro-Hacks (10 rules)

21. **Tabular numbers:** Apply `font-variant-numeric: tabular-nums` (`.gd-tabular`) to all financial figures, P&L, macros, weights, timers, and table columns so digits align without width jitter.
22. **Optical centering:** Nudge directional play/arrow triangles slightly along the visual axis (`.gd-optical-play` -> `translateX(1px)`) so icons look centered to the human eye.
23. **Concentric border radius:** Derive nested corner radii from outer radius minus padding (`--gd-radius-inner: max(6px, calc(var(--gd-radius-outer) - var(--gd-radius-pad)))`).
24. **Alpha borders:** Use translucent `rgb(... / alpha)` borders (`--gd-border-alpha`) so edges harmonize naturally with dark and light surfaces.
25. **Layered shadows:** Stack multiple `box-shadow` layers (`--gd-shadow-sm`, `--gd-shadow-md`, `--gd-shadow-lg`) for soft, realistic elevation.
26. **Balanced headlines:** Apply `text-wrap: balance` to headings (`h1, h2, h3`) and `text-wrap: pretty` to body paragraphs to eliminate awkward orphan words.
27. **Origin-aware popovers:** Anchor popovers, dropdowns, and dialogs with `transform-origin` matching their trigger (`[data-origin="top-right"]`, etc.).
28. **Strong ease-out:** Standardize transitions on a strong exponential ease-out (`--gd-ease-out: cubic-bezier(0.22, 1, 0.36, 1)`) so motion starts briskly and settles cleanly.
29. **Masked scroll edges:** Fade overflowing horizontal/vertical scroll regions with adaptive `mask-image: linear-gradient(...)` edges (`.gd-scroll-fade-x`) instead of hard clipping.
30. **Tactile buttons:** Apply `transform: scale(0.97)` on `:active` for buttons and interactive pills so clicks feel physically responsive.

## Consequences

- Every Worker app imports `GD_UI_CSS` (and where CSP allows, `GD_UI_SCRIPT`) from `apps/shared/ui.js`, keeping bundle overhead under 4 KiB uncompressed with zero external dependencies.
- `apps/finance` preserves strict `script-src 'self'` CSP by embedding the shared runtime logic inside its served `/app.js` bundle (`apps/finance/src/client.js`).
- Future apps and UI changes must preserve these 30 standards and test for regressions in `npm test`.
