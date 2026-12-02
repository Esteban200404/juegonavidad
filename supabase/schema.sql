-- ============================================================
-- SANTA SECRETO NAVIDEÑO - Esquema y Datos Iniciales (Supabase)
-- Ejecuta este script completo en el SQL Editor de tu proyecto Supabase
-- ============================================================

create table if not exists public.participants (
  id serial primary key,
  name text not null unique,
  secret_code text not null unique,
  assigned_to text not null,
  wishlist text default '',
  revealed_at timestamptz,
  best_score integer not null default 0,
  created_at timestamptz not null default now()
);

-- Seguridad: activar RLS y dar permisos solo a service_role (backend de Next.js)
alter table public.participants enable row level security;
grant usage on schema public to service_role;
grant all on table public.participants to service_role;
grant usage, select on sequence public.participants_id_seq to service_role;

-- Insertar los 12 participantes con sus códigos únicos y asignaciones
insert into public.participants (name, secret_code, assigned_to) values
  ('Nicole Jimenez', 'NOEL-QKX8', 'Danna'),
  ('Esteban',        'NAVI-U5GB', 'Marlene'),
  ('Pilar',          'RENO-GVTP', 'Jairo'),
  ('Jenny',          'ELFO-ZRG3', 'Esteban'),
  ('Francisco',      'NEVE-NCFA', 'Nicole Jimenez'),
  ('Jairo',          'LUZ-BVUN',  'Natalia'),
  ('Brayan',         'PAPA-FMZD', 'Pilar'),
  ('Martha',         'BOLA-NZ7A', 'Brayan'),
  ('Marlene',        'PINO-5T6J', 'Martha'),
  ('Daniel',         'STAR-SWER', 'Jenny'),
  ('Natalia',        'GIFT-2NRT', 'Daniel'),
  ('Danna',          'BELL-4H94', 'Francisco')
on conflict (name) do update set
  secret_code = excluded.secret_code,
  assigned_to = excluded.assigned_to;
