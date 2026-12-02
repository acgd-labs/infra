/**
 * Authentication and Authorization module for Trader app
 * Handles machine ingestion auth (Access service token or constant-time secret)
 * and read/dashboard auth (Cloudflare's verified Access context).
 */

/**
 * Constant-time string comparison to prevent timing attacks
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function timingSafeEqualStrings(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;

  // Constant-time string comparison
  let diff = a.length ^ b.length;
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i++) {
    const charA = i < a.length ? a.charCodeAt(i) : 0;
    const charB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= (charA ^ charB);
  }
  return diff === 0;
}

/**
 * Authenticates machine ingestion requests.
 * Accepts either:
 *  1. Cloudflare Access service token headers (CF-Access-Client-Id and CF-Access-Client-Secret)
 *  2. Secret header (X-Trader-Ingest-Secret) or Bearer token (Authorization: Bearer <secret>)
 *
 * @param {Request} request
 * @param {Record<string, any>} env
 * @returns {{ authenticated: boolean, method?: string, error?: string }}
 */
export function authenticateIngest(request, env) {
  // Check Access Service Token
  const reqClientId = request.headers.get('cf-access-client-id') || request.headers.get('CF-Access-Client-Id');
  const reqClientSecret = request.headers.get('cf-access-client-secret') || request.headers.get('CF-Access-Client-Secret');

  if (env.ACCESS_SERVICE_TOKEN_ID && env.ACCESS_SERVICE_TOKEN_SECRET) {
    if (reqClientId && reqClientSecret) {
      const idMatch = timingSafeEqualStrings(reqClientId.trim(), env.ACCESS_SERVICE_TOKEN_ID.trim());
      const secretMatch = timingSafeEqualStrings(reqClientSecret.trim(), env.ACCESS_SERVICE_TOKEN_SECRET.trim());
      if (idMatch && secretMatch) {
        return { authenticated: true, method: 'access_service_token' };
      }
    }
  }

  // Fallback: bounded server-side ingest secret
  const ingestSecret = env.INGEST_SECRET;
  if (ingestSecret && ingestSecret.length >= 16) {
    const customHeader = request.headers.get('x-journal-ingest-secret') || request.headers.get('X-Journal-Ingest-Secret') ||
      request.headers.get('x-trader-ingest-secret') || request.headers.get('X-Trader-Ingest-Secret');
    if (customHeader && timingSafeEqualStrings(customHeader.trim(), ingestSecret.trim())) {
      return { authenticated: true, method: 'ingest_secret_header' };
    }

    const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
    if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
      const bearerToken = authHeader.slice(7).trim();
      if (timingSafeEqualStrings(bearerToken, ingestSecret.trim())) {
        return { authenticated: true, method: 'bearer_secret' };
      }
    }
  }

  // If no credentials matched or credentials missing
  return {
    authenticated: false,
    error: 'Unauthorized: Missing or invalid machine ingestion credentials'
  };
}

/**
 * Authenticates read requests (dashboard HTML and /api/status).
 * ctx.access exists only after Cloudflare Access has authenticated the Worker
 * invocation. A request header alone is never proof of identity.
 *
 * @param {Request} request
 * @param {Record<string, any>} env
 * @returns {Promise<{ authenticated: boolean, identity?: any, status?: number, error?: string }>}
 */
export async function authenticateRead(request, env, ctx) {
  // Allow internal service calls from central AI worker
  const internalSecret = request.headers.get('x-internal-service');
  if (internalSecret && env.INGEST_SECRET && timingSafeEqualStrings(internalSecret, env.INGEST_SECRET)) {
    return { authenticated: true, identity: { email: env.ALLOWED_EMAIL } };
  }

  if (!env.ALLOWED_EMAIL || !ctx?.access) {
    return { authenticated: false, status: 403, error: 'Cloudflare Access required' };
  }
  try {
    const identity = await ctx.access.getIdentity();
    const email = identity?.email;
    if (typeof email === 'string' && email.toLowerCase() === env.ALLOWED_EMAIL.toLowerCase()) {
      return { authenticated: true, identity: { email } };
    }
  } catch (_) {
    // Fail closed if Access identity is unavailable.
  }
  return { authenticated: false, status: 403, error: 'Identity not permitted' };
}
