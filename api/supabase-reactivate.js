import { createHmac, timingSafeEqual } from 'node:crypto';

const SUPABASE_DASHBOARD_BASE = 'https://supabase.com/dashboard';

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    },
  });

const resolveAllowedEmails = (env = process.env) => {
  const allowed = new Set();
  const primary = String(env.PRIMARY_ADMIN_EMAIL || '')
    .toLowerCase()
    .trim();
  if (primary) allowed.add(primary);

  String(env.ADMIN_EMAILS || '')
    .split(',')
    .map((entry) => entry.toLowerCase().trim())
    .filter(Boolean)
    .forEach((email) => allowed.add(email));

  return allowed;
};

const resolveProjectRef = (env = process.env) => {
  const explicit = String(env.SUPABASE_PROJECT_REF || '').trim();
  if (explicit && /^[a-z0-9-]+$/i.test(explicit)) return explicit;

  const rawUrl = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim();
  if (!rawUrl) return '';
  try {
    const hostname = new URL(rawUrl).hostname;
    const match = hostname.match(/^([a-z0-9-]+)\.supabase\.co$/i);
    return match ? match[1] : '';
  } catch {
    return '';
  }
};

const extractBearerToken = (request) => {
  const authHeader = request.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match && match[1].trim() ? match[1].trim() : '';
};

const decodeJwtJson = (segment = '') => {
  try {
    return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
};

const verifySupabaseJwt = async (token, { fetchFn, env }) => {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;

  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeJwtJson(headerSeg);
  const claims = decodeJwtJson(payloadSeg);
  if (!claims || typeof claims.iss !== 'string' || !claims.iss.endsWith('/auth/v1')) {
    return null;
  }

  const jwtSecret = String(env.SUPABASE_JWT_SECRET || '').trim();
  if (jwtSecret) {
    if (header?.alg !== 'HS256') {
      return { ok: false, status: 401, error: 'Unsupported Supabase JWT algorithm' };
    }
    const expectedSig = createHmac('sha256', jwtSecret)
      .update(`${headerSeg}.${payloadSeg}`)
      .digest();
    const actualSig = Buffer.from(sigSeg, 'base64url');
    if (expectedSig.length !== actualSig.length || !timingSafeEqual(expectedSig, actualSig)) {
      return { ok: false, status: 401, error: 'Invalid Supabase session token signature' };
    }
    if (claims.exp && claims.exp * 1000 <= Date.now()) {
      return { ok: false, status: 401, error: 'Expired Supabase session token' };
    }
    const email = String(claims.email || '').toLowerCase().trim();
    const provider = String(claims.app_metadata?.provider || 'google').toLowerCase();
    if (!email || provider !== 'google') {
      return { ok: false, status: 401, error: 'Supabase session must use verified Google login' };
    }
    return { ok: true, email };
  }

  const supabaseUrl = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const anonKey = String(env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !anonKey) {
    return {
      ok: false,
      status: 401,
      error: 'Cannot verify Supabase session token without SUPABASE_JWT_SECRET or GoTrue config',
    };
  }

  try {
    const authRes = await fetchFn(`${supabaseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    });
    if (!authRes.ok) {
      return { ok: false, status: 401, error: 'Invalid or expired Supabase session token' };
    }
    const userObj = await authRes.json().catch(() => null);
    const email = String(userObj?.email || '').toLowerCase().trim();
    if (!email) {
      return { ok: false, status: 401, error: 'Supabase session has no verified email' };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, status: 502, error: 'Failed to verify Supabase session token' };
  }
};

const verifyCallerIdentity = async (token, { fetchFn, env }) => {
  const supabaseIdentity = await verifySupabaseJwt(token, { fetchFn, env });
  if (supabaseIdentity) return supabaseIdentity;

  const isGoogleAccessToken = String(token || '').startsWith('ya29.');
  const tokenParam = isGoogleAccessToken ? 'access_token' : 'id_token';

  let tokenRes;
  try {
    tokenRes = await fetchFn(
      `https://oauth2.googleapis.com/tokeninfo?${tokenParam}=${encodeURIComponent(token)}`,
      { method: 'GET' }
    );
  } catch {
    return { ok: false, status: 502, error: 'Failed to reach Google token verification' };
  }

  if (!tokenRes.ok) {
    return { ok: false, status: 401, error: 'Invalid or expired Google OAuth token' };
  }

  let claims;
  try {
    claims = await tokenRes.json();
  } catch {
    return { ok: false, status: 401, error: 'Malformed Google token verification response' };
  }

  const email = String(claims?.email || '').toLowerCase().trim();
  const isVerified = claims?.email_verified === true || claims?.email_verified === 'true';
  if (!email || !isVerified) {
    return { ok: false, status: 401, error: 'Google account email is not verified' };
  }

  const expectedClientId = String(env.GOOGLE_OAUTH_CLIENT_ID || '').trim();
  if (!isGoogleAccessToken && expectedClientId && claims?.aud !== expectedClientId) {
    return { ok: false, status: 401, error: 'Google OAuth client mismatch' };
  }

  return { ok: true, email };
};

export const createReactivateHandler = ({
  fetchFn = globalThis.fetch,
  env = process.env,
} = {}) =>
  async (request) => {
    const token = extractBearerToken(request);
    if (!token) {
      return jsonResponse({ error: 'Missing Google OAuth Bearer token' }, 401);
    }

    const identity = await verifyCallerIdentity(token, { fetchFn, env });
    if (!identity.ok) {
      return jsonResponse({ error: identity.error }, identity.status);
    }

    const allowedEmails = resolveAllowedEmails(env);
    if (!allowedEmails.has(identity.email)) {
      return jsonResponse(
        { error: `Account "${identity.email}" is not on the admin allowlist` },
        403
      );
    }

    const projectRef = resolveProjectRef(env);
    const dashboardUrl = projectRef
      ? `${SUPABASE_DASHBOARD_BASE}/project/${projectRef}`
      : SUPABASE_DASHBOARD_BASE;
    const accessToken = String(env.SUPABASE_ACCESS_TOKEN || '').trim();

    if (!accessToken || !projectRef) {
      return jsonResponse(
        {
          ok: false,
          configured: false,
          projectRef: projectRef || null,
          dashboardUrl,
          message:
            'Automatic restore requires SUPABASE_ACCESS_TOKEN. Use the Supabase Dashboard link to wake the database manually.',
        },
        200
      );
    }

    const restoreFailure = (error, status) =>
      jsonResponse(
        {
          ok: false,
          configured: true,
          projectRef,
          dashboardUrl,
          error,
        },
        status
      );

    let restoreRes;
    try {
      restoreRes = await fetchFn(
        `https://api.supabase.com/v1/projects/${encodeURIComponent(projectRef)}/restore`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
    } catch {
      return restoreFailure('Network error contacting Supabase Management API', 502);
    }

    let payload = null;
    try {
      payload = await restoreRes.json();
    } catch {
      payload = null;
    }

    if (!restoreRes.ok) {
      return restoreFailure(
        payload?.message ||
          payload?.error ||
          `Supabase Management API returned HTTP ${restoreRes.status}`,
        restoreRes.status >= 400 && restoreRes.status < 500 ? restoreRes.status : 502
      );
    }

    return jsonResponse(
      {
        ok: true,
        configured: true,
        status: 'restoring',
        projectRef,
        dashboardUrl,
        details: payload,
      },
      200
    );
  };

export const POST = createReactivateHandler();
