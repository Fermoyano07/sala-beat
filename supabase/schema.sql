-- Schema base para La Sala del Beat

-- ======================================
-- TABLA: equipos
-- ======================================
create table if not exists public.equipos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  marca text not null,
  modelo text not null,
  descripcion text,
  precio_por_hora numeric not null,
  foto_url text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

-- ======================================
-- TABLA: slots (disponibilidad por equipo)
-- ======================================
create table if not exists public.slots (
  id uuid primary key default gen_random_uuid(),
  equipo_id uuid not null references public.equipos(id) on delete cascade,
  fecha date not null,
  hora_inicio time not null,
  hora_fin time not null,
  disponible boolean not null default true,
  created_at timestamptz not null default now()
);

-- ======================================
-- TABLA: reservas
-- ======================================
create table if not exists public.reservas (
  id uuid primary key default gen_random_uuid(),
  equipo_id uuid not null references public.equipos(id) on delete restrict,
  slot_id uuid not null references public.slots(id) on delete restrict,
  cliente_nombre text not null,
  cliente_email text not null,
  cliente_telefono text not null,
  monto_total numeric not null,
  estado text not null check (estado in ('pendiente', 'pagado', 'cancelado')),
  mp_payment_id text,
  mp_preference_id text,
  created_at timestamptz not null default now()
);

-- Índices útiles
create index if not exists idx_slots_equipo_fecha
  on public.slots (equipo_id, fecha, hora_inicio);

create index if not exists idx_reservas_equipo
  on public.reservas (equipo_id, created_at);

create index if not exists idx_reservas_slot
  on public.reservas (slot_id);

