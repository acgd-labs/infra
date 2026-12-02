const flowContent = {
  static: {
    title: "Static by default.",
    copy: "A matching file can be served by Workers Static Assets without running Worker code. That means a content page needs no app server or database.",
    detail: "Add dynamic compute only when a route needs it, such as an API or request-specific response.",
    nodeTitle: "Static assets",
    nodeCopy: "HTML, styles, scripts, and imagery served from the deployed asset version",
    nodeTag: "NO SERVER LOGIC",
    connector: "asset path"
  },
  dynamic: {
    title: "Compute on the routes that need it.",
    copy: "A configured dynamic route invokes Worker code. The handler can validate input, apply application rules, and use only the bindings needed for that feature.",
    detail: "A database, object store, or queue is an explicit binding with its own access and data lifecycle.",
    nodeTitle: "Worker API",
    nodeCopy: "Request handler runs for an API or server-side route; optional bindings provide data",
    nodeTag: "SERVER LOGIC",
    connector: "dynamic route"
  }
};

document.querySelectorAll(".flow-tab").forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.flow;
    const content = flowContent[mode];
    if (!content) return;
    document.querySelectorAll(".flow-tab").forEach((tab) => {
      const selected = tab === button;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-pressed", String(selected));
    });
    document.getElementById("flow-title").textContent = content.title;
    document.getElementById("flow-copy").textContent = content.copy;
    document.getElementById("flow-detail").textContent = content.detail;
    document.getElementById("runtime-title").textContent = content.nodeTitle;
    document.getElementById("runtime-copy").textContent = content.nodeCopy;
    document.getElementById("runtime-tag").textContent = content.nodeTag;
    document.querySelector(".connector-label").textContent = content.connector;
    document.querySelector(".node-runtime").setAttribute("aria-label", `${content.nodeTitle}: ${content.nodeCopy}`);

    const explainer = document.querySelector(".flow-explainer");
    if (explainer) {
      explainer.classList.remove("is-updating");
      void explainer.offsetWidth;
      explainer.classList.add("is-updating");
    }
  });
});

// Masked scroll edges for wide architecture vector canvas (ADR-004)
const mapFrame = document.querySelector(".map-frame");
if (mapFrame) {
  const syncMapFade = () => {
    const max = mapFrame.scrollWidth - mapFrame.clientWidth;
    if (max <= 4) {
      mapFrame.removeAttribute("data-fade");
      return;
    }
    const left = mapFrame.scrollLeft > 4;
    const right = mapFrame.scrollLeft < max - 4;
    const mode = left && right ? "both" : right ? "right" : left ? "left" : "";
    if (mode) mapFrame.setAttribute("data-fade", mode);
    else mapFrame.removeAttribute("data-fade");
  };
  mapFrame.addEventListener("scroll", syncMapFade, { passive: true });
  window.addEventListener("resize", syncMapFade, { passive: true });
  syncMapFade();
}
