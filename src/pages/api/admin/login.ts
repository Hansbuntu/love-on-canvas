import type { APIRoute } from 'astro';
import { getAdminToken } from '../../../lib/auth';
import { requireEnv } from '../../../lib/env';

export const POST: APIRoute = async ({ request }) => {
  const contentType = request.headers.get('content-type') || '';
  let password = '';

  if (contentType.includes('application/json')) {
    const body = await request.json();
    password = String(body.password || '');
  } else {
    const formData = await request.formData();
    password = String(formData.get('password') || '');
  }

  const expected = requireEnv('ADMIN_PASSWORD');
  if (!password || password !== expected) {
    return new Response('Invalid password', { status: 401 });
  }

  const token = await getAdminToken();
  const url = new URL(request.url);
  const secure = url.protocol === 'https:' ? ' Secure;' : '';

  return new Response(null, {
    status: 303,
    headers: {
      Location: '/admin',
      'Set-Cookie': `admin_auth=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800;${secure}`,
    },
  });
};
