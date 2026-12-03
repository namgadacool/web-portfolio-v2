// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { createReactivateHandler } from './supabase-reactivate';

describe('api/supabase-reactivate handler seam', () => {
  it('rejects requests without a Bearer Google OAuth token (401)', async () => {
    const fetchSpy = vi.fn();
    const handler = createReactivateHandler({
      fetchFn: fetchSpy,
      env: {
        PRIMARY_ADMIN_EMAIL: 'owner@example.com',
        SUPABASE_PROJECT_REF: 'projref123',
        SUPABASE_ACCESS_TOKEN: 'sbp_secret',
      },
    });

    const res = await handler(
      new Request('https://example.vercel.app/api/supabase-reactivate', {
        method: 'POST',
      })
    );

    expect(res.status).toBe(401);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('rejects invalid Google OAuth tokens without querying Postgres (401)', async () => {
    const fetchSpy = vi.fn().mockResolvedValueOnce(new Response('{}', { status: 400 }));
    const handler = createReactivateHandler({
      fetchFn: fetchSpy,
      env: {
        PRIMARY_ADMIN_EMAIL: 'owner@example.com',
        SUPABASE_PROJECT_REF: 'projref123',
      },
    });

    const res = await handler(
      new Request('https://example.vercel.app/api/supabase-reactivate', {
        method: 'POST',
        headers: { Authorization: 'Bearer bad_token' },
      })
    );

    expect(res.status).toBe(401);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0][0])).toContain('oauth2.googleapis.com/tokeninfo');
  });

  it('rejects verified Google accounts outside PRIMARY_ADMIN_EMAIL / ADMIN_EMAILS (403)', async () => {
    const fetchSpy = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ email: 'intruder@example.com', email_verified: 'true' }),
        { status: 200 }
      )
    );
    const handler = createReactivateHandler({
      fetchFn: fetchSpy,
      env: {
        PRIMARY_ADMIN_EMAIL: 'owner@example.com',
        ADMIN_EMAILS: 'co-admin@example.com',
        SUPABASE_PROJECT_REF: 'projref123',
        SUPABASE_ACCESS_TOKEN: 'sbp_secret',
      },
    });

    const res = await handler(
      new Request('https://example.vercel.app/api/supabase-reactivate', {
        method: 'POST',
        headers: { Authorization: 'Bearer google_id_token' },
      })
    );

    expect(res.status).toBe(403);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('returns { configured: false, dashboardUrl } gracefully when SUPABASE_ACCESS_TOKEN is unset', async () => {
    const fetchSpy = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ email: 'co-admin@example.com', email_verified: true }),
        { status: 200 }
      )
    );
    const handler = createReactivateHandler({
      fetchFn: fetchSpy,
      env: {
        ADMIN_EMAILS: 'co-admin@example.com',
        VITE_SUPABASE_URL: 'https://projref123.supabase.co',
      },
    });

    const res = await handler(
      new Request('https://example.vercel.app/api/supabase-reactivate', {
        method: 'POST',
        headers: { Authorization: 'Bearer valid_token' },
      })
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      configured: false,
      dashboardUrl: 'https://supabase.com/dashboard/project/projref123',
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('calls Supabase Management API /restore for allowlisted admin when configured (never queries Postgres)', async () => {
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ email: 'OWNER@example.com', email_verified: 'true' }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: 'RESTORING' }), { status: 200 })
      );

    const handler = createReactivateHandler({
      fetchFn: fetchSpy,
      env: {
        PRIMARY_ADMIN_EMAIL: 'owner@example.com',
        SUPABASE_PROJECT_REF: 'projref123',
        SUPABASE_ACCESS_TOKEN: 'sbp_secret_token',
      },
    });

    const res = await handler(
      new Request('https://example.vercel.app/api/supabase-reactivate', {
        method: 'POST',
        headers: { Authorization: 'Bearer valid_token' },
      })
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      ok: true,
      configured: true,
      projectRef: 'projref123',
      dashboardUrl: 'https://supabase.com/dashboard/project/projref123',
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const [restoreUrl, restoreInit] = fetchSpy.mock.calls[1];
    expect(restoreUrl).toBe('https://api.supabase.com/v1/projects/projref123/restore');
    expect(restoreInit.method).toBe('POST');
    expect(restoreInit.headers.Authorization).toBe('Bearer sbp_secret_token');
    expect(fetchSpy.mock.calls.some(([u]) => String(u).includes('/rest/v1/'))).toBe(false);
  });
});
