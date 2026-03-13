-- Row Level Security para La Sala del Beat

-- Activar RLS
alter table public.equipos enable row level security;
alter table public.slots enable row level security;
alter table public.reservas enable row level security;

-- ======================================
-- POLÍTICAS EQUIPOS
-- ======================================

-- Clientes (público) solo pueden leer equipos activos
drop policy if exists "Public read equipos activos" on public.equipos;
create policy "Public read equipos activos"
on public.equipos
for select
to public
using (activo = true);

-- Admin (service role) acceso total
-- El service role de Supabase ignora RLS, así que no
-- hace falta una policy especial para las operaciones
-- que hace el backend con SUPABASE_SERVICE_ROLE_KEY.

-- ======================================
-- POLÍTICAS SLOTS
-- ======================================

-- Clientes solo leen slots disponibles
drop policy if exists "Public read slots disponibles" on public.slots;
create policy "Public read slots disponibles"
on public.slots
for select
to public
using (disponible = true);

-- ======================================
-- POLÍTICAS RESERVAS
-- ======================================

-- Lectura de reservas: por defecto cerrada al público.
-- El backend usa el service role (sin RLS) para leer y escribir.
drop policy if exists "No public select reservas" on public.reservas;
create policy "No public select reservas"
on public.reservas
for select
to public
using (false);

-- Opcional: permitir que usuarios autenticados vean solo sus reservas
-- (requiere guardar el user_id en la tabla reservas).
-- Ejemplo de policy a adaptar si agregás columna user_id uuid:
--
-- alter table public.reservas add column if not exists user_id uuid;
--
-- create policy "Users read own reservas"
-- on public.reservas
-- for select
-- to authenticated
-- using (auth.uid() = user_id);

