import type { APIRoute } from 'astro';
import { attendedOptions, smoothieOptions } from '../../../lib/constants';
import { requireEnv } from '../../../lib/env';
import { getServerSupabase } from '../../../lib/supabase';

const allowedAttended = new Set(attendedOptions);
const allowedSmoothies = new Set(smoothieOptions);

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));

  const customerName = String(body.customer_name || '').trim();
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').trim();
  const attendedBefore = String(body.attended_before || '').trim();
  const smoothie = String(body.smoothie || '').trim();
  const allergies = String(body.allergies || '').trim();
  const consent = Boolean(body.consent);
  const packageId = String(body.package_id || '').trim();

  if (!customerName || !email || !phone || !packageId) {
    return new Response('Missing required fields.', { status: 400 });
  }

  if (!allowedAttended.has(attendedBefore)) {
    return new Response('Invalid attended before value.', { status: 400 });
  }

  if (!allowedSmoothies.has(smoothie)) {
    return new Response('Invalid smoothie selection.', { status: 400 });
  }

  if (!consent) {
    return new Response('Consent is required.', { status: 400 });
  }

  const supabase = getServerSupabase();
  const { data: pkg, error: pkgError } = await supabase
    .from('packages')
    .select('id,name,seats_count,price_ghs,price_pesewas,event_id')
    .eq('id', packageId)
    .maybeSingle();

  if (pkgError || !pkg) {
    return new Response('Invalid package.', { status: 400 });
  }

  const { data: event } = await supabase
    .from('events')
    .select('id,is_active')
    .eq('id', pkg.event_id)
    .maybeSingle();

  if (!event || !event.is_active) {
    return new Response('Event is not active.', { status: 400 });
  }

  const amountPesewas = pkg.price_pesewas ?? pkg.price_ghs * 100;

  const recentCutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { data: recentBookings } = await supabase
    .from('bookings')
    .select('id,status,created_at')
    .eq('package_id', pkg.id)
    .eq('email', email)
    .gt('created_at', recentCutoff);

  const existingPaid = recentBookings?.find((booking) => booking.status === 'paid');
  if (existingPaid) {
    return new Response('Booking already paid for this package.', { status: 409 });
  }

  const existingPending = recentBookings?.find((booking) => booking.status === 'pending');

  let bookingId = existingPending?.id;

  if (!bookingId) {
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        event_id: pkg.event_id,
        package_id: pkg.id,
        seats_count: pkg.seats_count,
        customer_name: customerName,
        email,
        phone,
        attended_before: attendedBefore,
        smoothie,
        allergies: allergies || null,
        consent,
        status: 'pending',
      })
      .select('id')
      .single();

    if (bookingError || !booking) {
      return new Response('Could not create booking.', { status: 500 });
    }

    bookingId = booking.id;
  }

  const reference = crypto.randomUUID();

  const { error: paymentError } = await supabase
    .from('payments')
    .insert({
      booking_id: bookingId,
      paystack_reference: reference,
      amount_pesewas: amountPesewas,
      currency: 'GHS',
      status: 'initialized',
    });

  if (paymentError) {
    return new Response('Could not create payment.', { status: 500 });
  }

  const paystackSecret = requireEnv('PAYSTACK_SECRET_KEY');
  const siteUrl = requireEnv('SITE_URL');

  const response = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${paystackSecret}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      amount: amountPesewas,
      currency: 'GHS',
      reference,
      callback_url: `${siteUrl}/confirmation?reference=${reference}`,
      metadata: {
        booking_id: bookingId,
        package_name: pkg.name,
        seats_count: pkg.seats_count,
      },
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data?.status) {
    return new Response('Paystack initialization failed.', { status: 502 });
  }

  return new Response(
    JSON.stringify({ authorization_url: data.data?.authorization_url, reference }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
};
