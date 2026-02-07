import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const secure = url.protocol === 'https:' ? ' Secure;' : '';
  return new Response(null, {
    status: 303,
    headers: {
      Location: '/admin',
      'Set-Cookie': `admin_auth=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0;${secure}`,
    },
  });
};
