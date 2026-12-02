import { TraderAccountDO } from "./src/durable_object.js";
import { validateSnapshot } from "./src/schema.js";
import { authenticateIngest, authenticateRead } from "./src/auth.js";
import { renderDashboardHtml } from "./src/dashboard.js";
import { renderHomeHtml } from "./src/home.js";
import { LOGO_BASE64 } from "../shared/logo.js";

export { TraderAccountDO };

const MAX_BODY_SIZE_BYTES = 65536; // 64 KB
const TRADER_OBJECT_NAME = 'trader-accounts';

function isSelectableAccountName(name) {
  return typeof name === 'string' && /^[a-zA-Z0-9_.-]{1,64}$/.test(name) &&
    !name.toLowerCase().startsWith('sim') && name.toLowerCase() !== 'backtest' &&
    !name.toLowerCase().startsWith('playback');
}

async function readLimitedBody(request) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_SIZE_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
      ...extraHeaders
    }
  });
}

function accessDeniedResponse(readAuth) {
  return new Response(
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Access Denied | journal.gencdogus.net</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { background: #0b0f19; color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 1rem; }
    .card { background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 2rem; max-width: 450px; text-align: center; }
    h1 { font-size: 1.4rem; color: #ef4444; margin-bottom: 0.75rem; }
    p { color: #9ca3af; font-size: 0.95rem; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Access Restricted</h1>
    <p>This private dashboard requires authentication through Cloudflare Access with PIN and independent MFA.</p>
    <p style="margin-top:1rem;font-size:0.8rem;color:#6b7280;">${readAuth.error || "Authentication required"}</p>
  </div>
</body>
</html>`,
    {
      status: readAuth.status || 401,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate"
      }
    }
  );
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Health check endpoint (unauthenticated)
    if (url.pathname === "/health") {
      return jsonResponse({
        ok: true,
        service: "journal.gencdogus.net",
        version: "1.0.0",
        timestamp: new Date().toISOString()
      });
    }

    // Logo image endpoint (unauthenticated public asset, cached immutable)
    if (url.pathname === "/logo.jpg") {
      const binaryString = atob(LOGO_BASE64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return new Response(bytes.buffer, {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=31536000, immutable"
        }
      });
    }

    const isIngestHost = url.hostname === "journal-ingest.gencdogus.net";
    const isDashboardHost = url.hostname === "journal.gencdogus.net";

    if (!isIngestHost && !isDashboardHost) {
      return jsonResponse({ error: "Unknown host" }, 404);
    }

    // 1. INGESTION ROUTE (Machine Authenticated)
    if (isIngestHost) {
      if (url.pathname === "/api/connect") {
        if (request.method !== "GET") {
          return jsonResponse({ error: "WebSocket connection requires GET" }, 405, { "Allow": "GET" });
        }
        if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
          return jsonResponse({ error: "WebSocket upgrade required" }, 426);
        }
        const auth = authenticateIngest(request, env);
        if (!auth.authenticated) {
          return jsonResponse({ error: auth.error || "Unauthorized machine credentials" }, 401);
        }
        if (!env.TRADER_DO) {
          return jsonResponse({ error: "Server configuration error: TRADER_DO binding missing" }, 500);
        }
        return env.TRADER_DO.getByName(TRADER_OBJECT_NAME).fetch(request);
      }

      if (url.pathname === "/api/complete-request") {
        if (request.method !== "POST") {
          return jsonResponse({ error: "Method not allowed" }, 405, { "Allow": "POST" });
        }
        const auth = authenticateIngest(request, env);
        if (!auth.authenticated) {
          return jsonResponse({ error: auth.error || "Unauthorized machine credentials" }, 401);
        }
        let body;
        try {
          const raw = await readLimitedBody(request);
          if (!raw || raw.length > 2048) return jsonResponse({ error: "Invalid request body" }, 400);
          body = JSON.parse(raw);
        } catch (_) {
          return jsonResponse({ error: "Invalid JSON format" }, 400);
        }
        if (typeof body.requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(body.requestId)) {
          return jsonResponse({ error: "Invalid requestId" }, 400);
        }
        if (!env.TRADER_DO) {
          return jsonResponse({ error: "Server configuration error: TRADER_DO binding missing" }, 500);
        }
        const result = await env.TRADER_DO.getByName(TRADER_OBJECT_NAME).completeSnapshotRequest(body.requestId);
        return jsonResponse(result);
      }

      if (url.pathname !== "/api/ingest") {
        return jsonResponse({ error: "Not found" }, 404);
      }
      if (request.method !== "POST") {
        return jsonResponse({ error: "Method not allowed. Ingestion requires POST." }, 405, { "Allow": "POST" });
      }

      // Machine Authentication check
      const auth = authenticateIngest(request, env);
      if (!auth.authenticated) {
        return jsonResponse({ error: auth.error || "Unauthorized machine credentials" }, 401);
      }

      // Enforce body size limit
      const contentLengthHeader = request.headers.get("content-length");
      if (contentLengthHeader && parseInt(contentLengthHeader, 10) > MAX_BODY_SIZE_BYTES) {
        return jsonResponse({ error: "Payload too large (maximum 64KB)" }, 413);
      }

      let rawBody = "";
      try {
        rawBody = await readLimitedBody(request);
        if (rawBody === null) {
          return jsonResponse({ error: "Payload too large (maximum 64KB)" }, 413);
        }
      } catch (err) {
        return jsonResponse({ error: "Failed to read request body stream" }, 400);
      }

      let parsedJson;
      try {
        if (rawBody.charCodeAt(0) === 0xFEFF) {
          rawBody = rawBody.slice(1);
        }
        parsedJson = JSON.parse(rawBody);
      } catch (err) {
        return jsonResponse({ error: "Invalid JSON format" }, 400);
      }

      // Validate schema & numeric sanity
      const validation = validateSnapshot(parsedJson);
      if (!validation.valid) {
        return jsonResponse({ error: validation.error }, 400);
      }

      const snapshot = validation.data;

      if (!snapshot.refreshRequestId) {
        return jsonResponse({ error: "Unrequested snapshots are not accepted" }, 403);
      }

      if (!isSelectableAccountName(snapshot.accountName)) {
        return jsonResponse({ error: "Account is excluded from monitoring" }, 403);
      }

      // Route to Durable Object for this account
      if (!env.TRADER_DO) {
        return jsonResponse({ error: "Server configuration error: TRADER_DO binding missing" }, 500);
      }

      const stub = env.TRADER_DO.getByName(TRADER_OBJECT_NAME);
      const saveResult = await stub.saveSnapshot(snapshot);

      if (!saveResult.success) {
        if (saveResult.reason === "out_of_order") {
          return jsonResponse({
            error: "Out-of-order snapshot rejected",
            currentSequence: saveResult.currentSequence,
            receivedSequence: saveResult.receivedSequence
          }, 409);
        }
        if (saveResult.reason === "refresh_not_requested") {
          return jsonResponse({ error: "Refresh request is missing, expired, or does not match this account" }, 403);
        }
        return jsonResponse({ error: "Failed to persist snapshot" }, 500);
      }

      // Never log financial payload or secrets
      console.log(`[INGEST] Successfully persisted snapshot seq=${saveResult.sequence}`);

      return jsonResponse({
        success: true,
        sequence: saveResult.sequence,
        receivedTimestamp: saveResult.receivedTimestamp
      }, 200);
    }

    // 2. READ-ONLY ACCOUNT LIST (/api/accounts)
    if (url.pathname === "/api/accounts") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed" }, 405, { "Allow": "GET" });
      }
      const readAuth = await authenticateRead(request, env, ctx);
      if (!readAuth.authenticated) {
        return jsonResponse({ error: readAuth.error || "Cloudflare Access authentication required" }, readAuth.status || 401);
      }
      if (!env.TRADER_DO) {
        return jsonResponse({ error: "Server configuration error: TRADER_DO binding missing" }, 500);
      }
      const accounts = await env.TRADER_DO.getByName(TRADER_OBJECT_NAME).listAccounts();
      return jsonResponse({ accounts: accounts.filter(account => isSelectableAccountName(account.accountName)) });
    }

    // 3. READ-ONLY STATUS API (/api/status)
    if (url.pathname === "/api/refresh") {
      if (request.method !== "POST") {
        return jsonResponse({ error: "Refresh requires POST" }, 405, { "Allow": "POST" });
      }
      const readAuth = await authenticateRead(request, env, ctx);
      if (!readAuth.authenticated) {
        return jsonResponse({ error: readAuth.error || "Cloudflare Access authentication required" }, readAuth.status || 401);
      }
      let body;
      try {
        const raw = await readLimitedBody(request);
        if (!raw || raw.length > 2048) return jsonResponse({ error: "Invalid request body" }, 400);
        body = JSON.parse(raw);
      } catch (_) {
        return jsonResponse({ error: "Invalid JSON format" }, 400);
      }
      const accountName = body.accountName;
      if (accountName !== '*' && !isSelectableAccountName(accountName)) {
        return jsonResponse({ error: "Select an available account" }, 400);
      }
      if (!env.TRADER_DO) {
        return jsonResponse({ error: "Server configuration error: TRADER_DO binding missing" }, 500);
      }

      const stub = env.TRADER_DO.getByName(TRADER_OBJECT_NAME);
      let startingSequence = 0;
      if (accountName === '*') {
        const accounts = await stub.listAccounts();
        startingSequence = accounts.reduce((max, account) => Math.max(max, Number(account.sequence) || 0), 0);
      } else {
        const status = await stub.getStatus(accountName);
        startingSequence = Number(status.sequence) || 0;
      }
      const requestId = crypto.randomUUID();
      const result = await stub.requestSnapshot(requestId, accountName);
      if (!result.connected) {
        return jsonResponse({ error: "NinjaTrader desktop connector is offline. Open NinjaTrader and try again." }, 503);
      }
      return jsonResponse({ requestId, accountName, startingSequence }, 202);
    }

    if (url.pathname === "/api/status") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed. Status requires GET." }, 405, { "Allow": "GET" });
      }

      // Verify Cloudflare Access authentication
      const readAuth = await authenticateRead(request, env, ctx);
      if (!readAuth.authenticated) {
        return jsonResponse({
          error: readAuth.error || "Cloudflare Access authentication required"
        }, readAuth.status || 401);
      }

      const targetAccount = url.searchParams.get('account');
      if (!isSelectableAccountName(targetAccount)) {
        return jsonResponse({ error: "Select an available account" }, 400);
      }

      if (!env.TRADER_DO) {
        return jsonResponse({ error: "Server configuration error: TRADER_DO binding missing" }, 500);
      }

      const stub = env.TRADER_DO.getByName(TRADER_OBJECT_NAME);
      const statusData = await stub.getStatus(targetAccount);

      if (statusData.status === "No data") {
        return jsonResponse({ error: "Account has not reported data" }, 404);
      }

      return jsonResponse(statusData, 200);
    }

    // 4. READ-ONLY TRADING JOURNAL DASHBOARD (/journal)
    if (url.pathname === "/journal") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed. Journal requires GET." }, 405, { "Allow": "GET" });
      }

      // Verify Cloudflare Access authentication
      const readAuth = await authenticateRead(request, env, ctx);
      if (!readAuth.authenticated) {
        return accessDeniedResponse(readAuth);
      }

      const html = renderDashboardHtml();

      return new Response(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        }
      });
    }

    // 5. TRADER HOME PORTAL (/ and /index.html)
    if (url.pathname === "/" || url.pathname === "/index.html") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed. Home requires GET." }, 405, { "Allow": "GET" });
      }

      // Verify Cloudflare Access authentication
      const readAuth = await authenticateRead(request, env, ctx);
      if (!readAuth.authenticated) {
        return accessDeniedResponse(readAuth);
      }

      const colo = request.cf?.colo || "IAD";
      const html = renderHomeHtml({ colo });

      return new Response(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        }
      });
    }

    return jsonResponse({ error: "Not Found" }, 404);
  }
};
