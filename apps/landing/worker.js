import { LOGO_BASE64 } from '../shared/logo.js';
import { GD_UI_CSS, GD_UI_SCRIPT } from '../shared/ui.js';

const COMMON_HEADERS = {
  'content-type': 'text/html;charset=UTF-8',
  'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin'
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Static Assets: Logo & Favicon
    if (url.pathname === '/logo.jpg' || url.pathname === '/favicon.ico') {
      const binaryString = atob(LOGO_BASE64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return new Response(bytes.buffer, {
        headers: {
          'content-type': 'image/jpeg',
          'cache-control': 'public, max-age=31536000, immutable',
        },
      });
    }

    // 2. SEO: robots.txt (Requirement #7)
    if (url.pathname === '/robots.txt') {
      const robots = "User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nSitemap: https://gencdogus.net/sitemap.xml\n";
      return new Response(robots, {
        headers: { 'content-type': 'text/plain; charset=UTF-8', 'cache-control': 'public, max-age=86400' }
      });
    }

    // 3. SEO: sitemap.xml (Requirement #8)
    if (url.pathname === '/sitemap.xml') {
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://gencdogus.net/</loc>
    <lastmod>2026-11-10</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://gencdogus.net/privacy</loc>
    <lastmod>2026-11-10</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://gencdogus.net/terms</loc>
    <lastmod>2026-11-10</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://gencdogus.net/thank-you</loc>
    <lastmod>2026-11-10</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>`;
      return new Response(sitemap, {
        headers: { 'content-type': 'application/xml; charset=UTF-8', 'cache-control': 'public, max-age=86400' }
      });
    }

    // 4. Privacy Policy Page (Requirement #15)
    if (url.pathname === '/privacy') {
      return new Response(renderPrivacyHtml(), { headers: COMMON_HEADERS });
    }

    // 5. Terms Page (Requirement #16)
    if (url.pathname === '/terms') {
      return new Response(renderTermsHtml(), { headers: COMMON_HEADERS });
    }

    // 6. Thank You Page (Requirement #14)
    if (url.pathname === '/thank-you') {
      return new Response(renderThankYouHtml(), { headers: COMMON_HEADERS });
    }

    // 7. Home Page (Requirements #2, #3, #4, #5, #6, #9, #10, #11, #12, #13, #17, #18, #19)
    if (url.pathname === '/' || url.pathname === '') {
      const colo = request.cf?.colo || 'IAD';
      return new Response(renderHomeHtml(colo), { headers: COMMON_HEADERS });
    }

    // 8. Custom 404 Not Found Page (Requirement #1)
    return new Response(render404Html(url.pathname), {
      status: 404,
      headers: { ...COMMON_HEADERS, 'cache-control': 'no-cache, no-store, must-revalidate' }
    });
  }
};

/* -------------------------------------------------------------------------- */
/* STYLES & SHARED PARTIALS                                                   */
/* -------------------------------------------------------------------------- */

const SHARED_HEAD = (title, description, path = '/') => `
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${description}">

  <!-- Open Graph & Social Cards (Requirement #5) -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="GD Labs">
  <meta property="og:url" content="https://gencdogus.net${path}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="https://gencdogus.net/logo.jpg">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="https://gencdogus.net/logo.jpg">

  <!-- Favicon Set (Requirement #6) -->
  <link rel="icon" type="image/jpeg" href="/logo.jpg">
  <link rel="apple-touch-icon" href="/logo.jpg">
  <meta name="theme-color" content="#000000">

  <style>
    :root {
      --bg: #000000;
      --surface: rgba(255, 255, 255, 0.035);
      --surface-hover: rgba(255, 255, 255, 0.065);
      --border: rgba(255, 255, 255, 0.08);
      --border-hover: rgba(255, 255, 255, 0.16);
      --text-primary: #f5f5f7;
      --text-secondary: #86868b;
      --text-tertiary: #515154;
      --accent: #34c759;
      --system-font: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif;
      --ease-apple: cubic-bezier(0.22, 1, 0.36, 1);
    }

    [data-theme="light"] {
      --bg: #f5f5f7;
      --surface: rgba(255, 255, 255, 0.85);
      --surface-hover: #ffffff;
      --border: rgba(0, 0, 0, 0.08);
      --border-hover: rgba(0, 0, 0, 0.16);
      --text-primary: #1d1d1f;
      --text-secondary: #6e6e73;
      --text-tertiary: #a1a1a6;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    body {
      background-color: var(--bg);
      color: var(--text-primary);
      font-family: var(--system-font);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: background-color 0.4s var(--ease-apple), color 0.4s var(--ease-apple);
      padding: 0 1.25rem;
      position: relative;
    }

    .container {
      width: 100%;
      max-width: 660px;
      padding-top: 2.5rem;
      padding-bottom: 5rem;
      display: flex;
      flex-direction: column;
      gap: 2.5rem;
    }

    /* Nav */
    nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      min-width: 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: inherit;
    }
    .brand img {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--border);
    }

    .nav-tabs {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 0.25rem;
    }
    .nav-tab-link {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-decoration: none;
      padding: 0.35rem 0.85rem;
      border-radius: 999px;
      transition: all 0.2s var(--ease-apple);
    }
    .nav-tab-link:hover {
      color: var(--text-primary);
    }
    .nav-tab-link.active {
      background: var(--text-primary);
      color: var(--bg);
      font-weight: 600;
    }

    .brand span {
      font-size: 1rem;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .theme-toggle {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.25rem;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-secondary);
      padding: 0.25rem 0.625rem;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--border);
    }
    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: #34c759;
      box-shadow: 0 0 8px #34c759;
    }

    /* Home product constellation */
    .home-page {
      --accent: #37d67a;
      background:
        radial-gradient(ellipse at 50% 53%, rgba(44, 179, 102, .11), transparent 31rem),
        radial-gradient(ellipse at 12% 15%, rgba(77, 127, 255, .07), transparent 28rem),
        var(--bg);
    }
    .home-page .container {
      width: min(100%, 1180px);
      max-width: 1180px;
      min-height: 100svh;
      padding-top: 1.35rem;
      padding-bottom: 1.25rem;
      gap: 0;
    }
    .home-page nav {
      position: relative;
      z-index: 2;
      padding: .45rem .6rem;
    }
    .home-page .hero {
      flex: 1;
      min-height: min(790px, calc(100svh - 132px));
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: .8rem;
      text-align: center;
      position: relative;
      isolation: isolate;
      padding: 2rem 0 1.25rem;
    }
    .home-page .hero::before {
      content: "";
      position: absolute;
      z-index: -1;
      width: min(76vw, 760px);
      aspect-ratio: 1;
      border: 1px solid rgba(255,255,255,.035);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(38, 196, 109, .075), transparent 63%);
      animation: constellation-breathe 9s ease-in-out infinite;
      pointer-events: none;
    }
    .home-page .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: .55rem;
      color: var(--accent);
      font-size: .68rem;
      letter-spacing: .18em;
      font-weight: 650;
      text-transform: uppercase;
    }
    .home-page .hero-title {
      max-width: 800px;
      color: var(--text-primary);
      font-size: clamp(2.45rem, 5vw, 4rem);
      line-height: .97;
      font-weight: 650;
      letter-spacing: -.075em;
    }
    .home-page .hero-title em { color: var(--accent); font-style: normal; }
    .home-page .hero-copy {
      max-width: 550px;
      color: var(--text-secondary);
      font-size: clamp(.9rem, 1.3vw, 1rem);
      line-height: 1.65;
    }
    .home-page .product-orbit {
      width: min(100%, 900px);
      min-height: 270px;
      display: grid;
      grid-template-columns: minmax(190px, 1fr) minmax(170px, 220px) minmax(190px, 1fr);
      grid-template-rows: repeat(3, minmax(78px, 1fr));
      gap: 16px 24px;
      align-items: center;
      position: relative;
      margin: .25rem auto 0;
    }
    .home-page .product-orbit::before,
    .home-page .product-orbit::after {
      content: "";
      position: absolute;
      z-index: -1;
      left: 15%; right: 15%; top: 50%;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(55,214,122,.28), transparent);
      transform: rotate(-10deg);
    }
    .home-page .product-orbit::after { transform: rotate(10deg); }
    .home-page .product-hub {
      grid-column: 2;
      grid-row: 1 / 3;
      align-self: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: .7rem;
      color: var(--text-tertiary);
      font: 500 .62rem/1.5 var(--system-font);
      letter-spacing: .14em;
    }
    .home-page .hub-mark {
      position: relative;
      width: 114px;
      height: 114px;
      display: grid;
      place-items: center;
      border-radius: 34px;
      border: 1px solid rgba(255,255,255,.14);
      background: linear-gradient(145deg, rgba(255,255,255,.12), rgba(255,255,255,.035));
      box-shadow: 0 0 70px rgba(55,214,122,.16), inset 0 1px rgba(255,255,255,.17);
      backdrop-filter: blur(24px) saturate(140%);
      animation: hub-float 6s ease-in-out infinite;
    }
    .home-page .hub-mark::before {
      content: "";
      position: absolute;
      inset: -10px;
      border: 1px solid rgba(55,214,122,.18);
      border-radius: 40px;
      animation: hub-ring 5s ease-in-out infinite;
    }
    .home-page .hub-mark img { width: 82px; height: 82px; border-radius: 24px; object-fit: cover; }
    .home-page .product-card {
      min-height: 78px;
      display: flex;
      align-items: center;
      gap: .9rem;
      padding: 1rem 1.1rem;
      border: 1px solid var(--border);
      border-radius: 20px;
      color: var(--text-primary);
      text-align: left;
      text-decoration: none;
      background: linear-gradient(140deg, rgba(255,255,255,.075), rgba(255,255,255,.025));
      box-shadow: 0 18px 48px rgba(0,0,0,.19), inset 0 1px rgba(255,255,255,.08);
      backdrop-filter: blur(22px) saturate(145%);
      transition: border-color .25s var(--ease-apple), background .25s var(--ease-apple), transform .25s var(--ease-apple), box-shadow .25s var(--ease-apple);
      animation: card-drift 6.5s ease-in-out infinite;
    }
    .home-page .product-card:nth-of-type(3) { animation-delay: -.8s; }
    .home-page .product-card:nth-of-type(4) { animation-delay: -1.7s; }
    .home-page .product-card:nth-of-type(5) { animation-delay: -2.6s; }
    .home-page .product-card:nth-of-type(6) { animation-delay: -3.4s; }
    .home-page .product-card:hover,
    .home-page .product-card:focus-visible {
      z-index: 1;
      outline: none;
      transform: translateY(-4px) scale(1.025);
      border-color: rgba(55,214,122,.48);
      background: linear-gradient(140deg, rgba(55,214,122,.13), rgba(255,255,255,.045));
      box-shadow: 0 22px 52px rgba(0,0,0,.3), 0 0 32px rgba(55,214,122,.12), inset 0 1px rgba(255,255,255,.12);
    }
    .home-page .product-card:nth-of-type(1) { grid-column: 1; grid-row: 1; }
    .home-page .product-card:nth-of-type(2) { grid-column: 3; grid-row: 1; }
    .home-page .product-card:nth-of-type(3) { grid-column: 1; grid-row: 2; }
    .home-page .product-card:nth-of-type(4) { grid-column: 3; grid-row: 2; }
    .home-page .product-card:nth-of-type(5) { grid-column: 2; grid-row: 3; justify-self: center; }
    .home-page .product-icon {
      width: 40px; height: 40px; flex: 0 0 40px;
      display: grid; place-items: center; border-radius: 13px;
      color: #9df5bf; border: 1px solid rgba(55,214,122,.19);
      background: rgba(55,214,122,.08);
    }
    .home-page .product-card strong { display: block; font-size: .98rem; font-weight: 600; letter-spacing: -.025em; }
    .home-page .product-card small { display: block; margin-top: .22rem; color: var(--text-secondary); font-size: .72rem; }
    .home-page .product-arrow { margin-left: auto; color: var(--text-tertiary); transition: color .2s, transform .2s; }
    .home-page .product-card:hover .product-arrow { color: var(--accent); transform: translate(2px,-2px); }
    .home-page .cta-hero-btn { margin-top: .35rem; border-radius: 999px; padding: .8rem 1.25rem; }
    .home-page footer { width: 100%; }
    @keyframes card-drift { 0%,100% { translate: 0 0; } 50% { translate: 0 -5px; } }
    @keyframes hub-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
    @keyframes hub-ring { 0%,100% { transform: scale(1); opacity: .55; } 50% { transform: scale(1.035); opacity: 1; } }
    @keyframes constellation-breathe { 0%,100% { opacity: .55; transform: scale(.97); } 50% { opacity: 1; transform: scale(1.02); } }
    @media (max-width: 760px) {
      .home-page .container { padding: .8rem 0 calc(1rem + env(safe-area-inset-bottom)); }
      .home-page .hero { min-height: auto; padding: 3.2rem 0 2rem; }
      .home-page .product-orbit {
        width: min(100%, 520px);
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-rows: auto auto auto auto;
        gap: 12px;
      }
      .home-page .product-hub { grid-column: 1 / -1; grid-row: 1; margin: .3rem 0 1.2rem; }
      .home-page .product-card:nth-of-type(n) { grid-column: auto; grid-row: auto; transform: none; animation: card-drift 7s ease-in-out infinite; }
      .home-page .product-card { min-height: 82px; gap: .65rem; padding: .85rem .75rem; }
      .home-page .product-icon { width: 34px; height: 34px; flex-basis: 34px; }
      .home-page .product-card strong { font-size: .88rem; }
      .home-page .product-card small { font-size: .66rem; }
      .home-page .product-arrow { width: 13px; }
      .home-page .product-orbit::before, .home-page .product-orbit::after { display: none; }
      .home-page footer { align-items: flex-start; gap: 1rem; }
    }
    @media (max-width: 430px) {
      .home-page .nav-actions { gap: .45rem; }
      .home-page .status-badge { font-size: .68rem; }
      .home-page .hero { padding-top: 2.4rem; }
      .home-page .hero-title { font-size: clamp(2.35rem, 12vw, 3.4rem); }
      .home-page .product-orbit { gap: 9px; }
      .home-page .product-card { border-radius: 16px; }
      .home-page footer { flex-direction: column; }
      .home-page .footer-links { gap: 1rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .home-page *, .home-page *::before, .home-page *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; transition-duration: .01ms !important; }
    }

    /* Typography & Sections */
    .hero {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .emblem {
      width: 104px;
      height: 104px;
      border-radius: 24px;
      border: 1px solid var(--border);
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
    }
    .bio {
      font-size: 1.15rem;
      line-height: 1.5;
      color: var(--text-secondary);
      font-weight: 400;
      max-width: 520px;
      letter-spacing: -0.01em;
    }

    /* Primary CTA Button (Requirement #2) */
    .cta-hero-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 0.8rem 1.4rem;
      background: var(--text-primary);
      color: var(--bg);
      font-size: 0.9rem;
      font-weight: 600;
      border-radius: 12px;
      text-decoration: none;
      width: fit-content;
      transition: opacity 0.2s, transform 0.15s;
    }
    .cta-hero-btn:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    /* Cards */
    .card-list {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      text-decoration: none;
      color: inherit;
      transition: all 0.3s var(--ease-apple);
      backdrop-filter: blur(20px);
      cursor: pointer;
    }
    .card:hover {
      background: var(--surface-hover);
      border-color: var(--border-hover);
      transform: translateY(-1px);
    }
    .card-text {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }
    .card-title {
      font-size: 1rem;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .card-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.4;
    }
    .card-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.75rem;
      color: var(--text-secondary);
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--border);
    }

    /* Footer */
    footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
      font-size: 0.8rem;
      color: var(--text-tertiary);
    }
    .footer-links {
      display: flex;
      gap: 1.25rem;
    }
    .footer-links a {
      color: var(--text-secondary);
      text-decoration: none;
      transition: color 0.2s;
    }
    .footer-links a:hover {
      color: var(--text-primary);
    }

    /* Toast */
    .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      background: rgba(28, 28, 30, 0.95);
      border: 1px solid var(--border-hover);
      color: #fff;
      padding: 0.75rem 1.25rem;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      opacity: 0;
      transition: all 0.3s var(--ease-apple);
      backdrop-filter: blur(16px);
      z-index: 100;
    }
    .toast.show {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }

    /* Sticky Mobile CTA (Requirement #11) */
    .sticky-mobile-cta {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(20px);
      border-top: 1px solid var(--border);
      padding: 0.75rem 1.25rem calc(0.75rem + env(safe-area-inset-bottom));
      z-index: 90;
      justify-content: space-between;
      align-items: center;
    }
    .sticky-mobile-cta a, .sticky-mobile-cta button {
      padding: 0.65rem 1rem;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 600;
      text-decoration: none;
      border: none;
      cursor: pointer;
    }
    .sticky-mobile-cta .btn-primary {
      background: var(--text-primary);
      color: var(--bg);
    }

    /* Cookie Banner (Requirement #17) */
    .cookie-banner {
      position: fixed;
      bottom: max(1.5rem, env(safe-area-inset-bottom));
      left: 1.5rem;
      right: 1.5rem;
      max-width: 480px;
      margin: 0 auto;
      background: rgba(20, 20, 22, 0.95);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5);
      backdrop-filter: blur(20px);
      z-index: 95;
      font-size: 0.8rem;
      color: var(--text-secondary);
      transform: translateY(120%);
      transition: transform 0.4s var(--ease-apple);
    }
    .cookie-banner.visible {
      transform: translateY(0);
    }
    .cookie-banner a {
      color: var(--text-primary);
      text-decoration: underline;
    }
    .cookie-btn {
      background: var(--text-primary);
      color: var(--bg);
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      min-height: 44px;
    }

    /* Mobile Breakpoints (Requirement #10) */
    @media (max-width: 640px) {
      body { padding-left: max(1rem, env(safe-area-inset-left)); padding-right: max(1rem, env(safe-area-inset-right)); overflow-x: hidden; }
      .container { padding-top: 1.5rem; padding-bottom: 8rem; gap: 2rem; min-width: 0; }
      nav { flex-wrap: wrap; row-gap: 0.9rem; }
      nav > div:first-child { display: contents !important; }
      .brand { order: 1; }
      .nav-actions { order: 2; margin-left: auto; }
      .status-badge { display: none; }
      .nav-tabs { order: 3; width: 100%; justify-content: space-between; gap: 0; padding: 0.2rem; }
      .nav-tab-link { flex: 1 1 auto; text-align: center; padding: 0.5rem 0.3rem; font-size: 0.72rem; white-space: nowrap; }
      .hero { gap: 1rem; }
      .emblem { width: 88px; height: 88px; border-radius: 20px; }
      .bio { font-size: 1rem; }
      .card { padding: 1.25rem; }
      .sticky-mobile-cta { display: flex; }
      footer { flex-direction: column; align-items: flex-start; gap: 1rem; }
      .footer-links { flex-wrap: wrap; gap: 0.75rem 1.1rem; }
      .cookie-banner {
        left: max(1rem, env(safe-area-inset-left));
        right: max(1rem, env(safe-area-inset-right));
        bottom: calc(7rem + env(safe-area-inset-bottom));
        width: auto;
        max-width: none;
        margin: 0;
        padding: 0.9rem;
        flex-direction: column;
        align-items: stretch;
        gap: 0.7rem;
        font-size: 0.82rem;
        line-height: 1.45;
      }
      .cookie-btn { width: 100%; font-size: 0.875rem; }
    }
    ${GD_UI_CSS}
    .home-page .product-card {
      border-radius: 20px;
      border-color: var(--gd-border-alpha);
      box-shadow: var(--gd-shadow-md), inset 0 1px rgb(255 255 255 / 0.08);
    }
    .home-page .product-icon { border-radius: 12px; }
    .home-page .hero-copy, .bio, .legal-content p, .legal-content li { max-width: 65ch; }
  </style>
