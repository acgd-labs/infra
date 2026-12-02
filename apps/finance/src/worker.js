import { renderNewsletter } from "./newsletter.js";
import { FINANCE_CLIENT_JS } from "./client.js";
import { GD_UI_CSS } from "../../shared/ui.js";

const FINANCE_HOST = "finance.gencdogus.net";
const INGEST_HOST = "finance-ingest.gencdogus.net";
const MAX_BODY_BYTES = 512 * 1024;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};

function response(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { ...HEADERS, ...headers } });
}

function json(data, status = 200) {
  return response(JSON.stringify(data), status, { "Content-Type": "application/json; charset=utf-8" });
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

async function readBody(request) {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function validateValue(value, state, depth = 0) {
  state.nodes++;
  if (state.nodes > 30000 || depth > 16) throw new Error("JSON structure is too complex");
  if (typeof value === "string") {
    if (value.length > 12000) throw new Error("Text field is too long");
    return;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value) || Math.abs(value) > 1e12) throw new Error("Number is outside the accepted range");
    return;
  }
  if (value === null || typeof value === "boolean") return;
  if (Array.isArray(value)) {
    if (value.length > 10000) throw new Error("Array is too large");
    for (const child of value) validateValue(child, state, depth + 1);
    return;
  }
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) throw new Error("Only JSON data is accepted");
  for (const [key, child] of Object.entries(value)) {
    if (!/^[A-Za-z0-9 _.-]{1,100}$/.test(key) || /^(?:account|card)(?:number|no|last4)$|^(?:account|card)[ _-](?:number|no|last4)$|^(?:plaid|plaidid|plaidtoken|password|secret|credential|accesstoken)$/i.test(key)) {
      throw new Error("A field name is not allowed");
    }
    validateValue(child, state, depth + 1);
  }
}

function validateNewsletter(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Expected a newsletter JSON object");
  if (typeof data.month !== "string" || !MONTH_RE.test(data.month)) throw new Error("month must use YYYY-MM format");
  if (typeof data.newsletter !== "string" || !data.newsletter.trim() || data.newsletter.length > 120) throw new Error("newsletter name is required");
  if (typeof data.monthLabel !== "string" || !data.monthLabel.trim() || data.monthLabel.length > 80) throw new Error("monthLabel is required");
  validateValue(data, { nodes: 0 });
}

async function readIdentity(ctx, domain) {
  if (!ctx?.access || typeof ctx.access.getIdentity !== "function") return null;
  try {
    const identity = await ctx.access.getIdentity();
    const email = identity?.email;
    if (typeof email !== "string" || email.length > 254) return null;
    const normalized = email.trim().toLowerCase();
    return normalized.endsWith(`@${domain.toLowerCase()}`) ? normalized : null;
  } catch {
    return null;
  }
}

async function archiveLinks(kv, currentMonth) {
  if (typeof kv.list !== "function") return [];
  const listing = await kv.list({ prefix: "gff-", limit: 1000 });
  return listing.keys
    .map(({ name }) => name.slice(4))
    .filter((month) => MONTH_RE.test(month) && month !== currentMonth)
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 120)
    .map((month) => ({ month, label: new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) }));
}

async function storedReport(kv, month) {
  const key = month ? `gff-${month}` : "latest";
  const raw = await kv.get(key);
  if (!raw) return null;
  const data = JSON.parse(raw);
  validateNewsletter(data);
  return data;
}

async function publish(request, env) {
  if (request.method !== "POST" || new URL(request.url).pathname !== "/api/publish") {
    return json({ error: "Not found" }, 404);
  }
  if (!env.FINANCE_INGEST_TOKEN || env.FINANCE_INGEST_TOKEN.length < 32) return json({ error: "Publisher is not configured" }, 503);
  const authorization = request.headers.get("authorization") || "";
  if (!safeEqual(authorization, `Bearer ${env.FINANCE_INGEST_TOKEN}`)) return json({ error: "Unauthorized" }, 401);
  if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) return json({ error: "Content-Type must be application/json" }, 415);
  let raw;
  try {
    raw = await readBody(request);
    if (raw === null) return json({ error: "Payload exceeds 512 KiB" }, 413);
  } catch {
    return json({ error: "Invalid UTF-8 request body" }, 400);
  }
  let data;
  try {
    data = JSON.parse(raw);
    validateNewsletter(data);
  } catch (error) {
    return json({ error: error instanceof SyntaxError ? "Invalid JSON" : error.message }, 400);
  }
  const serialized = JSON.stringify(data);
  await env.FINANCE_DATA.put(`gff-${data.month}`, serialized);
  await env.FINANCE_DATA.put("latest", serialized);
  return json({ ok: true, month: data.month, storedAt: new Date().toISOString() });
}

