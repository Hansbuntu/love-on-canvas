# Love on Canvas — Sip & Paint Booking (MVP)

Production-ready MVP for Love on Canvas booking with Paystack, Supabase, and Cloudflare Pages.

## Build Plan (Today-Focused)
1. Supabase schema + minimal auth
2. Public pages & reservation form
3. Paystack initialize endpoint
4. Webhook endpoint + verification fallback
5. Confirmation page logic
6. Admin list page
7. Deploy + end-to-end test

## Tech Stack
- Frontend: Astro
- Hosting: Cloudflare Pages
- Database/Auth: Supabase (Postgres)
- Backend: Cloudflare Pages Functions (Astro API routes)
- Payments: Paystack

## Local Setup
```bash
npm install
npm run dev
```

## Supabase Setup
1. Create a new Supabase project.
2. In the SQL editor, run:
   - `supabase/schema.sql`
   - `supabase/seed.sql` (optional, adds a default event + packages)
3. Confirm tables exist: `events`, `packages`, `bookings`, `payments`.

### RLS Policies (Minimum Secure Config)
- `events` and `packages` are readable by the public.
- `bookings` and `payments` have no public insert/update policies; only the service role can write.

## Environment Variables (Cloudflare Pages)
Set these in Cloudflare Pages → Settings → Environment variables.

Public (browser):
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

Server-only:
- `SUPABASE_SERVICE_ROLE_KEY`
- `PAYSTACK_SECRET_KEY`
- `SITE_URL` (e.g. `https://love-on-canvas.pages.dev`)
- `ADMIN_PASSWORD` (simple password gate for `/admin`)

Notes:
- `PAYSTACK_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` must never be exposed in frontend code.
- `SITE_URL` is used for the Paystack `callback_url`.

## Paystack Webhook
1. Go to your Paystack dashboard.
2. Add a webhook URL:
   - `https://<your-domain>/api/paystack/webhook`
3. Ensure the webhook is set to send `charge.success` events.

## URLs
- Public event page: `/`
- Reservation form: `/reserve`
- Confirmation: `/confirmation?reference=...`
- Admin: `/admin`

## Admin Access
- Admin uses a simple password gate (`ADMIN_PASSWORD`).
- Visit `/admin`, enter the password to view bookings.
- Export CSV is available on the admin page.

## Deployment (Cloudflare Pages)
1. Connect this repo to Cloudflare Pages.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set environment variables (see above).
5. Deploy.

## Data Model
Tables created in `supabase/schema.sql`:
- `events`
- `packages`
- `bookings`
- `payments`

## Acceptance Tests
- Submit form + pay Single → booking status becomes `paid`.
- Submit form + pay Double/Triple/Family → booking status becomes `paid`.
- Webhook replay doesn’t create duplicates.
- Amount mismatch is rejected/flagged (payment set to `failed`).
- Admin page lists bookings and shows correct seat counts.
- Mobile layout feels clear and usable.

## What to Share With Customers
- The Cloudflare Pages URL for the site homepage `/`.

## Next After MVP (Ideas)
- Multiple events + event editor in admin
- QR code tickets + check-in mode
- Waitlist + auto-invite
- Discount codes
- SMS/WhatsApp confirmations
