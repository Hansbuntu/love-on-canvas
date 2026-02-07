import type { APIRoute } from 'astro';
import { requireEnv } from '../../../lib/env';
import { getServerSupabase } from '../../../lib/supabase';

export const GET: APIRoute = async ({ url }) => {
  const reference = url.searchParams.get('reference');
  if (!reference) {
    return new Response(JSON.stringify({ status: 'missing_reference' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabase = getServerSupabase();
  const { data: payment } = await supabase
    .from('payments')
    .select('id,booking_id,amount_pesewas,currency,status')
    .eq('paystack_reference', reference)
    .maybeSingle();

  if (!payment) {
    return new Response(JSON.stringify({ status: 'not_found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (payment.status === 'success') {
    return new Response(JSON.stringify({ status: 'paid' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const secret = requireEnv('PAYSTACK_SECRET_KEY');
  const verifyResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const verifyData = await verifyResponse.json().catch(() => ({}));

  if (!verifyResponse.ok || !verifyData?.data) {
    return new Response(JSON.stringify({ status: 'pending' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const data = verifyData.data;
  const amount = data?.amount;
  const currency = data?.currency;
  const paidAt = data?.paid_at;
  const verified = data?.status === 'success';

  if (verified && amount === payment.amount_pesewas && currency === payment.currency) {
    await supabase
      .from('payments')
      .update({ status: 'success', paid_at: paidAt, raw_webhook: data })
      .eq('id', payment.id);

    await supabase
      .from('bookings')
      .update({ status: 'paid' })
      .eq('id', payment.booking_id);

    return new Response(JSON.stringify({ status: 'paid' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ status: 'pending' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