function emptyReport() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GD Labs Finance</title><style>body{margin:0;background:#000000;color:#f5f5f7;font:16px -apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;display:grid;min-height:100vh;place-items:center}.card{max-width:560px;margin:24px;padding:30px;border:1px solid rgb(255 255 255 / 0.10);background:rgba(255,255,255,.035);border-radius:20px;box-shadow:var(--gd-shadow-md)}p{color:#86868b;line-height:1.6;max-width:65ch}code{font-size:.88em;color:#34c759;background:rgb(52 199 89 / 0.10);padding:2px 6px;border-radius:6px}
.gd-app-nav{display:flex;align-items:center;gap:3px;width:max-content;max-width:100%;overflow-x:auto;scrollbar-width:none;padding:4px;border:1px solid rgba(255,255,255,.08);border-radius:999px;background:rgba(255,255,255,.035)}
.gd-app-nav::-webkit-scrollbar{display:none}.gd-app-nav a{flex:0 0 auto;padding:7px 13px;border-radius:999px;color:#86868b;text-decoration:none;font-size:13px;white-space:nowrap;transition:background .18s,color .18s}
.gd-app-nav a:hover{color:#f5f5f7;background:rgba(255,255,255,.065)}.gd-app-nav a[aria-current="page"]{color:#111;background:#f5f5f7;font-weight:650}
@media(max-width:600px){.gd-app-nav{width:100%;justify-content:flex-start;border-radius:18px}.gd-app-nav a{padding:8px 11px;font-size:12px}}
${GD_UI_CSS}
</style></head><body><main class="card"><nav class="gd-app-nav" aria-label="GD Labs apps"><a href="https://gencdogus.net/">Home</a><a href="https://journal.gencdogus.net">Journal</a><a href="https://health.gencdogus.net">Health</a><a href="https://finance.gencdogus.net" aria-current="page">Finance</a><a href="https://architecture.gencdogus.net">Architecture</a></nav><div class="gd-empty-guide" style="margin-top:20px"><h1 style="margin:0;font-size:1.35rem">No monthly report published yet</h1><p style="margin:0">Monthly summaries appear here after a JSON newsletter is posted to <code>POST /api/publish</code> on the finance-ingest endpoint. This private dashboard never connects directly to bank accounts.</p></div></main></body></html>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const workersDevIngestHost = (env.WORKERS_DEV_INGEST_HOST || "").toLowerCase();
    if (url.hostname === INGEST_HOST || (workersDevIngestHost && url.hostname === workersDevIngestHost)) {
      return publish(request, env);
    }
    if (url.hostname !== FINANCE_HOST) return json({ error: "Not found" }, 404);

    const email = await readIdentity(ctx, env.ALLOWED_EMAIL_DOMAIN || "gencdogus.net");
    if (!email) return response("Access required", 403, { "Content-Type": "text/plain; charset=utf-8" });
    if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "Method not allowed" }, 405);

    if (url.pathname === "/app.js") {
      return response(FINANCE_CLIENT_JS, 200, { "Content-Type": "text/javascript; charset=utf-8" });
    }

    if (url.pathname === "/api/data") {
      try {
        const data = await storedReport(env.FINANCE_DATA, null);
        return data ? json(data) : json({ error: "No report published yet" }, 404);
      } catch {
        return json({ error: "Stored report is invalid" }, 500);
      }
    }

    const match = url.pathname.match(/^\/m\/(\d{4}-\d{2})\/?$/);
    if (url.pathname !== "/" && !match) return response("Not found", 404, { "Content-Type": "text/plain; charset=utf-8" });
    if (match && !MONTH_RE.test(match[1])) return response("Not found", 404, { "Content-Type": "text/plain; charset=utf-8" });
    try {
      const data = await storedReport(env.FINANCE_DATA, match?.[1] || null);
      if (!data) return response(emptyReport(), 200, { "Content-Type": "text/html; charset=utf-8" });
      const links = await archiveLinks(env.FINANCE_DATA, data.month);
      return response(renderNewsletter(data, links), 200, { "Content-Type": "text/html; charset=utf-8" });
    } catch {
      return response("Report is temporarily unavailable", 500, { "Content-Type": "text/plain; charset=utf-8" });
    }
  }
};
