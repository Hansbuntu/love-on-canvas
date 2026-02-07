import { createClient } from '@supabase/supabase-js';
import { env, requireEnv } from './env';

export function getServerSupabase() {
  return createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });
}

export function getPublicSupabase() {
  return createClient(requireEnv('SUPABASE_URL'), env.SUPABASE_ANON_KEY ?? '', {
    auth: { persistSession: false },
  });
}
