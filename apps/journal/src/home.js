/**
 * Renders the Home Portal HTML for journal.gencdogus.net
 * Uses the signature GD Labs Obsidian & Apple Studio Design System Blueprint.
 */

import { LOGO_BASE64 } from "../../shared/logo.js";
import { GD_UI_CSS } from "../../shared/ui.js";

export function renderHomeHtml({ colo = "IAD" } = {}) {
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
      --border: rgba(255, 255, 255, 0.08);
      --border-hover: rgba(255, 255, 255, 0.16);
      --text-primary: #f5f5f7;
      --text-secondary: #86868b;
      --text-tertiary: #515154;
      --system-font: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
      --ease-apple: cubic-bezier(0.22, 1, 0.36, 1);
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
      justify-content: space-between;
      align-items: center;
      padding: 2.5rem 1.5rem calc(2.5rem + env(safe-area-inset-bottom));
      position: relative;
      overflow-x: hidden;
    }

    /* Ambient Apple studio vignette */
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

    .wrapper {
      max-width: 660px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 3.25rem;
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

    /* Navigation */
    nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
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
      font-size: 0.95rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: var(--text-primary);
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 0.75rem;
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

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.78rem;
      color: var(--text-secondary);
      background: rgba(255, 255, 255, 0.035);
      padding: 0.35rem 0.75rem;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.06);
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #34c759;
    }

    /* Hero - Centerpiece Emblem */
    .hero {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1.5rem;
    }

    .hero-logo-frame {
      position: relative;
      display: inline-block;
    }

    .hero-logo {
      width: 104px;
      height: 104px;
      border-radius: 26px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.7), 0 0 50px rgba(255, 255, 255, 0.04);
      object-fit: cover;
      display: block;
      transition: transform 0.35s var(--ease-apple), box-shadow 0.35s var(--ease-apple);
    }

    .hero-logo:hover {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 24px 54px rgba(0, 0, 0, 0.8), 0 0 60px rgba(255, 255, 255, 0.06);
    }

    .hero-lead {
      color: var(--text-secondary);
      font-size: clamp(1.1rem, 2.2vw, 1.25rem);
      line-height: 1.52;
      font-weight: 400;
      max-width: 540px;
      letter-spacing: -0.015em;
    }

    /* Cards */
    .cards-grid {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 1.6rem 1.75rem;
      text-decoration: none;
      color: inherit;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.25rem;
      transition: background 0.25s var(--ease-apple),
                  border-color 0.25s var(--ease-apple),
                  transform 0.2s var(--ease-apple);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    .card.clickable {
      cursor: pointer;
    }

    .card.clickable:hover {
      background: var(--surface-hover);
      border-color: var(--border-hover);
      transform: translateY(-2px);
    }

    .card.clickable:active {
      transform: scale(0.99);
    }

    .card-content {
      display: flex;
      flex-direction: column;
      gap: 0.28rem;
    }

    .card-title {
      font-size: 1.12rem;
      font-weight: 600;
      letter-spacing: -0.018em;
      color: var(--text-primary);
    }

    .card-desc {
      font-size: 0.92rem;
      color: var(--text-secondary);
      line-height: 1.45;
      font-weight: 400;
    }

    .card-action {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 500;
      flex-shrink: 0;
    }

    .card.clickable:hover .card-action {
      color: var(--text-primary);
    }

    .arrow {
      width: 14px;
      height: 14px;
      stroke: currentColor;
      stroke-width: 2;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: transform 0.25s var(--ease-apple);
    }

    .card.clickable:hover .arrow {
      transform: translateX(3px);
    }

    .badge-pill {
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      padding: 0.3rem 0.65rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: var(--text-secondary);
      text-transform: uppercase;
    }

    /* Footer */
    footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: var(--text-tertiary);
      padding-top: 2rem;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      width: 100%;
      max-width: 660px;
      margin-top: 3.5rem;
    }

    @media (max-width: 580px) {
      .card {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.85rem;
      }
      .card-action {
        align-self: flex-end;
      }
      footer {
        flex-direction: column;
        gap: 0.75rem;
        align-items: flex-start;
      }
    }
    ${GD_UI_CSS}
    .card { border-color: var(--gd-border-alpha); box-shadow: var(--gd-shadow-md); }
    .hero-lead, .card-desc { max-width: 65ch; }
  </style>
</head>
<body>
  <div class="wrapper">
    <!-- Top Bar -->
    <nav>
      <a href="https://gencdogus.net" class="brand" title="GD Labs Home">
        <img class="nav-logo" src="${logoDataUri}" alt="GD Labs Logo">
        <span class="brand-name">GD Labs</span>
      </a>

      <div class="nav-right">
        <div class="nav-tabs">
          <a href="/journal" class="nav-tab-link active">Trading Journal</a>
        </div>

        <div class="status-pill">
          <span class="status-dot"></span>
          <span>Edge Active</span>
        </div>
      </div>
    </nav>

    <!-- Hero: Centerpiece Emblem -->
    <header class="hero">
      <div class="hero-logo-frame">
        <img class="hero-logo" src="${logoDataUri}" alt="GD Labs Emblem">
      </div>
    </header>

    <!-- Cards Grid -->
    <main class="cards-grid">
      <!-- Trading Journal Primary Gateway -->
      <a href="/journal" class="card clickable">
        <div class="card-content">
          <h2 class="card-title">Trading Journal</h2>
        </div>
        <div class="card-action">
          <span>Open Journal</span>
          <svg class="arrow" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      </a>
    </main>

    <!-- Footer -->
    <footer>
      <span>&copy; ${new Date().getFullYear()} GD Labs &bull; journal.gencdogus.net</span>
      <span>Cloudflare Edge (${colo}) &bull; TLS 1.3</span>
    </footer>
  </div>
</body>
</html>`;
}
