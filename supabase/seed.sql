insert into events (title, description, starts_at, location_text, capacity_total, is_active)
values (
  'Love on Canvas — Sip & Paint',
  'An intimate Sip & Paint experience with guided flow and cozy lighting.',
  now() + interval '7 days',
  'Accra (venue shared after confirmation)',
  60,
  true
);

insert into packages (event_id, name, seats_count, price_ghs, price_pesewas)
select id, 'Single', 1, 200, 20000 from events where is_active = true
union all
select id, 'Double', 2, 350, 35000 from events where is_active = true
union all
select id, 'Triple', 3, 550, 55000 from events where is_active = true
union all
select id, 'Family of 5', 5, 850, 85000 from events where is_active = true;
