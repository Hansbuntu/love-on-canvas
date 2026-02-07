import { requireEnv } from './env';

const encoder = new TextEncoder();

export async function sha256Hex(value: string) {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  const bytes = new Uint8Array(hash);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function getAdminToken() {
  const password = requireEnv('ADMIN_PASSWORD');
  return sha256Hex(password);
}
