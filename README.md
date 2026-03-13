# La Sala del Beat

Aplicación web para alquiler de equipos de DJ con sistema de reservas y pago online (Next.js 14 + Supabase + MercadoPago).

## Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Base de datos/Auth**: Supabase (PostgreSQL + Auth)
- **Pagos**: MercadoPago (Checkout Pro)
- **Estilos**: Tailwind CSS, diseño dark/neón
- **Deploy recomendado**: Vercel

## Package manager

El package manager oficial de este proyecto es **pnpm**.

Instalar dependencias:

```bash
pnpm install
```

Comandos principales:

```bash
pnpm dev     # entorno de desarrollo
pnpm build   # build de producción
pnpm start   # servidor de producción
pnpm lint    # linter
```

## Variables de entorno

Ver `.env.example` y crear un archivo `.env.local` con:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MP_ACCESS_TOKEN`
- `MP_WEBHOOK_SECRET`
- `NEXT_PUBLIC_BASE_URL`

## Supabase (SQL)

En la carpeta `supabase/` tenés:

- `schema.sql`: definición de tablas `equipos`, `slots`, `reservas`.
- `policies.sql`: RLS para que los clientes solo lean equipos/slots disponibles.

Importá primero `schema.sql` y luego `policies.sql` en el SQL editor de Supabase.

## Rutas principales

- `/` – Landing page con hero, servicios, cómo funciona y galería.
- `/reservar` – Turnero: selección de equipo, fecha, horario, datos y redirección a MercadoPago.
- `/confirmacion` – Pantalla post-pago con resumen de reserva.
- `/admin` – Panel de administración (login por Supabase Auth, listado de reservas y equipos).

