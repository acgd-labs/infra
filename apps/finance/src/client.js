import { GD_UI_SCRIPT } from "../../shared/ui.js";

export const FINANCE_CLIENT_JS = `${GD_UI_SCRIPT}
(() => {
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-tab]'));
  let activeTabId = tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.dataset.tab || 'overview';

  const activate = (tab, moveFocus = false) => {
    const nextId = tab.dataset.tab || 'overview';
    if (window.gdUI && activeTabId !== nextId) {
      window.gdUI.saveScroll('tab:' + activeTabId);
    }
    activeTabId = nextId;
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
    if (moveFocus) tab.focus();
    if (window.gdUI) {
      window.gdUI.bindScrollFades(document);
      window.gdUI.restoreScroll('tab:' + nextId);
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (event) => {
      let next = null;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        activate(tabs[next], true);
      }
    });
  });

  document.querySelectorAll('details.disclosure').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (details.open && window.gdUI) window.gdUI.bindScrollFades(details);
    });
  });
})();`;
