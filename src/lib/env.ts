export const env = {
  SUPABASE_URL: import.meta.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: import.meta.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: import.meta.env.SUPABASE_SERVICE_ROLE_KEY,
  PAYSTACK_SECRET_KEY: import.meta.env.PAYSTACK_SECRET_KEY,
  SITE_URL: import.meta.env.SITE_URL,
  ADMIN_PASSWORD: import.meta.env.ADMIN_PASSWORD,
  ADMIN_EMAILS: import.meta.env.ADMIN_EMAILS,
};

export function requireEnv(key: keyof typeof env) {
  const value = env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}
