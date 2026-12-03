import { createClient } from '@supabase/supabase-js';
import {
  PRIMARY_ADMIN_EMAIL,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  isSupabaseConfigured,
} from './supabaseConfig';

export { PRIMARY_ADMIN_EMAIL, SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured };

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
