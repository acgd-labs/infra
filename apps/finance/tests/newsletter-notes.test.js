import test from "node:test";
import assert from "node:assert/strict";
import { cleanFinanceNote, renderNewsletter } from "../src/newsletter.js";

test("removes stale watchlist explanation without removing other finance notes", () => {
  const note = "The watchlist is down 4.7%. This is the market move on a tracked plan, not money lost. The plan was tracked as a watchlist from Oct 12 before any shares were owned, so this is the market's move, not money lost. The plan itself is down 4.7% since Oct 12. Cash reconciles.";
  assert.equal(cleanFinanceNote(note), "Cash reconciles.");
});

test("removes the unverified joint-registration claim from report notes", () => {
  const note = "— the joint registration with Becky is live. (Becky's own login access and the options approval are still to be verified.)";
  assert.equal(cleanFinanceNote(note), "");
});

test("keeps the finance summary grammatical after removing the stale watchlist clause", () => {
  const note = "The long-term stock portfolio is brand new — positions were bought Nov 5 — and The watchlist is down 4.7%. Verdict: a negative month for the market, a strong month for saving.";
  assert.equal(cleanFinanceNote(note), "The long-term stock portfolio is brand new — positions were bought Nov 5. Verdict: a negative month for the market, a strong month for saving.");
});

test("portfolio output omits the obsolete watchlist explanation", () => {
  const report = renderNewsletter({
    month: "2026-10",
    newsletter: "Monthly Finance",
    monthLabel: "October 2026",
    summary: "The plan itself is down 4.7% since Oct 12.",
    portfolio: {
      accountNote: "The joint registration with Becky is live. Becky's own login access and the options approval are still to be verified.",
      planSinceOct12: { pct: -4.7, note: "The plan was tracked as a watchlist from Oct 12 before any shares were owned." },
      historyNote: "The watchlist is down 4.7%. This is the market move on a tracked plan, not money lost."
    }
  });

  assert.doesNotMatch(report, /joint registration with Becky|Becky's own login access|options approval/i);
  assert.doesNotMatch(report, /watchlist is down|market move on a tracked plan|tracked from Oct 12/i);
  assert.match(report, /Plan watchlist/);
  assert.match(report, /\.gd-app-nav\{display:flex/);
  assert.match(report, /--gd-ease-out: cubic-bezier\(0\.22, 1, 0\.36, 1\)/);
  assert.match(report, /text-wrap: balance/);
  assert.match(report, /font-variant-numeric: tabular-nums/);
  assert.match(report, /\.gd-pulse-success/);
  assert.doesNotMatch(report, /plan itself is down 4\.7%/i);
});