`;

/* -------------------------------------------------------------------------- */
/* PAGE RENDERERS                                                             */
/* -------------------------------------------------------------------------- */

function renderHomeHtml(colo) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  ${SHARED_HEAD(
    "GD Labs | Private Edge Infrastructure & Engineering",
    "GD Labs private digital infrastructure and edge-native engineering."
  )}
</head>
<body class="home-page">
  <div class="container">
    <nav>
      <a href="/" class="brand">
        <img src="/logo.jpg" alt="GD Labs Monogram Logo">
        <span>GD Labs</span>
      </a>
      <div class="nav-actions">
        <button class="theme-toggle" onclick="toggleTheme()" aria-label="Toggle Theme">
          <svg id="theme-icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          <svg id="theme-icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>
        <div class="status-badge">
          <div class="status-dot"></div>
          <span>Online</span>
        </div>
      </div>
    </nav>

    <main class="hero">
      <p class="eyebrow"><span class="status-dot"></span> YOUR PERSONAL WORKSPACE</p>
      <h1 class="hero-title">One calm place<br>for <em>everything.</em></h1>
      <p class="hero-copy">Choose a workspace to pick up where you left off. Your tools stay focused, connected, and easy to find.</p>
      <div class="product-orbit gd-focus-stage" aria-label="GD Labs workspaces">
        <div class="product-hub">
          <div class="hub-mark"><img src="/logo.jpg" alt="GD Labs"></div>
          <span>YOUR WORKSPACE<br>CONNECTED BY DESIGN</span>
        </div>
        <a class="product-card gd-focus-item" href="https://journal.gencdogus.net" aria-label="Open Journal workspace">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M8 19.5V7.5a3 3 0 0 1 3-3M9 9h7M9 13h7"/></svg></span>
          <span><strong>Journal</strong><small>Daily journal &amp; notes</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
        <a class="product-card gd-focus-item" href="https://health.gencdogus.net" aria-label="Open Health workspace">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h4l2.2-6 4.1 12 2.1-6H21"/></svg></span>
          <span><strong>Health</strong><small>Training &amp; progress</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
        <a class="product-card gd-focus-item" href="https://finance.gencdogus.net" aria-label="Open Finance workspace">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19V5M4 19h17M7 15l4-4 3 2 6-7"/><path d="M16 6h4v4"/></svg></span>
          <span><strong>Finance</strong><small>Financial overview</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
        <a class="product-card gd-focus-item" href="https://architecture.gencdogus.net" aria-label="Open Architecture reference">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="m11 7-5 9m7-9 5 9M7 18h10"/></svg></span>
          <span><strong>Architecture</strong><small>How the platform works</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
      </div>
      <a href="mailto:contact@gencdogus.net" class="cta-hero-btn"><span>Direct inquiries</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></a>
    </main>

    <footer>
      <div>&copy; 2026 GD Labs &bull; Boston, MA</div>
      <div class="footer-links">
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="https://gencdogus.net">gencdogus.net</a>
      </div>
    </footer>
  </div>

  <!-- Toast Notification (Requirement #12) -->
  <div id="toast" class="toast">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34c759" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
    <span>Email copied to clipboard</span>
  </div>

  <!-- Sticky Mobile CTA (Requirement #11) -->
  <div class="sticky-mobile-cta">
    <span style="font-size:0.8rem; color:var(--text-secondary);">Direct Inquiries</span>
    <button class="btn-primary" onclick="copyEmail(event)">Copy Email</button>
  </div>

  <!-- Cookie Banner (Requirement #17) -->
  <div class="cookie-banner" id="cookieBanner" role="region" aria-label="Cookie notice" aria-hidden="true">
    <span>GD Labs uses strictly necessary edge cookies for security and performance. Learn more in our <a href="/privacy">Privacy Policy</a>.</span>
    <button class="cookie-btn" id="cookieAccept" type="button">Accept</button>
  </div>

  <script>
    ${GD_UI_SCRIPT}
    const safeStorage = {
      getItem(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
      setItem(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    };
    function initTheme() {
      const saved = safeStorage.getItem('gd-theme') || 'dark';
      applyTheme(saved, false);
    }
    function applyTheme(theme, animate = true) {
      document.documentElement.setAttribute('data-theme', theme);
      safeStorage.setItem('gd-theme', theme);
      const sun = document.getElementById('theme-icon-sun');
      const moon = document.getElementById('theme-icon-moon');
      if (sun && moon) {
        if (theme === 'light') {
          sun.style.display = 'none';
          moon.style.display = 'block';
          if (animate && window.gdUI) window.gdUI.animateIconSwap(moon);
        } else {
          sun.style.display = 'block';
          moon.style.display = 'none';
          if (animate && window.gdUI) window.gdUI.animateIconSwap(sun);
        }
      }
    }
    function toggleTheme() {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    }
    initTheme();

    function copyEmail(e) {
      if (e) e.stopPropagation();
      const trigger = e?.currentTarget;
      navigator.clipboard.writeText('contact@gencdogus.net').then(() => {
        const toast = document.getElementById('toast');
        const btnLabel = document.getElementById('copy-label');
        if (btnLabel) btnLabel.textContent = 'Copied';
        if (trigger && window.gdUI) window.gdUI.pulseSuccess(trigger);
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
          if (btnLabel) btnLabel.textContent = 'Copy';
        }, 2000);
      });
    }

    function checkCookies() {
      if (!safeStorage.getItem('gd-cookies-accepted')) {
        setTimeout(() => {
          const banner = document.getElementById('cookieBanner');
          banner.classList.add('visible');
          banner.setAttribute('aria-hidden', 'false');
        }, 800);
      }
    }
    function acceptCookies() {
      safeStorage.setItem('gd-cookies-accepted', 'true');
      const banner = document.getElementById('cookieBanner');
      const focusedControl = banner.contains(document.activeElement) ? document.activeElement : null;
      if (focusedControl) focusedControl.blur();
      banner.classList.remove('visible');
      banner.setAttribute('aria-hidden', 'true');
    }
    document.getElementById('cookieAccept').addEventListener('click', acceptCookies);
    checkCookies();
  </script>
</body>
</html>`;
}

function renderPrivacyHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  ${SHARED_HEAD(
    "GD Labs | Privacy Policy",
    "Privacy and data protection principles for GD Labs edge infrastructure and services.",
    "/privacy"
  )}
  <style>
    .legal-content { display: flex; flex-direction: column; gap: 1.5rem; line-height: 1.7; color: var(--text-secondary); font-size: 0.95rem; }
    .legal-content h1 { font-size: 1.6rem; color: var(--text-primary); font-weight: 700; margin-bottom: 0.5rem; letter-spacing: -0.02em; }
    .legal-content h2 { font-size: 1.15rem; color: var(--text-primary); font-weight: 600; margin-top: 1rem; }
    .legal-content p, .legal-content ul { margin-bottom: 0.5rem; }
    .legal-content ul { padding-left: 1.25rem; }
  </style>
</head>
<body>
  <div class="container">
    <nav>
      <a href="/" class="brand">
        <img src="/logo.jpg" alt="GD Labs Monogram Logo">
        <span>GD Labs</span>
      </a>
      <a href="/" class="card-pill">&larr; Back to Home</a>
    </nav>

    <div class="legal-content">
      <h1>Privacy Policy</h1>
      <p>Last updated: November 10, 2026. GD Labs is dedicated to rigorous operational privacy, zero third-party tracking, and edge-native security.</p>

      <h2>1. Information We Collect</h2>
      <p>We believe in minimal data footprint. We do not sell personal data, utilize behavioral tracking scripts, or maintain ad networks. Information processed includes:</p>
      <ul>
        <li><strong>Infrastructure Telemetry:</strong> Anonymized connection telemetry (IP address, TLS cipher, Cloudflare Edge datacenter code) processed strictly for DDoS mitigation and routing.</li>
        <li><strong>Direct Communications:</strong> Email addresses and inquiries submitted to contact@gencdogus.net.</li>
        <li><strong>Private Application Data:</strong> Telemetry for authorized users (e.g. trading analytics and fitness routines) encrypted and isolated behind Zero Trust access controls.</li>
      </ul>

      <h2>2. Cookies &amp; Storage</h2>
      <p>GD Labs uses strictly necessary local storage items (such as theme preferences and security tokens). No third-party marketing cookies are stored or distributed.</p>

      <h2>3. Security Architecture</h2>
      <p>All traffic is encrypted in transit using TLS 1.3 with HSTS enforcement, DNSSEC verification, and automated edge protection.</p>

      <h2>4. Inquiries</h2>
      <p>For data privacy requests or technical inquiries, contact <a href="mailto:contact@gencdogus.net" style="color:var(--text-primary);">contact@gencdogus.net</a>.</p>
    </div>

    <footer>
      <div>&copy; 2026 GD Labs</div>
      <div class="footer-links">
        <a href="/">Home</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

function renderTermsHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  ${SHARED_HEAD(
    "GD Labs | Terms of Service",
    "Terms of service and private system usage policy for GD Labs.",
    "/terms"
  )}
  <style>
    .legal-content { display: flex; flex-direction: column; gap: 1.5rem; line-height: 1.7; color: var(--text-secondary); font-size: 0.95rem; }
    .legal-content h1 { font-size: 1.6rem; color: var(--text-primary); font-weight: 700; margin-bottom: 0.5rem; letter-spacing: -0.02em; }
    .legal-content h2 { font-size: 1.15rem; color: var(--text-primary); font-weight: 600; margin-top: 1rem; }
    .legal-content p, .legal-content ul { margin-bottom: 0.5rem; }
    .legal-content ul { padding-left: 1.25rem; }
  </style>
</head>
<body>
  <div class="container">
    <nav>
      <a href="/" class="brand">
        <img src="/logo.jpg" alt="GD Labs Monogram Logo">
        <span>GD Labs</span>
      </a>
      <a href="/" class="card-pill">&larr; Back to Home</a>
    </nav>

    <div class="legal-content">
      <h1>Terms of Service</h1>
      <p>Effective Date: November 10, 2026. By accessing GD Labs digital endpoints, you agree to the following terms:</p>

      <h2>1. Permitted Use</h2>
      <p>Public endpoints are provided for engineering evaluation and institutional demonstration. Unauthorized penetration testing, reverse engineering of private binaries, or automated vulnerability probing is strictly prohibited.</p>

      <h2>2. Private Applications &amp; Telemetry</h2>
      <p>Subdomains including journal.gencdogus.net, health.gencdogus.net, and finance.gencdogus.net are private systems guarded behind Cloudflare Zero Trust and cryptographic authentication. Access without explicit authorization constitutes a violation of these terms.</p>

      <h2>3. Disclaimer &amp; Liability</h2>
      <p>All services are provided on an &ldquo;as is&rdquo; basis without warranties of any kind. Financial telemetry displayed within trading applications is for personal analytical reference only and does not constitute financial advice.</p>

      <h2>4. Contact</h2>
      <p>Questions regarding service terms should be directed to <a href="mailto:contact@gencdogus.net" style="color:var(--text-primary);">contact@gencdogus.net</a>.</p>
    </div>

    <footer>
      <div>&copy; 2026 GD Labs</div>
      <div class="footer-links">
        <a href="/">Home</a>
        <a href="/privacy">Privacy</a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

function renderThankYouHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  ${SHARED_HEAD(
    "GD Labs | Thank You",
    "Confirmation of direct communication receipt.",
    "/thank-you"
  )}
  <style>
    .message-box { text-align: center; padding: 3rem 1.5rem; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; display: flex; flex-direction: column; align-items: center; gap: 1rem; }
    .check-icon { width: 52px; height: 52px; border-radius: 50%; background: rgba(52,199,89,0.12); color: #34c759; display: flex; align-items: center; justify-content: center; }
  </style>
</head>
<body>
  <div class="container">
    <nav>
      <a href="/" class="brand">
        <img src="/logo.jpg" alt="GD Labs Monogram Logo">
        <span>GD Labs</span>
      </a>
    </nav>

    <div class="message-box">
      <div class="check-icon gd-pulse-success">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h1 style="font-size: 1.5rem; font-weight: 600;">Message Received</h1>
      <p style="color: var(--text-secondary); max-width: 440px; line-height: 1.5;">Thank you for getting in touch. Your message has been routed to GD Labs. We typically respond within 24 hours.</p>
      <a href="/" class="cta-hero-btn" style="margin-top: 1rem;">Return to GD Labs</a>
    </div>

    <footer>
      <div>&copy; 2026 GD Labs</div>
      <div class="footer-links">
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

function render404Html(path) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  ${SHARED_HEAD(
    "GD Labs | 404 Not Found",
    "The requested page or endpoint could not be found on GD Labs edge nodes.",
    path
  )}
  <style>
    .notfound-box { text-align: center; padding: 4rem 1.5rem; background: var(--surface); border: 1px solid var(--border); border-radius: 24px; display: flex; flex-direction: column; align-items: center; gap: 1.25rem; backdrop-filter: blur(20px); }
    .error-code { font-size: 3.5rem; font-weight: 700; letter-spacing: -0.04em; color: var(--text-primary); }
    .error-desc { color: var(--text-secondary); max-width: 420px; line-height: 1.5; font-size: 0.95rem; }
  </style>
</head>
<body>
  <div class="container">
    <nav>
      <a href="/" class="brand">
        <img src="/logo.jpg" alt="GD Labs Monogram Logo">
        <span>GD Labs</span>
      </a>
      <a href="/" class="card-pill">&larr; Return Home</a>
    </nav>

    <div class="notfound-box">
      <div class="error-code gd-tabular">404</div>
      <h1 style="font-size: 1.25rem; font-weight: 600;">Endpoint Not Found</h1>
      <p class="error-desc">No page exists at <code style="color:var(--accent);">${String(path).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])}</code>. Check the URL spelling or return to the home workspace selector below.</p>
      <a href="/" class="cta-hero-btn">Return to GD Labs Home</a>
    </div>

    <footer>
      <div>&copy; 2026 GD Labs</div>
      <div class="footer-links">
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}
