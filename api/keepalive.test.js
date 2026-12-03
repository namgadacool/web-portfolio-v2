// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { createKeepaliveHandler, POST } from './keepalive';

const buildScheduleRequest = (overrides = {}) =>
  new Request('https://example.vercel.app/_vercel/schedules', {
    method: 'POST',
    headers: {
      'ce-specversion': '1.0',
      'ce-type': 'com.vercel.schedule.v1beta',
      'ce-source': 'vercel-schedules',
      'ce-id': 'exec_123',
      'ce-vssscheduledat': '2026-12-03T09:00:00.000Z',
      'ce-vssscheduleid': 'sched_123',
      'ce-vssschedulename': 'supabase-keepalive',
      'ce-vssnamespace': 'default',
      'ce-vssschedulesource': 'static',
      'ce-vssexpression': '0 9 */3 * *',
      ...overrides,
    },
  });

describe('api/keepalive handler seam', () => {
  it('rejects non-schedule requests without Vercel CloudEvents headers (400)', async () => {
    const res = await POST(
      new Request('https://example.vercel.app/api/keepalive', { method: 'POST' })
    );
    expect(res.status).toBe(400);
  });

  it('issues a lightweight analytics_sessions count/HEAD query when invoked by Vercel Schedule', async () => {
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(null, {
        status: 200,
        headers: { 'content-range': '0-0/42' },
      })
    );

    const handler = createKeepaliveHandler({
      fetchFn: fetchSpy,
      env: {
        VITE_SUPABASE_URL: 'https://projref123.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'anon_secret_key',
      },
    });

    const res = await handler(buildScheduleRequest());
    expect(res.status).toBe(200);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://projref123.supabase.co/rest/v1/analytics_sessions?select=session_id&limit=1');
    expect(init.method).toBe('HEAD');
    expect(init.headers.apikey).toBe('anon_secret_key');
    expect(init.headers.Authorization).toBe('Bearer anon_secret_key');
    expect(init.headers.Prefer).toBe('count=exact');
  });

  it('throws when Supabase ping returns a non-ok status so failed runs surface in schedule history', async () => {
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Project paused' }), { status: 503 })
    );

    const handler = createKeepaliveHandler({
      fetchFn: fetchSpy,
      env: {
        VITE_SUPABASE_URL: 'https://projref123.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'anon_secret_key',
      },
    });

    await expect(handler(buildScheduleRequest())).rejects.toThrow(/503/);
  });

  it('declares static Vercel Schedule (0 9 */3 * *) targeting private schedule/v1beta function in vercel.json', () => {
    const config = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'));
    expect(config.crons).toBeUndefined();
    expect(config.functions['api/keepalive.js']?.experimentalTriggers).toEqual([
      { type: 'schedule/v1beta' },
    ]);
    expect(config.schedules['supabase-keepalive']).toEqual({
      schedule: '0 9 */3 * *',
      function: 'api/keepalive',
    });
  });
});
