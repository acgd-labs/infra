const flowContent = {
  public: {
    steps: [
      {
        title: "Browser",
        copy: "Resolves DNS and connects over TLS 1.3 to the nearest Cloudflare POP."
      },
      {
        title: "Cloudflare edge",
        copy: "Terminates HTTPS, enforces security headers, and matches the custom domain."
      },
      {
        title: "Workers Static Assets",
        copy: "Serves the versioned HTML, CSS, and JS directly with no database lookup."
      }
    ],
    host: "gencdogus.net, architecture.gencdogus.net, health.gencdogus.net",
    auth: "Public read/UI routes (Health uses Bearer-token auth on its separate ingest host).",
    why: "Public sites stay fast without an edge login wall; Health keeps write ingestion isolated on health-ingest."
  },
  private: {
    steps: [
      {
        title: "Browser",
        copy: "Requests a private dashboard hostname over HTTPS."
      },
      {
        title: "Cloudflare Access",
        copy: "Verifies user identity against the Zero Trust policy before traffic reaches app code."
      },
      {
        title: "App Worker + binding",
        copy: "Renders the UI and reads only its bound store (KV or Durable Object)."
      }
    ],
    host: "journal.gencdogus.net, finance.gencdogus.net",
    auth: "Cloudflare Zero Trust identity required on every request; no-store cache headers.",
    why: "Edge authentication keeps auth boilerplate out of app Workers and blocks unauthorized probes early."
  },
  muse: {
    steps: [
      {
        title: "Muse agent",
        copy: "Parses meal descriptions or photos into structured calorie and macro JSON."
      },
      {
        title: "Ingest hostname",
        copy: "Posts to health-ingest.gencdogus.net with a Bearer token checked in constant time."
      },
      {
        title: "D1 NUTRITION_DB",
        copy: "Upserts the entry indexed by (date, logged_at) so Health reflects it immediately."
      }
    ],
    host: "health-ingest.gencdogus.net",
    auth: "Bearer token (HEALTH_INGEST_TOKEN) + 64 KiB body cap + strict schema validation.",
    why: "Splitting ingestion onto its own hostname avoids browser-login redirects for automated posts."
  },
  nt8: {
    steps: [
      {
        title: "NinjaTrader AddOn",
        copy: "Captures read-only account balances, fills, and positions from the desktop session."
      },
      {
        title: "Ingest hostname",
        copy: "Posts signed snapshots to journal-ingest.gencdogus.net with a monotonic sequence number."
      },
      {
        title: "SQLite TraderAccountDO",
        copy: "Rejects out-of-order packets (409) and persists the latest state for the Journal UI."
      }
    ],
    host: "journal-ingest.gencdogus.net",
    auth: "Shared ingest secret header (X-Trader-Ingest-Secret) + read-only safety tests in CI.",
    why: "A single Durable Object serializes snapshot writes and guarantees clean ordering."
  }
};

// Service table filters
const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
const serviceRows = Array.from(document.querySelectorAll(".service-table tbody tr"));

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter || "all";
    filterBtns.forEach((item) => {
      const active = item === btn;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    serviceRows.forEach((row) => {
      const tags = (row.dataset.tags || "").split(" ");
      row.hidden = filter !== "all" && !tags.includes(filter);
    });
  });
});

// Request path switcher with masked reveal
const pathTabs = Array.from(document.querySelectorAll(".path-tab"));
const flowPanel = document.getElementById("flowPanel");

function selectFlow(key, moveFocus = false) {
  const data = flowContent[key];
  if (!data) return;
  pathTabs.forEach((tab) => {
    const active = tab.dataset.flow === key;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus();
  });

  data.steps.forEach((step, idx) => {
    const num = idx + 1;
    const titleEl = document.getElementById(`step-${num}-title`);
    const copyEl = document.getElementById(`step-${num}-copy`);
    if (titleEl) titleEl.textContent = step.title;
    if (copyEl) copyEl.textContent = step.copy;
  });

  const hostEl = document.getElementById("flow-host");
  const authEl = document.getElementById("flow-auth");
  const whyEl = document.getElementById("flow-why");
  if (hostEl) hostEl.textContent = data.host;
  if (authEl) authEl.textContent = data.auth;
  if (whyEl) whyEl.textContent = data.why;

  if (flowPanel) {
    flowPanel.classList.remove("is-updating");
    void flowPanel.offsetWidth;
    flowPanel.classList.add("is-updating");
  }
}

pathTabs.forEach((tab, index) => {
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.addEventListener("click", () => selectFlow(tab.dataset.flow));
  tab.addEventListener("keydown", (event) => {
    let next = null;
    if (event.key === "ArrowRight") next = (index + 1) % pathTabs.length;
    if (event.key === "ArrowLeft") next = (index + pathTabs.length - 1) % pathTabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = pathTabs.length - 1;
    if (next !== null) {
      event.preventDefault();
      selectFlow(pathTabs[next].dataset.flow, true);
    }
  });
});

// Adaptive masked scroll edges for horizontal scrollers
function syncScrollFade(el) {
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

const scrollers = Array.from(document.querySelectorAll("[data-scroll-fade], .gd-app-nav"));
scrollers.forEach((el) => {
  el.addEventListener("scroll", () => syncScrollFade(el), { passive: true });
  syncScrollFade(el);
});
window.addEventListener("resize", () => scrollers.forEach(syncScrollFade), { passive: true });

// Preserve scroll position on reload
const scrollKey = "gd_scroll:" + location.pathname;
window.addEventListener("pagehide", () => {
  try { sessionStorage.setItem(scrollKey, String(Math.round(window.scrollY || 0))); } catch {}
});
try {
  const savedY = Number(sessionStorage.getItem(scrollKey));
  if (Number.isFinite(savedY) && savedY > 0) {
    requestAnimationFrame(() => window.scrollTo({ top: savedY, behavior: "auto" }));
  }
} catch {}
