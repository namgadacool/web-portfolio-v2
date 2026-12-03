const DEFAULT_PRIMARY_ADMIN = 'namlehoang.work@gmail.com';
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
  const primary = String(env.PRIMARY_ADMIN_EMAIL || DEFAULT_PRIMARY_ADMIN)
    .toLowerCase()
    .trim();
  if (primary) allowed.add(primary);

  const extra = String(env.ADMIN_EMAILS || '');
  extra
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

const extractToken = async (request) => {
  const authHeader = request.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (match && match[1].trim()) return match[1].trim();

  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return '';
    const body = await request.json();
    const candidate = body?.idToken || body?.credential || body?.token || '';
    return String(candidate).trim();
  } catch {
    return '';
  }
};

const verifyGoogleIdToken = async (token, { fetchFn, env }) => {
  let tokenRes;
  try {
    tokenRes = await fetchFn(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`,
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
  if (expectedClientId && claims?.aud !== expectedClientId) {
    return { ok: false, status: 401, error: 'Google OAuth client mismatch' };
  }

  return { ok: true, email };
};

export const createReactivateHandler = ({
  fetchFn = globalThis.fetch,
  env = process.env,
} = {}) =>
  async (request) => {
    const token = await extractToken(request);
    if (!token) {
      return jsonResponse({ error: 'Missing Google OAuth Bearer token' }, 401);
    }

    const identity = await verifyGoogleIdToken(token, { fetchFn, env });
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
      return jsonResponse(
        {
          ok: false,
          configured: true,
          projectRef,
          dashboardUrl,
          error: 'Network error contacting Supabase Management API',
        },
        502
      );
    }

    let payload = null;
    try {
      payload = await restoreRes.json();
    } catch {
      payload = null;
    }

    if (!restoreRes.ok) {
      return jsonResponse(
        {
          ok: false,
          configured: true,
          projectRef,
          dashboardUrl,
          error:
            payload?.message ||
            payload?.error ||
            `Supabase Management API returned HTTP ${restoreRes.status}`,
        },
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
