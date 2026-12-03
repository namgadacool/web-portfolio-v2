import { handleSchedule } from '@vercel/schedules';

const resolveSupabaseConfig = (env = process.env) => {
  const url = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(
    env.SUPABASE_SERVICE_ROLE_KEY ||
      env.SUPABASE_ANON_KEY ||
      env.VITE_SUPABASE_ANON_KEY ||
      ''
  ).trim();
  return { url, key };
};

export const createKeepaliveHandler = ({
  fetchFn = globalThis.fetch,
  env = process.env,
} = {}) =>
  handleSchedule(async (metadata) => {
    const { url, key } = resolveSupabaseConfig(env);
    if (!url || !key) {
      throw new Error('Supabase configuration is missing for keepalive ping');
    }

    const headers = {
      apikey: key,
      Prefer: 'count=exact',
    };
    if (!key.startsWith('sb_publishable_')) {
      headers.Authorization = `Bearer ${key}`;
    }

    const response = await fetchFn(
      `${url}/rest/v1/analytics_sessions?select=session_id&limit=1`,
      {
        method: 'HEAD',
        headers,
      }
    );

    if (!response.ok) {
      throw new Error(
        `Supabase keepalive ping (${metadata.name}) failed with HTTP ${response.status}`
      );
    }
  });

export const POST = createKeepaliveHandler();
