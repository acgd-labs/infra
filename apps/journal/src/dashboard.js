/**
 * Renders the standalone, secure, read-only HTML dashboard
 * GD Labs Trading Terminal - Precision Institutional Analytics & Risk Monitor.
 * Uses the exact GD Labs Obsidian & Apple Studio Design System Blueprint.
 * Embedded directly in Cloudflare Worker with zero external CDN dependencies.
 */

import { LOGO_BASE64 } from "../../shared/logo.js";
import { GD_UI_CSS, GD_UI_SCRIPT } from "../../shared/ui.js";

export function renderDashboardHtml() {
  const logoDataUri = "data:image/jpeg;base64," + LOGO_BASE64;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title>GD Labs | Trading Journal</title>
  <link rel="icon" type="image/jpeg" href="${logoDataUri}" />
  <link rel="apple-touch-icon" href="${logoDataUri}" />

  <style>
    :root {
      --gd-bg: #000000; --gd-surface: rgba(255,255,255,.035); --gd-line: rgba(255,255,255,.085); --gd-text: #f5f5f7; --gd-muted: #86868b; --gd-green: #34c759; --gd-red: #ff453a; --gd-blue: #32ade6; --gd-ease: cubic-bezier(.16,1,.3,1);
      --bg: #000000;
      --surface: rgba(255, 255, 255, 0.035);
      --surface-hover: rgba(255, 255, 255, 0.065);
      --surface-card: rgba(255, 255, 255, 0.035);
      --surface-card-elevated: rgba(255, 255, 255, 0.055);
      --border: rgba(255, 255, 255, 0.08);
      --border-hover: rgba(255, 255, 255, 0.16);
      --border-subtle: rgba(255, 255, 255, 0.04);
      --text-primary: #f5f5f7;
      --text-secondary: #86868b;
      --text-tertiary: #515154;
      --text-dim: #6e6e73;
      --system-font: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      --ease-apple: cubic-bezier(0.22, 1, 0.36, 1);

      --green: #34c759;
      --green-bg: rgba(52, 199, 89, 0.12);
      --green-border: rgba(52, 199, 89, 0.28);
      --red: #ff453a;
      --red-bg: rgba(255, 69, 58, 0.12);
      --red-border: rgba(255, 69, 58, 0.28);
      --cyan: #32ade6;
      --cyan-bg: rgba(50, 173, 230, 0.12);
      --cyan-border: rgba(50, 173, 230, 0.28);
      --amber: #ff9f0a;
      --amber-bg: rgba(255, 159, 10, 0.12);
      --amber-border: rgba(255, 159, 10, 0.28);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    body {
      background-color: var(--bg);
      color: var(--text-primary);
      font-family: var(--system-font);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: max(1.5rem, env(safe-area-inset-top)) 1.5rem calc(5.5rem + env(safe-area-inset-bottom));
      position: relative;
      overflow-x: hidden;
      line-height: 1.5;
    }

    .positions-table {
      width: 100%;
      min-width: 500px;
    }

    .positions-table th.col-pnl,
    .positions-table td.col-pnl {
      text-align: right !important;
      padding-right: 1.25rem !important;
      font-weight: 700;
      white-space: nowrap;
    }

    @media (max-width: 600px) {
      body {
        padding: max(1rem, env(safe-area-inset-top)) 0.85rem calc(6rem + env(safe-area-inset-bottom));
      }
      .container,
      .tab-pane,
      .content-card {
        min-width: 0;
        width: 100%;
      }
      .navbar {
        flex-direction: column;
        align-items: stretch !important;
        gap: 0.85rem !important;
      }
      .nav-right {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        justify-content: flex-start;
      }
      .account-select {
        max-width: 100% !important;
      }
      .positions-table th,
      .positions-table td {
        padding: 0.65rem 0.55rem !important;
        font-size: 0.8rem !important;
      }
    }

    /* Ambient Apple studio radial vignette */
    body::before {
      content: "";
      position: fixed;
      top: -260px;
      left: 50%;
      transform: translateX(-50%);
      width: 800px;
      height: 520px;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.06) 0%, transparent 70%);
      pointer-events: none;
      z-index: 0;
    }

    .container {
      max-width: 1220px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 1.85rem;
      margin: 0 auto;
      z-index: 1;
      animation: enter 0.9s var(--ease-apple) forwards;
    }

    @keyframes enter {
      from {
        opacity: 0;
        transform: translateY(14px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* PRIVACY MODE */
    body.privacy-active .privacy-sensitive {
      filter: blur(6px);
      user-select: none;
      transition: filter 0.2s var(--ease-apple);
    }

    /* TOP BAR NAVIGATION */
    nav.nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      flex-wrap: wrap;
    }

    .nav-tabs {
      display: inline-flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 999px;
      padding: 3px;
      gap: 3px;
    }

    .nav-tab-link {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-decoration: none;
      padding: 0.35rem 0.85rem;
      border-radius: 999px;
      transition: all 0.2s var(--ease-apple);
      display: inline-flex;
      align-items: center;
    }

    .nav-tab-link:hover {
      color: var(--text-primary);
      background: rgba(255, 255, 255, 0.06);
    }

    .nav-tab-link.active {
      color: var(--text-primary);
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.15);
      font-weight: 600;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      text-decoration: none;
      color: inherit;
    }

    .nav-logo {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      object-fit: cover;
      display: block;
      transition: transform 0.25s var(--ease-apple);
    }

    .brand:hover .nav-logo {
      transform: scale(1.06);
    }

    .brand-name {
      font-size: 0.98rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: var(--text-primary);
    }

    .nav-controls {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      flex-wrap: wrap;
    }

    .select-pill-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
    }

    .select-pill-wrap select {
      appearance: none;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: var(--text-primary);
      padding: 0.42rem 2.2rem 0.42rem 0.95rem;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 500;
      font-family: inherit;
      cursor: pointer;
      outline: none;
      transition: all 0.2s var(--ease-apple);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }

    .select-pill-wrap select:hover {
      background: rgba(255, 255, 255, 0.09);
      border-color: rgba(255, 255, 255, 0.2);
    }

    .select-pill-wrap select option {
      background: #141416;
      color: #f5f5f7;
    }

    .select-arrow-svg {
      position: absolute;
      right: 0.75rem;
      width: 12px;
      height: 12px;
      stroke: var(--text-secondary);
      stroke-width: 2.2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      pointer-events: none;
    }

    .btn-action {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: var(--text-primary);
      padding: 0.42rem 0.9rem;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.2s var(--ease-apple);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }

    .btn-action:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.22);
      transform: translateY(-1px);
    }

    .btn-action:active {
      transform: scale(0.97);
    }

    .btn-action.active {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(255, 255, 255, 0.3);
      color: #ffffff;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.78rem;
      color: var(--text-secondary);
      background: rgba(255, 255, 255, 0.035);
      padding: 0.38rem 0.75rem;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      transition: all 0.2s var(--ease-apple);
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--green);
      box-shadow: 0 0 8px rgba(52, 199, 89, 0.6);
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }

    .status-pill.delayed .status-dot {
      background: var(--amber);
      box-shadow: 0 0 8px rgba(255, 159, 10, 0.6);
    }

    .status-pill.disconnected .status-dot {
      background: var(--red);
      box-shadow: 0 0 8px rgba(255, 69, 58, 0.6);
    }

    /* HERO - CENTERPIECE EMBLEM & STATEMENT */
    .hero {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1.25rem;
      margin-top: 0.25rem;
    }

    .hero-header-row {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .hero-logo-frame {
      position: relative;
      display: inline-block;
      flex-shrink: 0;
    }

    .hero-logo {
      width: 64px;
      height: 64px;
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7), 0 0 40px rgba(255, 255, 255, 0.04);
      object-fit: cover;
      display: block;
      transition: transform 0.35s var(--ease-apple), box-shadow 0.35s var(--ease-apple);
    }

    .hero-logo:hover {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.8), 0 0 50px rgba(255, 255, 255, 0.06);
    }

    .hero-text-col {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .hero-title {
      font-size: clamp(1.35rem, 2.4vw, 1.75rem);
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--text-primary);
    }

    .hero-lead {
      color: var(--text-secondary);
      font-size: clamp(0.88rem, 1.5vw, 0.98rem);
      line-height: 1.45;
      font-weight: 400;
      max-width: 620px;
      letter-spacing: -0.015em;
    }

    /* BANNERS */
    .banner {
      padding: 0.85rem 1.2rem;
      border-radius: 16px;
      font-size: 0.84rem;
      display: none;
      align-items: center;
      gap: 0.65rem;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }

    .warning-banner {
      background: rgba(255, 159, 10, 0.1);
      border: 1px solid rgba(255, 159, 10, 0.28);
      color: #ffd074;
    }

    .error-banner {
      background: rgba(255, 69, 58, 0.1);
      border: 1px solid rgba(255, 69, 58, 0.28);
      color: #ff9b94;
    }

    /* TOP 4-METRIC CARDS GRID */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1rem;
    }

    @media (max-width: 960px) {
      .metrics-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 580px) {
      .metrics-grid { grid-template-columns: 1fr; }
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 1.5rem 1.65rem;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      transition: background 0.25s var(--ease-apple),
                  border-color 0.25s var(--ease-apple),
                  transform 0.2s var(--ease-apple);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.75rem;
      position: relative;
      overflow: hidden;
    }

    .card:hover {
      background: var(--surface-hover);
      border-color: var(--border-hover);
      transform: translateY(-2px);
    }

    .card-eyebrow {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.74rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-secondary);
    }

    .card-badge {
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      text-transform: uppercase;
    }

    .badge-gain {
      background: var(--green-bg);
      color: var(--green);
      border: 1px solid var(--green-border);
    }

    .badge-loss {
      background: var(--red-bg);
      color: var(--red);
      border: 1px solid var(--red-border);
    }

    .badge-neutral {
      background: rgba(255, 255, 255, 0.06);
      color: var(--text-secondary);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .card-value {
      font-size: clamp(1.8rem, 2.8vw, 2.2rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.1;
      font-family: var(--system-font);
    }

    .value-gain { color: var(--green); }
    .value-loss { color: var(--red); }
    .value-flat { color: var(--text-primary); }
    .value-cyan { color: var(--cyan); }

    .card-subtext {
      font-size: 0.82rem;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .card-subtext strong {
      color: var(--text-primary);
      font-weight: 600;
    }

    /* SEGMENTED TAB BAR */
    .tab-bar {
      display: flex;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 0.3rem;
      gap: 0.35rem;
      overflow-x: auto;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      width: fit-content;
      max-width: 100%;
    }

    .tab-btn {
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      padding: 0.45rem 1rem;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      transition: all 0.2s var(--ease-apple);
      font-family: inherit;
      white-space: nowrap;
    }

    .tab-btn:hover {
      color: var(--text-primary);
      background: rgba(255, 255, 255, 0.04);
    }

    .tab-btn.active {
      background: rgba(255, 255, 255, 0.09);
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.12);
    }

    .tab-badge {
      font-size: 0.65rem;
      padding: 0.1rem 0.45rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-secondary);
      font-family: var(--font-mono);
    }

    .tab-btn.active .tab-badge {
      background: rgba(255, 255, 255, 0.18);
      color: #ffffff;
    }

    /* TAB CONTENT PANES */
    .tab-pane {
      display: none;
      flex-direction: column;
      gap: 1.25rem;
    }

    .tab-pane.active {
      display: flex;
    }

    /* CONTENT CARD CONTAINER */
    .content-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 1.6rem 1.8rem;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .panel-title {
      font-size: 1.05rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .panel-subtitle {
      font-size: 0.8rem;
      color: var(--text-secondary);
      font-weight: 400;
    }

    /* FLAT STATE BANNER */
    .flat-state-banner {
      padding: 2.25rem 1rem;
      text-align: center;
      background: rgba(255, 255, 255, 0.02);
      border: 1px dashed rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      margin: 0.25rem 0;
    }

    .flat-icon {
      font-size: 1.6rem;
      color: var(--green);
      margin-bottom: 0.4rem;
    }

    .flat-title {
      font-size: 1.05rem;
      font-weight: 600;
      color: #ffffff;
      margin-bottom: 0.3rem;
    }

    .flat-desc {
      font-size: 0.82rem;
      color: var(--text-secondary);
      max-width: 480px;
      margin: 0 auto;
      line-height: 1.45;
    }

    /* PERFORMANCE METRICS GRID (IN ANALYTICS TAB) */
    .perf-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.85rem;
    }

    @media (max-width: 860px) {
      .perf-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 480px) {
      .perf-grid { grid-template-columns: 1fr; }
    }

    .perf-box {
      background: rgba(255, 255, 255, 0.025);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 1.1rem 1.2rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .perf-box-label {
      font-size: 0.72rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      font-weight: 600;
      letter-spacing: 0.05em;
    }

    .perf-box-val {
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #ffffff;
    }

    .perf-box-sub {
      font-size: 0.75rem;
      color: var(--text-dim);
    }

    /* EQUITY CHART */
    .chart-container {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 1rem;
    }

    /* CALENDAR */
    .calendar-controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 0.85rem;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .cal-title {
      font-size: 1.05rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .cal-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 0.5rem;
      width: 100%;
      min-width: 0;
    }

    .cal-header-cell {
      text-align: center;
      padding: 0.5rem;
      min-width: 0;
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .cal-day-cell {
      background: rgba(255, 255, 255, 0.025);
      border: 1px solid var(--border-subtle);
      border-radius: 14px;
      padding: 0.65rem;
      min-height: 72px;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: background 0.2s var(--ease-apple), border-color 0.2s var(--ease-apple);
    }

    .cal-day-cell.day-gain {
      background: var(--green-bg);
      border-color: var(--green-border);
    }

    .cal-day-cell.day-loss {
      background: var(--red-bg);
      border-color: var(--red-border);
    }

    .cal-day-cell.cal-today {
      border-color: rgba(255, 255, 255, 0.35);
      box-shadow: 0 0 12px rgba(255, 255, 255, 0.06);
    }

    .cal-day-cell.has-data {
      cursor: pointer;
      position: relative;
    }

    .cal-day-cell.has-data:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4), 0 0 10px rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.4);
    }

    .cal-day-cell.has-data:hover::after {
      content: 'View Day';
      position: absolute;
      top: 6px;
      right: 6px;
      font-size: 0.62rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: rgba(255, 255, 255, 0.7);
      background: rgba(255, 255, 255, 0.1);
      padding: 1px 5px;
      border-radius: 4px;
    }

    /* DAY DETAIL MODAL */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.78);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      z-index: 1000;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }

    .modal-backdrop.open {
      display: flex;
    }

    .modal-card {
      background: rgba(255,255,255,.035);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 20px;
      max-width: 980px;
      width: 100%;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(255, 255, 255, 0.2);
      overflow: hidden;
    }

    .modal-head {
      padding: 1.25rem 1.75rem;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      background: rgba(255, 255, 255, 0.02);
    }

    .modal-title-wrap {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .modal-title {
      font-size: 1.15rem;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: var(--text-primary);
    }

    .modal-subtitle {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .modal-actions {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }

    .modal-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
      padding: 0.45rem 0.85rem;
      border-radius: 10px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      transition: all 0.15s ease;
    }

    .modal-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.25);
    }

    .modal-btn-close {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 1.4rem;
      line-height: 1;
      cursor: pointer;
      padding: 0.3rem 0.6rem;
      border-radius: 8px;
    }

    .modal-btn-close:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
    }

    .modal-body {
      padding: 1.5rem 1.75rem;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .modal-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 0.75rem;
    }

    .modal-stat-box {
      background: rgba(255, 255, 255, 0.025);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 0.75rem 1rem;
    }

    .modal-stat-label {
      font-size: 0.7rem;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 0.25rem;
    }

    .modal-stat-val {
      font-size: 1.1rem;
      font-weight: 700;
    }

    .modal-section-title {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 0.6rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .cal-day-num {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-dim);
    }

    .cal-day-pnl {
      font-size: 0.82rem;
      font-weight: 700;
      font-family: var(--font-mono);
      text-align: right;
    }

    @media (max-width: 600px) {
      #pane-calendar > .content-card {
        padding: 1rem 0.75rem;
        gap: 0.9rem;
      }
      .calendar-controls {
        align-items: flex-start;
      }
      #calSummaryStrip {
        font-size: 0.72rem;
        line-height: 1.35;
      }
      .cal-grid {
        gap: 0.2rem;
      }
      .cal-header-cell {
        padding: 0.3rem 0;
        font-size: 0.6rem;
        letter-spacing: 0;
      }
      .cal-day-cell {
        min-height: 58px;
        padding: 0.38rem 0.18rem;
        border-radius: 9px;
      }
      .cal-day-num {
        font-size: 0.68rem;
      }
      .cal-day-pnl {
        font-size: clamp(0.4rem, 2vw, 0.62rem);
        letter-spacing: -0.06em;
        text-align: center;
        white-space: nowrap;
      }
    }

    /* TABLES */
    .journal-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 0.82rem;
      font-family: var(--system-font);
    }

    .journal-table th {
      text-align: left;
      padding: 0.75rem 0.95rem;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-secondary);
      background: rgba(255, 255, 255, 0.025);
      font-weight: 600;
      border-bottom: 1px solid var(--border);
      white-space: nowrap;
    }

    .journal-table th:first-child { border-top-left-radius: 12px; }
    .journal-table th:last-child { border-top-right-radius: 12px; }

    .journal-table td {
      padding: 0.75rem 0.95rem;
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-primary);
      font-family: var(--font-mono);
      font-size: 0.8rem;
      white-space: nowrap;
    }

    .journal-table tr:hover td {
      background: rgba(255, 255, 255, 0.02);
    }

    .tag-direction {
      display: inline-block;
      padding: 0.18rem 0.5rem;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .tag-long {
      background: var(--green-bg);
      color: var(--green);
      border: 1px solid var(--green-border);
    }

    .tag-short {
      background: var(--red-bg);
      color: var(--red);
      border: 1px solid var(--red-border);
    }

    .tag-state-filled {
      background: var(--green-bg);
      color: var(--green);
      border: 1px solid var(--green-border);
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 600;
    }

    .tag-state-working {
      background: var(--amber-bg);
      color: var(--amber);
      border: 1px solid var(--amber-border);
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 600;
    }

    .tag-state-cancelled {
      background: rgba(255, 255, 255, 0.05);
      color: var(--text-dim);
      border: 1px solid var(--border-subtle);
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      font-size: 0.68rem;
      font-weight: 500;
    }

    /* CHIPS & STAT STRIPS */
    .chips-strip {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }

    .chip-item {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 0.42rem 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.78rem;
    }

    .chip-label {
      color: var(--text-secondary);
      font-weight: 500;
      font-size: 0.72rem;
    }

    .chip-val {
      font-weight: 600;
      font-family: var(--font-mono);
      color: #ffffff;
    }

    .chip-val.green { color: var(--green); }
    .chip-val.red { color: var(--red); }
    .chip-val.amber { color: var(--amber); }

    /* FOOTER */
    footer.journal-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: var(--text-tertiary);
      padding-top: 2rem;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      width: 100%;
      margin-top: 2rem;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

.gd-app-nav{display:flex;align-items:center;gap:3px;width:max-content;max-width:100%;overflow-x:auto;scrollbar-width:none;padding:4px;border:1px solid rgba(255,255,255,.08);border-radius:999px;background:rgba(255,255,255,.035)}
.gd-app-nav::-webkit-scrollbar{display:none}.gd-app-nav a{flex:0 0 auto;padding:7px 13px;border-radius:999px;color:#86868b;text-decoration:none;font-size:13px;white-space:nowrap;transition:background .18s,color .18s}
.gd-app-nav a:hover{color:#f5f5f7;background:rgba(255,255,255,.065)}.gd-app-nav a[aria-current="page"]{color:#111;background:#f5f5f7;font-weight:650}
@media(max-width:600px){.gd-app-nav{width:100%;justify-content:flex-start;border-radius:18px}.gd-app-nav a{padding:8px 11px;font-size:12px}}
${GD_UI_CSS}
.card, .content-card { border-color: var(--gd-border-alpha); box-shadow: var(--gd-shadow-md); }
.perf-box, .chart-container, .flat-state-banner { border-radius: 14px; border-color: var(--gd-border-alpha); }
.cal-day-cell, .cal-day-num, .chip-val, .card-subtext strong, .journal-table td { font-variant-numeric: tabular-nums; }
.tab-pane.active { animation: gd-mask-reveal 240ms var(--gd-ease-out) both; }
.modal-card { transform-origin: center center; animation: gd-pop-in 180ms var(--gd-ease-out) both; box-shadow: var(--gd-shadow-lg); }
</style>
</head>
<body>
  <div class="container">
    <!-- TOP BAR NAVIGATION -->
    <nav class="nav-bar" role="banner">
      <div class="nav-left">
        <a href="https://gencdogus.net" class="brand" title="GD Labs Home">
          <img class="nav-logo" src="${logoDataUri}" alt="GD Labs Logo" />
          <span class="brand-name">GD Labs</span>
        </a>


      </div>

      <div class="nav-controls">
        <div class="select-pill-wrap">
          <select id="accountSelect" aria-label="Select Trading Account">
            <option value="">Loading accounts...</option>
          </select>
          <svg class="select-arrow-svg" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
        </div>

        <button id="refreshButton" class="btn-action" title="Fetch latest snapshot">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
          </svg>
          <span>Refresh</span>
        </button>

        <button id="privacyBtn" class="btn-action" title="Toggle balance privacy blur">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          <span id="privacyBtnText">Privacy</span>
        </button>

        <div id="statusPill" class="status-pill">
          <span class="status-dot"></span>
          <span id="statusText">Connecting</span>
        </div>
      </div>
    </nav>













    <nav class="gd-app-nav" aria-label="GD Labs apps"><a href="https://gencdogus.net/">Home</a><a href="https://journal.gencdogus.net" aria-current="page">Journal</a><a href="https://health.gencdogus.net">Health</a><a href="https://finance.gencdogus.net">Finance</a><a href="https://architecture.gencdogus.net">Architecture</a></nav>

    <!-- HERO HEADER (BRAND CENTERPIECE EMBLEM & STATEMENT) -->
    <header class="hero">
      <div class="hero-header-row">
        <div class="hero-logo-frame">
          <img class="hero-logo" src="${logoDataUri}" alt="GD Labs Emblem" />
        </div>
        <div class="hero-text-col">
          <h1 class="hero-title">Trading Journal</h1>
        </div>
      </div>
    </header>

    <!-- WARNING & ERROR BANNERS -->
    <div id="warningBanner" class="banner warning-banner" role="status"></div>
    <div id="errorBanner" class="banner error-banner" role="alert"></div>

    <!-- METRICS ROW (4 PRECISION CARDS) -->
    <section class="metrics-grid" aria-label="Account Overview Metrics">
      <!-- 1. NET P&L -->
      <div id="netPnlCard" class="card">
        <div class="card-eyebrow">
          <span>Net Realized P&amp;L</span>
          <span id="pnlOutcomeBadge" class="card-badge badge-neutral">Flat</span>
        </div>
        <div id="realizedPnl" class="card-value privacy-sensitive value-flat">$0.00</div>
        <div class="card-subtext">
          <span>Gross: <strong id="grossVal" class="privacy-sensitive">$0.00</strong></span>
          <span>&middot;</span>
          <span>Fees: <strong id="commVal" class="privacy-sensitive">$0.00</strong></span>
        </div>
      </div>

      <!-- 2. WIN RATE & EDGE (TRADE PERFORMANCE DATA) -->
      <div class="card">
        <div class="card-eyebrow">
          <span>Win Rate &amp; Edge</span>
          <span id="profitFactorBadge" class="card-badge badge-neutral">PF: --</span>
        </div>
        <div id="winRateVal" class="card-value value-cyan">0.0%</div>
        <div class="card-subtext">
          <span id="tradesRatio">0 Wins &middot; 0 Losses</span>
          <span>&middot;</span>
          <span id="totalTradesCount">0 Trades</span>
        </div>
      </div>

      <!-- 3. APEX RISK & DRAWDOWN -->
      <div class="card">
        <div class="card-eyebrow">
          <span>Apex Drawdown Buffer</span>
          <span id="drawdownSafetyBadge" class="card-badge badge-neutral">Tracking</span>
        </div>
        <div id="drawdownVal" class="card-value privacy-sensitive value-cyan">$0.00</div>
        <div class="card-subtext">
          <span>Cash: <strong id="cashVal" class="privacy-sensitive">--</strong></span>
          <span>&middot;</span>
          <span>Net Liq: <strong id="netLiqVal" class="privacy-sensitive">--</strong></span>
        </div>
      </div>

      <!-- 4. LIVE OPEN RISK & POSITION -->
      <div class="card">
        <div class="card-eyebrow">
          <span>Actual Positions</span>
          <span id="posCountBadge" class="card-badge badge-neutral">0 Open</span>
        </div>
        <div id="marketStateVal" class="card-value value-flat">Account is Flat</div>
        <div class="card-subtext">
          <span>Unrealized: <strong id="unrealizedPnl" class="privacy-sensitive">$0.00</strong></span>
        </div>
      </div>
    </section>

    <!-- NAVIGATION TABS -->
    <nav class="tab-bar" role="tablist">
      <button class="tab-btn active" data-tab="analytics" role="tab" aria-selected="true">
        <span>Analytics &amp; Performance</span>
      </button>
      <button class="tab-btn" data-tab="calendar" role="tab" aria-selected="false">
        <span>P&amp;L Calendar</span>
      </button>
      <button class="tab-btn" data-tab="journal" role="tab" aria-selected="false">
        <span>Closed Trades</span>
        <span id="journalCountBadge" class="tab-badge">0</span>
      </button>
      <button class="tab-btn" data-tab="orders" role="tab" aria-selected="false">
        <span>Orders &amp; Brackets</span>
        <span id="ordersCountBadge" class="tab-badge">0</span>
      </button>
    </nav>

    <!-- TAB 1: ANALYTICS & POSITIONS -->
    <div id="pane-analytics" class="tab-pane active" role="tabpanel">
      <!-- ACTUAL POSITIONS PANEL -->
      <div class="content-card">
        <div class="panel-header">
          <h2 class="panel-title">Actual Positions <span class="panel-subtitle">Live Market State</span></h2>
          <div id="posLastUpdate" class="panel-subtitle">Sync: Active</div>
        </div>
        <div id="positionsContainer">
          <div class="flat-state-banner">
            <div class="flat-icon">&#10003;</div>
            <div class="flat-title">Account is Flat</div>
            <div class="flat-desc">No active positions open. Your account is flat and not exposed to open market risk.</div>
          </div>
        </div>
      </div>

      <!-- TRADE PERFORMANCE METRICS DEEP-DIVE -->
      <div class="content-card">
        <div class="panel-header">
          <h2 class="panel-title">Trade Performance <span class="panel-subtitle">Official Historical Execution Analytics</span></h2>
        </div>
        <div class="perf-grid">
          <div class="perf-box">
            <div class="perf-box-label">Gross Profit</div>
            <div id="perfGrossProfit" class="perf-box-val value-gain privacy-sensitive">$0.00</div>
            <div class="perf-box-sub" id="perfLongProfit">Long: $0.00</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Gross Loss</div>
            <div id="perfGrossLoss" class="perf-box-val value-loss privacy-sensitive">$0.00</div>
            <div class="perf-box-sub" id="perfShortProfit">Short: $0.00</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Average Trade</div>
            <div id="perfAvgProfit" class="perf-box-val privacy-sensitive">$0.00</div>
            <div class="perf-box-sub" id="perfTotalComm">Commissions: $0.00</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Profit Factor</div>
            <div id="perfProfitFactor" class="perf-box-val value-cyan">0.00</div>
            <div class="perf-box-sub" id="perfConsecWinners">Max Consec Wins: 0</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Largest Winner</div>
            <div id="perfLargestWinner" class="perf-box-val value-gain privacy-sensitive">$0.00</div>
            <div class="perf-box-sub" id="perfLongWinRate">Long Win: 0.0%</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Largest Loser</div>
            <div id="perfLargestLoser" class="perf-box-val value-loss privacy-sensitive">$0.00</div>
            <div class="perf-box-sub" id="perfShortWinRate">Short Win: 0.0%</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Win Rate</div>
            <div id="perfWinRate" class="perf-box-val value-cyan">0.0%</div>
            <div class="perf-box-sub" id="perfTradeSplit">0 Long &middot; 0 Short</div>
          </div>
          <div class="perf-box">
            <div class="perf-box-label">Max Consec Losses</div>
            <div id="perfConsecLosers" class="perf-box-val value-loss">0</div>
            <div class="perf-box-sub">Risk Recovery Gauge</div>
          </div>
        </div>
      </div>

      <!-- EQUITY TRAJECTORY -->
      <div class="content-card">
        <div class="panel-header">
          <h2 class="panel-title">Cumulative Equity Trajectory <span class="panel-subtitle">Session Realized Progression</span></h2>
          <div class="panel-subtitle" id="equityStats">Running P&amp;L curve</div>
        </div>
        <div class="chart-container" id="equityChartContainer">
          <svg id="equitySvg" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="equityGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#34c759" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#34c759" stop-opacity="0.0"/>
              </linearGradient>
            </defs>
            <line x1="0" y1="100" x2="1000" y2="100" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4,4"/>
            <path id="equityArea" fill="url(#equityGrad)" d="M0,100 L1000,100 Z"/>
            <path id="equityLine" fill="none" stroke="#34c759" stroke-width="2.5" d="M0,100 L1000,100"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- TAB 2: P&L CALENDAR -->
    <div id="pane-calendar" class="tab-pane" role="tabpanel">
      <div class="content-card">
        <div class="calendar-controls">
          <h2 class="cal-title" id="calMonthTitle">November 2026</h2>
          <div class="panel-subtitle" id="calSummaryStrip">Month Net: $0.00 &middot; 0 Days Traded</div>
        </div>
        <div class="cal-grid" id="calendarGrid">
          <!-- Populated by JavaScript -->
        </div>
      </div>
    </div>

    <!-- TAB 3: CLOSED TRADES JOURNAL -->
    <div id="pane-journal" class="tab-pane" role="tabpanel">
      <div class="content-card">
        <div class="panel-header">
          <h2 class="panel-title">Closed Round-Trip Trades <span class="panel-subtitle">Execution Analytics Engine</span></h2>
        </div>
        <div style="overflow-x: auto;">
          <table class="journal-table">
            <thead>
              <tr>
                <th>Trade #</th>
                <th>Exit Date &amp; Time</th>
                <th>Instrument</th>
                <th>Direction</th>
                <th>Qty</th>
                <th>Entry Price</th>
                <th>Exit Price</th>
                <th>Net P&amp;L</th>
                <th>MAE</th>
                <th>MFE</th>
              </tr>
            </thead>
            <tbody id="journalTableBody">
              <tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:2rem;">No closed round-trip trades recorded yet.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 4: ORDERS & BRACKETS (REPLACES DIRECT BROKER EXECUTIONS) -->
    <div id="pane-orders" class="tab-pane" role="tabpanel">
      <div class="content-card">
        <div class="panel-header">
          <h2 class="panel-title">Orders &amp; Bracket Fills <span class="panel-subtitle">Order Intelligence</span></h2>
        </div>

        <!-- ORDER STATISTICS CHIPS -->
        <div class="chips-strip">
          <div class="chip-item">
            <span class="chip-label">Total Orders</span>
            <span id="chipTotalOrders" class="chip-val">0</span>
          </div>
          <div class="chip-item">
            <span class="chip-label">Filled Stops Hit</span>
            <span id="chipFilledStops" class="chip-val red">0</span>
          </div>
          <div class="chip-item">
            <span class="chip-label">Filled Targets Hit</span>
            <span id="chipFilledTargets" class="chip-val green">0</span>
          </div>
          <div class="chip-item">
            <span class="chip-label">Working Orders</span>
            <span id="chipWorkingOrders" class="chip-val amber">0</span>
          </div>
          <div class="chip-item">
            <span class="chip-label">Working Stops</span>
            <span id="chipWorkingStops" class="chip-val">0</span>
          </div>
          <div class="chip-item">
            <span class="chip-label">Working Targets</span>
            <span id="chipWorkingTargets" class="chip-val">0</span>
          </div>
          <div class="chip-item">
            <span class="chip-label">Cancelled Orders</span>
            <span id="chipCancelledOrders" class="chip-val">0</span>
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table class="journal-table">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Order Name</th>
                <th>Instrument</th>
                <th>Action</th>
                <th>Type</th>
                <th>State</th>
                <th>Filled / Qty</th>
                <th>Stop / Limit Price</th>
                <th>Avg Fill Price</th>
                <th>Order ID</th>
              </tr>
            </thead>
            <tbody id="ordersTableBody">
              <tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:2rem;">No orders data received yet.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- FOOTER -->
    <footer class="journal-footer" role="contentinfo">
      <div>Read-Only Precision Monitor &middot; journal.gencdogus.net &middot; Automated Ingestion Protocol</div>
      <div>GD Labs Precision Analytics Engine &middot; Authenticated Zero Trust Perimeter</div>
    </footer>
  </div>

  <!-- DAY DETAIL MODAL -->
  <div id="dayDetailModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div class="modal-card">
      <div class="modal-head">
        <div class="modal-title-wrap">
          <div id="modalTitle" class="modal-title">Day Trading Details</div>
          <div id="modalSubtitle" class="modal-subtitle">Executions &amp; Performance Breakdown</div>
        </div>
        <div class="modal-actions">
          <button id="modalPopoutBtn" class="modal-btn" title="Open in Standalone Pop-Out Window">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            <span>Pop Out</span>
          </button>
          <button id="modalCloseBtn" class="modal-btn-close" aria-label="Close modal">&times;</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="modal-stats-grid">
          <div class="modal-stat-box">
            <div class="modal-stat-label">Net Realized P&amp;L</div>
            <div id="modalStatNet" class="modal-stat-val privacy-sensitive">$0.00</div>
          </div>
          <div class="modal-stat-box">
            <div class="modal-stat-label">Gross P&amp;L</div>
            <div id="modalStatGross" class="modal-stat-val privacy-sensitive">$0.00</div>
          </div>
          <div class="modal-stat-box">
            <div class="modal-stat-label">Commissions / Fees</div>
            <div id="modalStatFees" class="modal-stat-val privacy-sensitive" style="color:var(--text-muted);">$0.00</div>
          </div>
          <div class="modal-stat-box">
            <div class="modal-stat-label">Total Trades</div>
            <div id="modalStatTrades" class="modal-stat-val">0</div>
          </div>
          <div class="modal-stat-box">
            <div class="modal-stat-label">Win Rate</div>
            <div id="modalStatWinRate" class="modal-stat-val">0%</div>
          </div>
        </div>

        <div>
          <div class="modal-section-title">
            <span>Closed Round-Trip Trades</span>
            <span id="modalTradesBadge" class="tab-badge">0</span>
          </div>
          <div style="overflow-x: auto;">
            <table class="journal-table">
              <thead>
                <tr>
                  <th>Trade #</th>
                  <th>Exit Date &amp; Time</th>
                  <th>Instrument</th>
                  <th>Direction</th>
                  <th>Qty</th>
                  <th>Entry Price</th>
                  <th>Exit Price</th>
                  <th>Net P&amp;L</th>
                  <th>MAE</th>
                  <th>MFE</th>
                </tr>
              </thead>
              <tbody id="modalTradesBody">
                <tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:1.5rem;">No closed trades on this date.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div class="modal-section-title">
            <span>Orders &amp; Brackets Submitted</span>
            <span id="modalOrdersBadge" class="tab-badge">0</span>
          </div>
          <div style="overflow-x: auto;">
            <table class="journal-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Order Name</th>
                  <th>Instrument</th>
                  <th>Action</th>
                  <th>Type</th>
                  <th>State</th>
                  <th>Filled / Qty</th>
                  <th>Price / Trigger</th>
                  <th>Avg Fill</th>
                  <th>Order ID</th>
                </tr>
              </thead>
              <tbody id="modalOrdersBody">
                <tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:1.5rem;">No orders recorded on this date.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      var currentAccount = '';
      var activeTab = 'analytics';
      var lastSnapshotTimestamp = null;
      var privacyEnabled = false;

      var accountSelect = document.getElementById('accountSelect');
      var refreshBtn = document.getElementById('refreshButton');
      var privacyBtn = document.getElementById('privacyBtn');
      var statusPill = document.getElementById('statusPill');
      var statusText = document.getElementById('statusText');
      var warningBanner = document.getElementById('warningBanner');
      var errorBanner = document.getElementById('errorBanner');

      // TABS
      var tabBtns = document.querySelectorAll('.tab-btn');
      var tabPanes = document.querySelectorAll('.tab-pane');

      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var targetTab = btn.getAttribute('data-tab');
          if (targetTab === activeTab) return;
          if (window.gdUI) window.gdUI.saveScroll('tab:' + activeTab);
          activeTab = targetTab;

          tabBtns.forEach(function (b) {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');

          tabPanes.forEach(function (pane) {
            pane.classList.remove('active');
          });
          var targetPane = document.getElementById('pane-' + targetTab);
          if (targetPane) targetPane.classList.add('active');
          if (window.gdUI) {
            window.gdUI.bindScrollFades(document);
            window.gdUI.restoreScroll('tab:' + targetTab);
          }
        });
      });

      // PRIVACY MODE TOGGLE
      privacyBtn.addEventListener('click', function () {
        privacyEnabled = !privacyEnabled;
        if (window.gdUI) window.gdUI.animateIconSwap(privacyBtn.querySelector('svg'));
        if (privacyEnabled) {
          document.body.classList.add('privacy-active');
          privacyBtn.classList.add('active');
          document.getElementById('privacyBtnText').textContent = 'Blur Active';
        } else {
          document.body.classList.remove('privacy-active');
          privacyBtn.classList.remove('active');
          document.getElementById('privacyBtnText').textContent = 'Privacy';
        }
      });

      // MANUAL REFRESH
      refreshBtn.addEventListener('click', function () {
        fetchStatus(currentAccount || '*');
      });

      // ACCOUNT SELECTOR CHANGE
      accountSelect.addEventListener('change', function () {
        var selected = accountSelect.value;
        if (selected && selected !== currentAccount) {
          currentAccount = selected;
          fetchStatus(currentAccount);
        }
      });

      function formatMoney(amount) {
        if (amount === null || amount === undefined || isNaN(amount)) return '$0.00';
        var isNeg = Number(amount) < 0;
        var absVal = Math.abs(Number(amount)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return (isNeg ? '-$' : '$') + absVal;
      }

      function getAccountName(item) {
        if (!item) return '';
        if (typeof item === 'string') return item;
        return item.accountName || item.name || '';
      }

      function updateAccountDropdown(accounts, selected) {
        // Strict filtering: remove any accounts starting with Sim, Backtest, or Playback
        var eligible = (accounts || []).map(getAccountName).filter(function (name) {
          if (!name) return false;
          var lower = name.toLowerCase();
          return !lower.startsWith('sim') && lower !== 'backtest' && !lower.startsWith('playback');
        });

        accountSelect.innerHTML = '';
        if (eligible.length === 0) {
          var opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'No eligible accounts';
          accountSelect.appendChild(opt);
          return;
        }

        eligible.forEach(function (name) {
          var opt = document.createElement('option');
          opt.value = name;
          opt.textContent = name;
          if (name === selected) opt.selected = true;
          accountSelect.appendChild(opt);
        });
      }

      function renderDashboard(status) {
        var pnl = status.pnl || {};
        var metrics = status.metrics || {};
        var positions = status.positions || [];
        var executions = status.executions || [];
        var performance = status.performance || {};
        var trades = status.trades || [];
        var orders = status.orders || { stats: {}, recent: [] };
        var denom = status.denomination || 'USD';

        // 1. NET REALIZED P&L
        var netPnl = pnl.realized !== null && pnl.realized !== undefined ? Number(pnl.realized) : 0;
        var pnlEl = document.getElementById('realizedPnl');
        var netCard = document.getElementById('netPnlCard');
        var outcomeBadge = document.getElementById('pnlOutcomeBadge');

        pnlEl.textContent = formatMoney(netPnl);
        pnlEl.className = 'card-value privacy-sensitive ' + (netPnl > 0 ? 'value-gain' : netPnl < 0 ? 'value-loss' : 'value-flat');
        netCard.className = 'card ' + (netPnl > 0 ? 'gain' : netPnl < 0 ? 'loss' : 'neutral');
        outcomeBadge.className = 'card-badge ' + (netPnl > 0 ? 'badge-gain' : netPnl < 0 ? 'badge-loss' : 'badge-neutral');
        outcomeBadge.textContent = netPnl > 0 ? 'Gain' : netPnl < 0 ? 'Loss' : 'Flat';

        // Session-focused Gross & Fee calculation so metrics align with session Net Realized P&L
        var sessionStart = new Date();
        if (sessionStart.getHours() >= 18) {
          sessionStart.setHours(18, 0, 0, 0);
        } else {
          sessionStart.setDate(sessionStart.getDate() - 1);
          sessionStart.setHours(18, 0, 0, 0);
        }

        var sessionTrades = trades.filter(function (t) {
          return t.exitTime && new Date(t.exitTime) >= sessionStart;
        });

        var sessionFees = 0;
        var sessionGross = 0;

        if (sessionTrades.length > 0) {
          var closedComm = sessionTrades.reduce(function (s, t) { return s + (Number(t.commission) || 0); }, 0);
          var closedNet = sessionTrades.reduce(function (s, t) { return s + (Number(t.netPnl) || 0); }, 0);
          var openPosComm = Math.max(0, Number((closedNet - netPnl).toFixed(2)));
          sessionFees = Number((closedComm + openPosComm).toFixed(2));
          sessionGross = Number((netPnl + sessionFees).toFixed(2));
        } else {
          if (netPnl < 0) {
            sessionFees = Math.abs(netPnl);
            sessionGross = 0;
          } else if (netPnl > 0) {
            sessionGross = netPnl;
            sessionFees = 0;
          } else {
            sessionGross = 0;
            sessionFees = 0;
          }
        }

        document.getElementById('grossVal').textContent = '$' + Number(sessionGross).toFixed(2);
        document.getElementById('commVal').textContent = '$' + Number(sessionFees).toFixed(2);

        // 2. WIN RATE & EDGE (USING OFFICIAL PERFORMANCE IF AVAILABLE)
        var winRate = 0;
        var profitFactor = '--';
        var winCount = 0;
        var lossCount = 0;
        var totalCount = 0;

        if (performance.totalTrades !== undefined && performance.totalTrades > 0) {
          winRate = performance.winRate !== null && performance.winRate !== undefined ? performance.winRate : 0;
          profitFactor = performance.profitFactor !== null && performance.profitFactor !== undefined ? Number(performance.profitFactor).toFixed(2) : '--';
          winCount = performance.winningTrades || 0;
          lossCount = performance.losingTrades || 0;
          totalCount = performance.totalTrades;
        } else if (trades.length > 0) {
          var wins = trades.filter(function (t) { return t.netPnl > 0; });
          var losses = trades.filter(function (t) { return t.netPnl < 0; });
          winCount = wins.length;
          lossCount = losses.length;
          totalCount = trades.length;
          winRate = (winCount / totalCount) * 100;
          var grossW = wins.reduce(function (s, t) { return s + t.netPnl; }, 0);
          var grossL = Math.abs(losses.reduce(function (s, t) { return s + t.netPnl; }, 0));
          profitFactor = grossL > 0 ? (grossW / grossL).toFixed(2) : (grossW > 0 ? 'Max' : '--');
        }

        document.getElementById('winRateVal').textContent = winRate.toFixed(1) + '%';
        document.getElementById('tradesRatio').textContent = winCount + 'W · ' + lossCount + 'L';
        document.getElementById('totalTradesCount').textContent = totalCount + ' Trades';
        document.getElementById('profitFactorBadge').textContent = 'PF: ' + profitFactor;

        // 3. APEX RISK & DRAWDOWN WITH HISTORICAL BALANCE ACCOUNTING
        var startingCash = metrics.startingCash ? Number(metrics.startingCash) : (metrics.sodCash ? Number(metrics.sodCash) : 100000);
        var effectiveNetProfit = performance.netProfit !== null && performance.netProfit !== undefined ? Number(performance.netProfit) : (metrics.cumulativeNetProfit !== undefined ? Number(metrics.cumulativeNetProfit) : netPnl);
        var unrealizedPnl = pnl.unrealized !== null && pnl.unrealized !== undefined ? Number(pnl.unrealized) : 0;

        var effectiveNetCash = (metrics.cashValue && Number(metrics.cashValue) > 0)
          ? Number(metrics.cashValue)
          : (metrics.historicalNetCash && Number(metrics.historicalNetCash) > 0)
            ? Number(metrics.historicalNetCash)
            : (startingCash + effectiveNetProfit + unrealizedPnl);

        var netLiq = (metrics.netLiquidation && Number(metrics.netLiquidation) > 0)
          ? Number(metrics.netLiquidation)
          : effectiveNetCash;

        var trailingDd = metrics.trailingMaxDrawdown !== null && metrics.trailingMaxDrawdown !== undefined ? Number(metrics.trailingMaxDrawdown) : 0;
        var bufferVal = trailingDd > 0 ? trailingDd : Math.max(0, effectiveNetCash - (startingCash - 3000));

        document.getElementById('drawdownVal').textContent = '$' + Number(bufferVal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        document.getElementById('cashVal').textContent = '$' + Number(effectiveNetCash).toLocaleString('en-US', { maximumFractionDigits: 0 });
        document.getElementById('netLiqVal').textContent = '$' + Number(netLiq).toLocaleString('en-US', { maximumFractionDigits: 0 });

        var ddSafety = document.getElementById('drawdownSafetyBadge');
        if (trailingDd > 0) {
          ddSafety.className = 'card-badge badge-gain';
          ddSafety.textContent = 'Safe Buffer';
        } else {
          ddSafety.className = 'card-badge badge-neutral';
          ddSafety.textContent = 'Active';
        }

        // 4. POSITIONS & RISK
        var posCountBadge = document.getElementById('posCountBadge');
        var marketStateVal = document.getElementById('marketStateVal');
        var unrealizedPnlEl = document.getElementById('unrealizedPnl');
        var posContainer = document.getElementById('positionsContainer');

        posCountBadge.textContent = positions.length + ' Open';
        unrealizedPnlEl.textContent = formatMoney(pnl.unrealized || 0);

        if (positions.length === 0) {
          marketStateVal.textContent = 'Account is Flat';
          marketStateVal.className = 'card-value value-flat';
          posContainer.innerHTML = [
            '<div class="flat-state-banner">',
            '  <div class="flat-icon">&#10003;</div>',
            '  <div class="flat-title">Account is Flat</div>',
            '  <div class="flat-desc">No active positions open. Your account is flat and not exposed to open market risk.</div>',
            '</div>'
          ].join('');
        } else {
          var firstPos = positions[0];
          marketStateVal.textContent = firstPos.quantity + 'x ' + firstPos.instrument + ' ' + firstPos.marketPosition;
          marketStateVal.className = 'card-value ' + (firstPos.unrealizedPnL > 0 ? 'value-gain' : firstPos.unrealizedPnL < 0 ? 'value-loss' : 'value-flat');

          var tableHtml = [
            '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:12px;">',
            '<table class="journal-table positions-table"><thead><tr>',
            '<th style="text-align:left;">Instrument</th>',
            '<th style="text-align:center;">Direction</th>',
            '<th style="text-align:center;">Qty</th>',
            '<th style="text-align:right;">Avg Price</th>',
            '<th class="col-pnl" style="text-align:right;">Unrealized P&amp;L</th>',
            '</tr></thead><tbody>'
          ];
          positions.forEach(function (pos) {
            var isLong = /long/i.test(pos.marketPosition);
            var pnlClass = pos.unrealizedPnL > 0 ? 'value-gain' : pos.unrealizedPnL < 0 ? 'value-loss' : 'value-flat';
            tableHtml.push(
              '<tr>',
              '  <td style="text-align:left;"><strong>' + pos.instrument + '</strong></td>',
              '  <td style="text-align:center;"><span class="tag-direction ' + (isLong ? 'tag-long' : 'tag-short') + '">' + pos.marketPosition + '</span></td>',
              '  <td style="text-align:center;">' + pos.quantity + '</td>',
              '  <td style="text-align:right;font-family:var(--font-mono);">' + (pos.averagePrice > 0 ? '$' + Number(pos.averagePrice).toFixed(2) : '—') + '</td>',
              '  <td class="col-pnl ' + pnlClass + ' privacy-sensitive" style="text-align:right;font-weight:700;font-family:var(--font-mono);">' + formatMoney(pos.unrealizedPnL) + '</td>',
              '</tr>'
            );
          });
          tableHtml.push('</tbody></table></div>');
          posContainer.innerHTML = tableHtml.join('');
        }

        // 5. UPDATE PERFORMANCE METRICS TAB
        if (performance.totalTrades !== undefined) {
          document.getElementById('perfGrossProfit').textContent = '$' + Number(performance.grossProfit || 0).toFixed(2);
          document.getElementById('perfGrossLoss').textContent = '-$' + Math.abs(Number(performance.grossLoss || 0)).toFixed(2);
          document.getElementById('perfAvgProfit').textContent = '$' + Number(performance.averageProfit || 0).toFixed(2);
          document.getElementById('perfProfitFactor').textContent = Number(performance.profitFactor || 0).toFixed(2);
          document.getElementById('perfLargestWinner').textContent = '$' + Number(performance.largestWinner || 0).toFixed(2);
          document.getElementById('perfLargestLoser').textContent = '-$' + Math.abs(Number(performance.largestLoser || 0)).toFixed(2);
          document.getElementById('perfWinRate').textContent = Number(performance.winRate || 0).toFixed(1) + '%';
          document.getElementById('perfConsecWinners').textContent = 'Max Consec Wins: ' + (performance.maxConsecutiveWinners || 0);
          document.getElementById('perfConsecLosers').textContent = (performance.maxConsecutiveLosers || 0);
          document.getElementById('perfTotalComm').textContent = 'Commissions: $' + Number(performance.totalCommission || 0).toFixed(2);
          document.getElementById('perfLongProfit').textContent = 'Long: $' + Number(performance.longProfit || 0).toFixed(2);
          document.getElementById('perfShortProfit').textContent = 'Short: $' + Number(performance.shortProfit || 0).toFixed(2);
          document.getElementById('perfLongWinRate').textContent = 'Long Win: ' + Number(performance.longWinRate || 0).toFixed(1) + '%';
          document.getElementById('perfShortWinRate').textContent = 'Short Win: ' + Number(performance.shortWinRate || 0).toFixed(1) + '%';
          document.getElementById('perfTradeSplit').textContent = (performance.longCount || 0) + ' Long · ' + (performance.shortCount || 0) + ' Short';
        }

        // 6. UPDATE CLOSED TRADES JOURNAL
        var journalBody = document.getElementById('journalTableBody');
        document.getElementById('journalCountBadge').textContent = trades.length;

        if (trades.length === 0) {
          journalBody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:2rem;">No closed round-trip trades recorded yet.</td></tr>';
        } else {
          var jRows = [];
          trades.forEach(function (t) {
            var isLong = /long/i.test(t.direction);
            var isWin = t.netPnl >= 0;
            var exitDateObj = t.exitTime ? new Date(t.exitTime) : null;
            var exitDateStr = exitDateObj ? exitDateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            var exitTimeStr = exitDateObj ? exitDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
            var entryTimeStr = t.entryTime ? new Date(t.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
            jRows.push(
              '<tr>',
              '  <td>#' + t.tradeNum + '</td>',
              '  <td><div style="font-weight:600;font-size:0.83rem;color:var(--text-primary);">' + exitDateStr + '</div><div style="font-size:0.78rem;color:var(--text-secondary);font-family:var(--font-mono);">' + exitTimeStr + (entryTimeStr ? ' <span style="color:var(--text-dim);font-size:0.72rem;">(Entry ' + entryTimeStr + ')</span>' : '') + '</div></td>',
              '  <td><strong>' + t.instrument + '</strong></td>',
              '  <td><span class="tag-direction ' + (isLong ? 'tag-long' : 'tag-short') + '">' + t.direction + '</span></td>',
              '  <td>' + t.quantity + '</td>',
              '  <td>$' + Number(t.entryPrice).toFixed(2) + '</td>',
              '  <td>$' + Number(t.exitPrice).toFixed(2) + '</td>',
              '  <td class="privacy-sensitive ' + (isWin ? 'value-gain' : 'value-loss') + '">' + formatMoney(t.netPnl) + '</td>',
              '  <td style="color:var(--text-dim);">$' + Number(t.mae || 0).toFixed(2) + '</td>',
              '  <td style="color:var(--cyan);">$' + Number(t.mfe || 0).toFixed(2) + '</td>',
              '</tr>'
            );
          });
          journalBody.innerHTML = jRows.join('');
        }

        // 7. ORDERS & BRACKETS (REPLACES EXECUTIONS STREAM)
        var orderStats = orders.stats || {};
        var recentOrders = orders.recent || [];
        document.getElementById('ordersCountBadge').textContent = recentOrders.length;
        document.getElementById('chipTotalOrders').textContent = orderStats.totalOrders || recentOrders.length;
        document.getElementById('chipFilledStops').textContent = orderStats.filledStops || 0;
        document.getElementById('chipFilledTargets').textContent = orderStats.filledTargets || 0;
        document.getElementById('chipWorkingOrders').textContent = orderStats.workingOrders || 0;
        document.getElementById('chipWorkingStops').textContent = orderStats.workingStops || 0;
        document.getElementById('chipWorkingTargets').textContent = orderStats.workingTargets || 0;
        document.getElementById('chipCancelledOrders').textContent = orderStats.cancelledOrders || 0;

        var ordersBody = document.getElementById('ordersTableBody');
        if (recentOrders.length === 0) {
          ordersBody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:2rem;">No orders data available.</td></tr>';
        } else {
          var oRows = [];
          recentOrders.forEach(function (o) {
            var oDateObj = o.time ? new Date(o.time) : null;
            var oDateStr = oDateObj ? oDateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            var oTimeStr = oDateObj ? oDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
            var isBuy = /Buy/i.test(o.action);
            var stateClass = o.state === 'Filled' ? 'tag-state-filled' : o.state === 'Working' ? 'tag-state-working' : 'tag-state-cancelled';
            var priceDisplay = (o.stopPrice > 0 ? 'Stop: $' + Number(o.stopPrice).toFixed(2) : (o.limitPrice > 0 ? 'Lmt: $' + Number(o.limitPrice).toFixed(2) : 'Mkt'));
            oRows.push(
              '<tr>',
              '  <td><div style="font-weight:600;font-size:0.83rem;color:var(--text-primary);">' + oDateStr + '</div><div style="font-size:0.78rem;color:var(--text-secondary);font-family:var(--font-mono);">' + oTimeStr + '</div></td>',
              '  <td><strong>' + o.name + '</strong></td>',
              '  <td>' + o.instrument + '</td>',
              '  <td><span class="tag-direction ' + (isBuy ? 'tag-long' : 'tag-short') + '">' + o.action + '</span></td>',
              '  <td>' + o.orderType + '</td>',
              '  <td><span class="' + stateClass + '">' + o.state + '</span></td>',
              '  <td>' + o.filled + ' / ' + o.quantity + '</td>',
              '  <td style="color:var(--text-muted);">' + priceDisplay + '</td>',
              '  <td>$' + Number(o.avgFillPrice).toFixed(2) + '</td>',
              '  <td style="font-size:0.72rem;color:var(--text-dim);">' + String(o.id).slice(0, 12) + '</td>',
              '</tr>'
            );
          });
          ordersBody.innerHTML = oRows.join('');
        }

        // 8. RENDER EQUITY TRAJECTORY CHART
        renderEquityChart(trades);

        // 9. RENDER P&L CALENDAR
        var dailyPnL = status.dailyPnL || {};
        renderCalendar(dailyPnL, trades, netPnl, orders);
      }

      function renderEquityChart(trades) {
        var svg = document.getElementById('equitySvg');
        var area = document.getElementById('equityArea');
        var line = document.getElementById('equityLine');
        var stats = document.getElementById('equityStats');

        if (trades.length === 0) {
          stats.textContent = 'Flat progression · 0 points';
          return;
        }

        var running = 0;
        var points = [0];
        trades.forEach(function (t) {
          running += t.netPnl;
          points.push(running);
        });

        var min = Math.min.apply(null, points);
        var max = Math.max.apply(null, points);
        var range = Math.max(max - min, 10);
        var w = 1000;
        var h = 200;
        var pad = 30;

        var coords = points.map(function (p, i) {
          var x = (i / (points.length - 1)) * w;
          var y = h - pad - ((p - min) / range) * (h - pad * 2);
          return [x, y];
        });

        var lineD = 'M' + coords.map(function (c) { return c[0].toFixed(1) + ',' + c[1].toFixed(1); }).join(' L');
        var areaD = lineD + ' L' + w + ',' + h + ' L0,' + h + ' Z';

        line.setAttribute('d', lineD);
        area.setAttribute('d', areaD);
        stats.textContent = 'Peak: $' + max.toFixed(2) + ' · Low: $' + min.toFixed(2) + ' · Current: $' + running.toFixed(2);
      }

      // MODAL CONTROLS & DAY POP-OUT
      var dayModal = document.getElementById('dayDetailModal');
      var modalCloseBtn = document.getElementById('modalCloseBtn');
      var modalPopoutBtn = document.getElementById('modalPopoutBtn');

      function closeDayModal() {
        if (dayModal) dayModal.classList.remove('open');
      }

      if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeDayModal);
      if (dayModal) {
        dayModal.addEventListener('click', function (e) {
          if (e.target === dayModal) closeDayModal();
        });
      }
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDayModal();
      });

      function openDayModal(dayKey, dayTrades, dayOrders, dayPnL) {
        if (!dayModal) return;

        var dParts = dayKey.split('-');
        var displayDate = dayKey;
        if (dParts.length === 3) {
          var dtObj = new Date(Number(dParts[0]), Number(dParts[1]) - 1, Number(dParts[2]));
          displayDate = dtObj.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        }

        document.getElementById('modalTitle').textContent = displayDate;
        document.getElementById('modalSubtitle').textContent = 'Account: ' + (currentAccount || 'Default') + ' · ' + dayTrades.length + ' Trades · ' + dayOrders.length + ' Orders';

        var netSum = (dayPnL !== null && dayPnL !== undefined) ? dayPnL : dayTrades.reduce(function (s, t) { return s + (t.netPnl || 0); }, 0);
        var grossSum = dayTrades.reduce(function (s, t) { return s + (t.grossPnl || t.netPnl || 0); }, 0);
        var feesSum = dayTrades.reduce(function (s, t) { return s + (t.fee || 0); }, 0);
        var wins = dayTrades.filter(function (t) { return (t.netPnl || 0) > 0; }).length;
        var winRateStr = dayTrades.length > 0 ? ((wins / dayTrades.length) * 100).toFixed(1) + '%' : '—';

        var netEl = document.getElementById('modalStatNet');
        netEl.textContent = formatMoney(netSum);
        netEl.className = 'modal-stat-val privacy-sensitive ' + (netSum >= 0 ? 'value-gain' : 'value-loss');

        var grossEl = document.getElementById('modalStatGross');
        grossEl.textContent = formatMoney(grossSum);
        grossEl.className = 'modal-stat-val privacy-sensitive ' + (grossSum >= 0 ? 'value-gain' : 'value-loss');

        document.getElementById('modalStatFees').textContent = formatMoney(feesSum);
        document.getElementById('modalStatTrades').textContent = dayTrades.length;
        document.getElementById('modalStatWinRate').textContent = winRateStr;

        document.getElementById('modalTradesBadge').textContent = dayTrades.length;
        var tBody = document.getElementById('modalTradesBody');
        if (dayTrades.length === 0) {
          tBody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:1.5rem;">No closed round-trip trades recorded on this date.</td></tr>';
        } else {
          var tRows = [];
          dayTrades.forEach(function (t) {
            var isLong = /long/i.test(t.direction);
            var isWin = t.netPnl >= 0;
            var exitDateObj = t.exitTime ? new Date(t.exitTime) : null;
            var exitDateStr = exitDateObj ? exitDateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            var exitTimeStr = exitDateObj ? exitDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
            var entryTimeStr = t.entryTime ? new Date(t.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
            tRows.push(
              '<tr>',
              '  <td>#' + t.tradeNum + '</td>',
              '  <td><div style="font-weight:600;font-size:0.83rem;color:var(--text-primary);">' + exitDateStr + '</div><div style="font-size:0.78rem;color:var(--text-secondary);font-family:var(--font-mono);">' + exitTimeStr + (entryTimeStr ? ' <span style="color:var(--text-dim);font-size:0.72rem;">(Entry ' + entryTimeStr + ')</span>' : '') + '</div></td>',
              '  <td><strong>' + t.instrument + '</strong></td>',
              '  <td><span class="tag-direction ' + (isLong ? 'tag-long' : 'tag-short') + '">' + t.direction + '</span></td>',
              '  <td>' + t.quantity + '</td>',
              '  <td>$' + Number(t.entryPrice).toFixed(2) + '</td>',
              '  <td>$' + Number(t.exitPrice).toFixed(2) + '</td>',
              '  <td class="privacy-sensitive ' + (isWin ? 'value-gain' : 'value-loss') + '">' + formatMoney(t.netPnl) + '</td>',
              '  <td style="color:var(--text-dim);">$' + Number(t.mae || 0).toFixed(2) + '</td>',
              '  <td style="color:var(--cyan);">$' + Number(t.mfe || 0).toFixed(2) + '</td>',
              '</tr>'
            );
          });
          tBody.innerHTML = tRows.join('');
        }

        document.getElementById('modalOrdersBadge').textContent = dayOrders.length;
        var oBody = document.getElementById('modalOrdersBody');
        if (dayOrders.length === 0) {
          oBody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-dim);padding:1.5rem;">No orders recorded on this date.</td></tr>';
        } else {
          var oRows = [];
          dayOrders.forEach(function (o) {
            var oDateObj = o.time ? new Date(o.time) : null;
            var oDateStr = oDateObj ? oDateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            var oTimeStr = oDateObj ? oDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
            var isBuy = /Buy/i.test(o.action);
            var stateClass = o.state === 'Filled' ? 'tag-state-filled' : o.state === 'Working' ? 'tag-state-working' : 'tag-state-cancelled';
            var priceDisplay = (o.stopPrice > 0 ? 'Stop: $' + Number(o.stopPrice).toFixed(2) : (o.limitPrice > 0 ? 'Lmt: $' + Number(o.limitPrice).toFixed(2) : 'Mkt'));
            oRows.push(
              '<tr>',
              '  <td><div style="font-weight:600;font-size:0.83rem;color:var(--text-primary);">' + oDateStr + '</div><div style="font-size:0.78rem;color:var(--text-secondary);font-family:var(--font-mono);">' + oTimeStr + '</div></td>',
              '  <td><strong>' + o.name + '</strong></td>',
              '  <td>' + o.instrument + '</td>',
              '  <td><span class="tag-direction ' + (isBuy ? 'tag-long' : 'tag-short') + '">' + o.action + '</span></td>',
              '  <td>' + o.orderType + '</td>',
              '  <td><span class="' + stateClass + '">' + o.state + '</span></td>',
              '  <td>' + o.filled + ' / ' + o.quantity + '</td>',
              '  <td style="color:var(--text-muted);">' + priceDisplay + '</td>',
              '  <td>$' + Number(o.avgFillPrice).toFixed(2) + '</td>',
              '  <td style="font-size:0.72rem;color:var(--text-dim);">' + String(o.id).slice(0, 12) + '</td>',
              '</tr>'
            );
          });
          oBody.innerHTML = oRows.join('');
        }

        modalPopoutBtn.onclick = function () {
          openDayInNewWindow(dayKey, dayTrades, dayOrders, dayPnL);
        };

        dayModal.classList.add('open');
      }

      function openDayInNewWindow(dayKey, dayTrades, dayOrders, dayPnL) {
        var dParts = dayKey.split('-');
        var displayDate = dayKey;
        if (dParts.length === 3) {
          var dtObj = new Date(Number(dParts[0]), Number(dParts[1]) - 1, Number(dParts[2]));
          displayDate = dtObj.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        }

        var netSum = (dayPnL !== null && dayPnL !== undefined) ? dayPnL : dayTrades.reduce(function (s, t) { return s + (t.netPnl || 0); }, 0);
        var grossSum = dayTrades.reduce(function (s, t) { return s + (t.grossPnl || t.netPnl || 0); }, 0);
        var feesSum = dayTrades.reduce(function (s, t) { return s + (t.fee || 0); }, 0);
        var wins = dayTrades.filter(function (t) { return (t.netPnl || 0) > 0; }).length;
        var winRateStr = dayTrades.length > 0 ? ((wins / dayTrades.length) * 100).toFixed(1) + '%' : '—';
        var netClass = netSum >= 0 ? '#34c759' : '#ff453a';

        var tHtml = '';
        if (dayTrades.length === 0) {
          tHtml = '<tr><td colspan="10" style="text-align:center;color:#515154;padding:2rem;">No closed round-trip trades recorded on this date.</td></tr>';
        } else {
          dayTrades.forEach(function (t) {
            var isLong = /long/i.test(t.direction);
            var isWin = t.netPnl >= 0;
            var exitDateObj = t.exitTime ? new Date(t.exitTime) : null;
            var exitDateStr = exitDateObj ? exitDateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            var exitTimeStr = exitDateObj ? exitDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
            var entryTimeStr = t.entryTime ? new Date(t.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
            tHtml += '<tr>' +
              '<td>#' + t.tradeNum + '</td>' +
              '<td><strong>' + exitDateStr + '</strong><br><span style="color:#86868b;font-size:0.75rem;">' + exitTimeStr + (entryTimeStr ? ' (Entry ' + entryTimeStr + ')' : '') + '</span></td>' +
              '<td><strong>' + t.instrument + '</strong></td>' +
              '<td><span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:0.72rem;font-weight:700;' + (isLong ? 'background:rgba(52,199,89,0.12);color:#34c759;border:1px solid rgba(52,199,89,0.3);' : 'background:rgba(255,69,58,0.15);color:#ff453a;border:1px solid rgba(255,69,58,0.3);') + '">' + t.direction + '</span></td>' +
              '<td>' + t.quantity + '</td>' +
              '<td>$' + Number(t.entryPrice).toFixed(2) + '</td>' +
              '<td>$' + Number(t.exitPrice).toFixed(2) + '</td>' +
              '<td style="font-weight:700;color:' + (isWin ? '#34c759' : '#ff453a') + ';">' + formatMoney(t.netPnl) + '</td>' +
              '<td style="color:#515154;">$' + Number(t.mae || 0).toFixed(2) + '</td>' +
              '<td style="color:#64d2ff;">$' + Number(t.mfe || 0).toFixed(2) + '</td>' +
              '</tr>';
          });
        }

        var oHtml = '';
        if (dayOrders.length === 0) {
          oHtml = '<tr><td colspan="10" style="text-align:center;color:#515154;padding:2rem;">No orders recorded on this date.</td></tr>';
        } else {
          dayOrders.forEach(function (o) {
            var oDateObj = o.time ? new Date(o.time) : null;
            var oDateStr = oDateObj ? oDateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
            var oTimeStr = oDateObj ? oDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
            var isBuy = /Buy/i.test(o.action);
            var stateStyle = o.state === 'Filled' ? 'background:rgba(52,199,89,0.12);color:#34c759;border:1px solid rgba(52,199,89,0.3);' : o.state === 'Working' ? 'background:rgba(255,159,10,0.15);color:#ff9f0a;border:1px solid rgba(255,159,10,0.3);' : 'background:rgba(142,142,147,0.15);color:#86868b;border:1px solid rgba(142,142,147,0.3);';
            var priceDisplay = (o.stopPrice > 0 ? 'Stop: $' + Number(o.stopPrice).toFixed(2) : (o.limitPrice > 0 ? 'Lmt: $' + Number(o.limitPrice).toFixed(2) : 'Mkt'));
            oHtml += '<tr>' +
              '<td><strong>' + oDateStr + '</strong><br><span style="color:#86868b;font-size:0.75rem;">' + oTimeStr + '</span></td>' +
              '<td><strong>' + o.name + '</strong></td>' +
              '<td>' + o.instrument + '</td>' +
              '<td><span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:0.72rem;font-weight:700;' + (isBuy ? 'background:rgba(52,199,89,0.12);color:#34c759;border:1px solid rgba(52,199,89,0.3);' : 'background:rgba(255,69,58,0.15);color:#ff453a;border:1px solid rgba(255,69,58,0.3);') + '">' + o.action + '</span></td>' +
              '<td>' + o.orderType + '</td>' +
              '<td><span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:0.72rem;font-weight:700;' + stateStyle + '">' + o.state + '</span></td>' +
              '<td>' + o.filled + ' / ' + o.quantity + '</td>' +
              '<td style="color:#86868b;">' + priceDisplay + '</td>' +
              '<td>$' + Number(o.avgFillPrice).toFixed(2) + '</td>' +
              '<td style="font-size:0.72rem;color:#515154;">' + String(o.id).slice(0, 12) + '</td>' +
              '</tr>';
          });
        }

        var win = window.open('', '_blank', 'width=1150,height=850,menubar=no,toolbar=no,location=no,status=no');
        if (!win) {
          alert('Pop-up was blocked. Please allow pop-ups for trader.gencdogus.net to open day details.');
          return;
        }

        var docHtml = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + displayDate + ' - GD Labs Day Report</title>' +
          '<style>' +
          'body{margin:0;padding:2rem;background:#000000;color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;}' +
          '.head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2rem;padding-bottom:1.5rem;border-bottom:1px solid rgba(255,255,255,0.08);}' +
          '.title{font-size:1.75rem;font-weight:700;letter-spacing:-0.02em;margin-bottom:0.3rem;}' +
          '.sub{font-size:0.9rem;color:#86868b;}' +
          '.stats-bar{display:grid;grid-template-columns:repeat(5,1fr);gap:1rem;margin-bottom:2rem;}' +
          '.stat-box{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:1rem 1.25rem;}' +
          '.stat-lbl{font-size:0.72rem;text-transform:uppercase;color:#515154;letter-spacing:0.04em;margin-bottom:0.3rem;}' +
          '.stat-val{font-size:1.35rem;font-weight:700;}' +
          '.section-title{font-size:1.05rem;font-weight:700;margin:1.8rem 0 0.8rem;display:flex;align-items:center;gap:0.5rem;}' +
          'table{width:100%;border-collapse:collapse;margin-bottom:2rem;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,0.08);border-radius:12px;overflow:hidden;font-size:0.85rem;}' +
          'th{text-align:left;padding:0.75rem 1rem;background:rgba(255,255,255,0.03);color:#86868b;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.04em;border-bottom:1px solid rgba(255,255,255,0.08);}' +
          'td{padding:0.75rem 1rem;border-bottom:1px solid rgba(255,255,255,0.04);color:#f5f5f7;}' +
          'tr:last-child td{border-bottom:none;}' +
          '.btn-print{background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:0.5rem 1rem;border-radius:8px;font-size:0.82rem;font-weight:600;cursor:pointer;}' +
          '.btn-print:hover{background:rgba(255,255,255,0.18);}' +
          '@media print{.btn-print{display:none;}body{background:#fff;color:#000;}table{background:#fff;color:#000;border-color:#ccc;}th{background:#f0f0f0;color:#333;border-color:#ccc;}td{color:#000;border-color:#eee;}.stat-box{background:#f8f9fa;border-color:#ddd;color:#000;}}' +
          '</style></head><body>' +
          '<div class="head"><div><div class="title">' + displayDate + '</div><div class="sub">GD Labs Journal • Account: ' + (currentAccount || 'PAAPEX') + '</div></div>' +
          '<div><button class="btn-print" onclick="window.print()">Print / PDF Export</button></div></div>' +
          '<div class="stats-bar">' +
          '<div class="stat-box"><div class="stat-lbl">Net Realized P&L</div><div class="stat-val" style="color:' + netClass + ';">' + formatMoney(netSum) + '</div></div>' +
          '<div class="stat-box"><div class="stat-lbl">Gross Realized P&L</div><div class="stat-val">' + formatMoney(grossSum) + '</div></div>' +
          '<div class="stat-box"><div class="stat-lbl">Commissions / Fees</div><div class="stat-val" style="color:#86868b;">' + formatMoney(feesSum) + '</div></div>' +
          '<div class="stat-box"><div class="stat-lbl">Closed Trades</div><div class="stat-val">' + dayTrades.length + '</div></div>' +
          '<div class="stat-box"><div class="stat-lbl">Win Rate</div><div class="stat-val">' + winRateStr + '</div></div>' +
          '</div>' +
          '<div class="section-title">Closed Round-Trip Trades (' + dayTrades.length + ')</div>' +
          '<table><thead><tr><th>Trade #</th><th>Exit Date &amp; Time</th><th>Instrument</th><th>Direction</th><th>Qty</th><th>Entry Price</th><th>Exit Price</th><th>Net P&amp;L</th><th>MAE</th><th>MFE</th></tr></thead>' +
          '<tbody>' + tHtml + '</tbody></table>' +
          '<div class="section-title">Orders &amp; Brackets Submitted (' + dayOrders.length + ')</div>' +
          '<table><thead><tr><th>Date &amp; Time</th><th>Order Name</th><th>Instrument</th><th>Action</th><th>Type</th><th>State</th><th>Filled / Qty</th><th>Price / Trigger</th><th>Avg Fill</th><th>Order ID</th></tr></thead>' +
          '<tbody>' + oHtml + '</tbody></table>' +
          '</body></html>';

        win.document.open();
        win.document.write(docHtml);
        win.document.close();
      }

      function renderCalendar(dailyPnL, trades, currentNetPnl, orders) {
        var grid = document.getElementById('calendarGrid');
        grid.innerHTML = '';
        var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(function (name) {
          var h = document.createElement('div');
          h.className = 'cal-header-cell';
          h.textContent = name;
          grid.appendChild(h);
        });

        var now = new Date();
        var year = now.getFullYear();
        var month = now.getMonth();
        var firstDay = new Date(year, month, 1).getDay();
        var totalDays = new Date(year, month + 1, 0).getDate();

        for (var i = 0; i < firstDay; i++) {
          var blank = document.createElement('div');
          blank.className = 'cal-day-cell';
          blank.style.opacity = '0.15';
          grid.appendChild(blank);
        }

        var today = now.getDate();
        var monthNetSum = 0;
        var daysTradedCount = 0;
        var winDays = 0;
        var lossDays = 0;

        for (var d = 1; d <= totalDays; d++) {
          var cell = document.createElement('div');
          cell.className = 'cal-day-cell';
          if (d === today) cell.classList.add('cal-today');

          var num = document.createElement('div');
          num.className = 'cal-day-num';
          num.textContent = d;
          cell.appendChild(num);

          var monthStr = String(month + 1).padStart(2, '0');
          var dateStr = String(d).padStart(2, '0');
          var dayKey = year + '-' + monthStr + '-' + dateStr;

          var dayTrades = [];
          if (trades && trades.length > 0) {
            dayTrades = trades.filter(function (t) {
              if (!t.exitTime) return false;
              var tDate = new Date(t.exitTime);
              return tDate.getFullYear() === year && tDate.getMonth() === month && tDate.getDate() === d;
            });
          }

          var dayOrders = [];
          var allOrders = (orders && orders.recent) ? orders.recent : [];
          if (allOrders.length > 0) {
            dayOrders = allOrders.filter(function (o) {
              if (!o.time) return false;
              var oDate = new Date(o.time);
              return oDate.getFullYear() === year && oDate.getMonth() === month && oDate.getDate() === d;
            });
          }

          var dayPnL = null;
          if (dailyPnL && dailyPnL[dayKey] !== undefined) {
            dayPnL = dailyPnL[dayKey];
          } else if (d === today && currentNetPnl !== 0) {
            dayPnL = currentNetPnl;
          } else if (dayTrades.length > 0) {
            dayPnL = dayTrades.reduce(function (sum, t) { return sum + (t.netPnl || 0); }, 0);
          }

          if (dayPnL !== null && Math.abs(dayPnL) >= 0.01) {
            monthNetSum += dayPnL;
            daysTradedCount++;
            if (dayPnL > 0) winDays++; else lossDays++;

            var pnlDiv = document.createElement('div');
            pnlDiv.className = 'cal-day-pnl privacy-sensitive ' + (dayPnL >= 0 ? 'value-gain' : 'value-loss');
            pnlDiv.textContent = (dayPnL >= 0 ? '+$' : '-$') + Math.abs(dayPnL).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
            cell.appendChild(pnlDiv);
            cell.classList.add(dayPnL >= 0 ? 'day-gain' : 'day-loss');
            cell.title = dayKey + ': ' + (dayPnL >= 0 ? '+$' : '-$') + Math.abs(dayPnL).toFixed(2) + ' (Click to view day breakdown)';
          }

          if (dayPnL !== null || dayTrades.length > 0 || dayOrders.length > 0) {
            cell.classList.add('has-data');
            (function (k, dt, doArr, pnl) {
              cell.addEventListener('click', function () {
                openDayModal(k, dt, doArr, pnl);
              });
            })(dayKey, dayTrades, dayOrders, dayPnL);
          }

          grid.appendChild(cell);
        }

        document.getElementById('calMonthTitle').textContent = now.toLocaleDateString([], { month: 'long', year: 'numeric' });
        var summaryText = 'Month Net: ' + (monthNetSum >= 0 ? '+$' : '-$') + Math.abs(monthNetSum).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' · ' + daysTradedCount + ' Days Traded';
        if (daysTradedCount > 0) {
          summaryText += ' (' + winDays + 'W / ' + lossDays + 'L)';
        }
        document.getElementById('calSummaryStrip').textContent = summaryText;
      }

      function fetchStatus(account) {
        if (!account) return;
        refreshBtn.disabled = true;
        refreshBtn.setAttribute('aria-busy', 'true');
        statusText.textContent = 'Requesting snapshot...';
        errorBanner.style.display = 'none';

        fetch('/api/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({ accountName: account })
        })
          .then(function (res) {
            return res.json().then(function (data) {
              if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
              return data;
            });
          })
          .then(function (refresh) {
            statusText.textContent = 'Waiting for desktop snapshot...';
            var statusChecks = 0;

            function checkForSnapshot() {
              var accountPromise;
              if (account === '*') {
                accountPromise = fetch('/api/accounts', { cache: 'no-store' })
                  .then(function (res) { return res.json(); })
                  .then(function (data) {
                    var names = ((data && data.accounts) || []).map(getAccountName).filter(Boolean);
                    var eligible = names.filter(function (name) {
                      var lower = name.toLowerCase();
                      return !lower.startsWith('sim') && lower !== 'backtest' && !lower.startsWith('playback');
                    });
                    if (!eligible.length) return null;
                    currentAccount = eligible[0];
                    updateAccountDropdown(eligible, currentAccount);
                    return currentAccount;
                  });
              } else {
                accountPromise = Promise.resolve(account);
              }

              return accountPromise.then(function (targetAccount) {
                if (!targetAccount) return null;
                return fetch('/api/status?account=' + encodeURIComponent(targetAccount), { cache: 'no-store' })
                  .then(function (res) {
                    if (res.status === 404) return null;
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.json();
                  })
                  .then(function (data) {
                    if (!data || Number(data.sequence || 0) <= Number(refresh.startingSequence || 0)) return null;
                    return data;
                  });
              });
            }

            function poll() {
              statusChecks++;
              return checkForSnapshot().then(function (data) {
                if (data) {
                  renderDashboard(data);
                  statusPill.className = 'status-pill';
                  statusText.textContent = 'Updated just now';
                  warningBanner.style.display = 'none';
                  errorBanner.style.display = 'none';
                  if (window.gdUI) {
                    window.gdUI.pulseSuccess(refreshBtn);
                    window.gdUI.pulseSuccess(statusPill);
                    window.gdUI.bindScrollFades(document);
                  }
                  return;
                }
                if (statusChecks >= 5) {
                  throw new Error('NinjaTrader did not return a fresh snapshot. Confirm the desktop connector is running, then refresh again.');
                }
                return new Promise(function (resolve) { setTimeout(resolve, 1500); }).then(poll);
              });
            }

            return poll();
          })
          .catch(function (err) {
            statusPill.className = 'status-pill delayed';
            statusText.textContent = 'Refresh failed';
            errorBanner.textContent = err.message;
            errorBanner.style.display = 'flex';
          })
          .finally(function () {
            refreshBtn.disabled = false;
            refreshBtn.removeAttribute('aria-busy');
          });
      }

      function init() {
        fetch('/api/accounts', { cache: 'no-store' })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            var rawAccounts = (data && data.accounts) || [];
            var accountNames = rawAccounts.map(getAccountName).filter(Boolean);
            var nonSim = accountNames.filter(function (name) {
              var lower = name.toLowerCase();
              return !lower.startsWith('sim') && lower !== 'backtest' && !lower.startsWith('playback');
            });

            if (nonSim.length > 0) {
              currentAccount = nonSim[0];
              updateAccountDropdown(nonSim, currentAccount);
              fetchStatus(currentAccount);
            } else if (accountNames.length > 0) {
              currentAccount = accountNames[0];
              updateAccountDropdown(accountNames, currentAccount);
              fetchStatus(currentAccount);
            } else {
              accountSelect.innerHTML = '<option value="">Discovering accounts...</option>';
              fetchStatus('*');
            }
          })
          .catch(function (err) {
            errorBanner.textContent = 'Failed to load accounts: ' + err.message;
            errorBanner.style.display = 'flex';
          });
      }

      init();
    })();
  </script>
  <script>
    ${GD_UI_SCRIPT}
  </script>
</body>
</html>`;
}
