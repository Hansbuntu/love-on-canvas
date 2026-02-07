import type { APIRoute } from 'astro';
import { hmacSha512Hex } from '../../../lib/crypto';
import { requireEnv } from '../../../lib/env';
import { getServerSupabase } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
  const rawBody = await request.text();
  const signature = request.headers.get('x-paystack-signature') || '';
  const secret = requireEnv('PAYSTACK_SECRET_KEY');

  const expected = await hmacSha512Hex(secret, rawBody);
  if (signature !== expected) {
    return new Response('Invalid signature', { status: 401 });
  }

  const event = JSON.parse(rawBody || '{}');
  const data = event?.data;
  const reference = data?.reference;
  const amount = data?.amount;
  const currency = data?.currency;
  const paidAt = data?.paid_at;

  if (!reference) {
    return new Response('Missing reference', { status: 400 });
  }

  const supabase = getServerSupabase();
  const { data: payment } = await supabase
    .from('payments')
    .select('id,booking_id,amount_pesewas,currency,status')
    .eq('paystack_reference', reference)
    .maybeSingle();

  if (!payment) {
    return new Response('Reference not found', { status: 200 });
  }

  if (payment.status === 'success') {
    return new Response('Already processed', { status: 200 });
  }

  if (amount !== payment.amount_pesewas || currency !== payment.currency) {
    await supabase
      .from('payments')
      .update({ status: 'failed', raw_webhook: event })
      .eq('id', payment.id);

    return new Response('Amount mismatch', { status: 200 });
  }

  if (event?.event !== 'charge.success') {
    return new Response('Ignored', { status: 200 });
  }

  await supabase
    .from('payments')
    .update({ status: 'success', paid_at: paidAt, raw_webhook: event })
    .eq('id', payment.id);

  await supabase
    .from('bookings')
    .update({ status: 'paid' })
    .eq('id', payment.booking_id);

  return new Response('OK', { status: 200 });
};
