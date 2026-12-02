const LOGO_BASE64 = '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAFoAWgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4EXinA0zPApwOTQA8Hijd/k03PFAAIoAfmlB57U2lBoAUmjOemKTNGaAFBopBSmgBM/SjdSGkzQA4n6UhPFBP+TTc+tAATgU0k0uab+lACZ4pM49PyoP60h9qAEJ+lMP4U49KQ0ANzxzTCe9O6009eKAGHpTD16Zp5phNADT7Cmt+FONNNADD1ptOPWmE8UANamdaeaY3NADSe3SmGnHmmtQA0mmGnE0ygBDzTWpxNMY0AMbn8aaQMdKeelNPFADCPpTDxTyaaaAGHrScDPFOPSmHmgBCKZ36AU4000AIRwaKQniigD0KnCoxTwcfWgBw96UHGf6U0H3pR0oAdRupPrRigBwpcZptLQAucdaCaQ9KSgBe9HQUCigBDTf5040h6c0AIRTaG6UmeKAENITSnFM7UABIpppTk03vQAhpp60rU0/nQA09KYc08+lNY0AMbvTDTzyKYaAGEc+lI1OamHrxQAw80zrTzTaAGGmtTm5ph5zQA08imnrTjTTQA1uKjNOPek4oAYaaTgU80w0ANPNNPSnE9aawxQA0/pTCaeeaYQKAG0hpxphoAaehooI49qKAPQB2z6UoNNJxRmgB4608HNRbqcDQA8HtSg4pooz+NAD91Jmmg0ueKAHYz0oyKQUh55oAUmigUmf/ANVAAWppbilJzTfxoAWmninZ/CmE8mkAhppIpxPFNNMAphOOtKSaafegBDTSfSg5/CmmgAJximE05qZj3oAQmmHkU48UwnrQA080lLTelADSaYTSsfypOtADDTTz0px6UwntQA1qaacRnNNIwaAGGmk04ntTSc0ANPJpppxphoAaTzTScmlbmm/lQAhppNOamGgBCc0zFOJx16UhPrQA1u9FB6GigDvc/jxS03IozzSAcKeKZmlzTAkzxSZpu7il3UAO6/Wlzimg9KC2RSAdmlBpgNLnigBc5pCaTPajOaYB6UHFFNPFIBSeKbRmkJpgBpp60pppNACd+tJxS5prGgBD060w8ClPSm5oAQ9aaelObpUZNIBCcimmnEZzTCcGmA001jmlPWmE96QCGk4FKTxTGPNADWNNNLTTTAQ00mlPpTD+VADTSUp59KaT0oAQ8VGacxppoATAJpppSaY1ACHvTacaaeaQDTTT1pxNMJpgNzxRQx4ooA7sHj8KdmogelPzQA/dQDTAadnP+NAD+1LmmA9qXNADs5PqKUHmmilyMUgFzQTTQ3GaM0wFzmlzSUhNADt1NzQxwKQ0AGcU0nmlNN70gAnik9aXpSE46UAITgUwmlY5ptMBKQnFKaYxoACaYfWlOfxpCeKAGk0xj9KcTTSKAG009KcaaTQAxjyaYRmnfypDxQA3timE05ulMJoAaaQ9qU00mgBpph+tPY0wmgBrU0mlPOaaaAEb601velJpCRQA0mmE4pzGmmgBDxTKc1NP50AIwopG6UUCO4B/lShqYDyPpS9KBjwadmmA8UZzQA/d+dOBqOloAkDYozjvUefrS9aAHg0pOKZnvigtQA4tg0me9Npc0AOJoJNNJNID+dACk5+vvSdelKBnjrRtwaADIpjGlLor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';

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
      --ease-apple: cubic-bezier(0.16, 1, 0.3, 1);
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
      <div class="product-orbit" aria-label="GD Labs workspaces">
        <div class="product-hub">
          <div class="hub-mark"><img src="/logo.jpg" alt="GD Labs"></div>
          <span>YOUR WORKSPACE<br>CONNECTED BY DESIGN</span>
        </div>
        <a class="product-card" href="https://journal.gencdogus.net" aria-label="Open Journal workspace">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M8 19.5V7.5a3 3 0 0 1 3-3M9 9h7M9 13h7"/></svg></span>
          <span><strong>Journal</strong><small>Daily journal &amp; notes</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
        <a class="product-card" href="https://health.gencdogus.net" aria-label="Open Health workspace">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h4l2.2-6 4.1 12 2.1-6H21"/></svg></span>
          <span><strong>Health</strong><small>Training &amp; progress</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
        <a class="product-card" href="https://finance.gencdogus.net" aria-label="Open Finance workspace">
          <span class="product-icon" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19V5M4 19h17M7 15l4-4 3 2 6-7"/><path d="M16 6h4v4"/></svg></span>
          <span><strong>Finance</strong><small>Financial overview</small></span><svg class="product-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>
        </a>
        <a class="product-card" href="https://architecture.gencdogus.net" aria-label="Open Architecture reference">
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
    const safeStorage = {
      getItem(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
      setItem(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    };
    function initTheme() {
      const saved = safeStorage.getItem('gd-theme') || 'dark';
      applyTheme(saved);
    }
    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      safeStorage.setItem('gd-theme', theme);
      const sun = document.getElementById('theme-icon-sun');
      const moon = document.getElementById('theme-icon-moon');
      if (sun && moon) {
        if (theme === 'light') {
          sun.style.display = 'none';
          moon.style.display = 'block';
        } else {
          sun.style.display = 'block';
          moon.style.display = 'none';
        }
      }
    }
    function toggleTheme() {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    }
    initTheme();

    function copyEmail(e) {
      if (e) e.stopPropagation();
      navigator.clipboard.writeText('contact@gencdogus.net').then(() => {
        const toast = document.getElementById('toast');
        const btnLabel = document.getElementById('copy-label');
        if (btnLabel) btnLabel.textContent = 'Copied';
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
      <div class="check-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h1 style="font-size: 1.5rem; font-weight: 600;">Message Received</h1>
      <p style="color: var(--text-secondary); max-width: 440px; line-height: 1.5;">Thank you for getting in touch. Your message has been routed to Anil Gencdogus. We typically respond within 24 hours.</p>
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
      <div class="error-code">404</div>
      <h1 style="font-size: 1.25rem; font-weight: 600;">Endpoint Not Found</h1>
      <p class="error-desc">The requested resource at <code style="color:var(--accent);">${path}</code> does not exist on this edge node or has been restricted.</p>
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
