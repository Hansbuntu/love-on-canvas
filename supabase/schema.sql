create extension if not exists "pgcrypto";

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz,
  location_text text,
  capacity_total integer not null default 0,
  is_active boolean not null default true
);

create table if not exists packages (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  seats_count integer not null,
  price_ghs integer not null,
  price_pesewas integer not null
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  package_id uuid not null references packages(id) on delete restrict,
  seats_count integer not null,
  customer_name text not null,
  email text not null,
  phone text not null,
  attended_before text not null,
  smoothie text not null,
  allergies text,
  consent boolean not null default false,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint bookings_status_check check (status in ('pending','paid','cancelled','refunded'))
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  paystack_reference text not null unique,
  amount_pesewas integer not null,
  currency text not null default 'GHS',
  status text not null default 'initialized',
  paid_at timestamptz,
  raw_webhook jsonb,
  created_at timestamptz not null default now(),
  constraint payments_status_check check (status in ('initialized','success','failed'))
);

alter table events enable row level security;
alter table packages enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;

create policy "Public events are readable" on events
  for select
  using (true);

create policy "Public packages are readable" on packages
  for select
  using (true);

-- No public insert/update policies for bookings/payments; service role bypasses RLS.
