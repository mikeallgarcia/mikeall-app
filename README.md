# Mikeall García · App (Fase 0, demo)

Área de clientes y panel de Mikeall sobre Millstone Core: `app.mikeallgarcia.com`.
El sitio público vive en otro proyecto (`C:\Users\HenryMillstone\mikeallgarcia`, puerto 8000), igual que dB Studios BCN.

Todo usa datos de ejemplo: nada se guarda ni se cobra.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript estricto · Tailwind CSS v4 · zod · pnpm 10.

## Arrancar en local

Primero levanta la web (`pnpm dev` en `mikeallgarcia`, puerto 8000). Luego aquí:

```powershell
pnpm install
copy .env.example .env.local   # mismos DEMO_USER y DEMO_PASSWORD que en la web
pnpm dev                       # http://localhost:8001
```

## Cómo funciona el acceso

La pantalla de clave vive en la web (`http://localhost:8000/acceso`). Si entras al app sin haber entrado, te manda allá y al poner la clave vuelves a donde estabas.
En local la cookie sirve para los dos puertos. En producción pon `DEMO_COOKIE_DOMAIN=.mikeallgarcia.com` en los dos proyectos.

## Estructura

- `src/app/[lang]/cuenta`: área del cliente (proyectos, cotizaciones, pedidos, archivos, sesiones, mensajes).
- `src/app/[lang]/panel`: panel de Mikeall (hoy, solicitudes y cotizador, pedidos, agenda, portafolio, servicios, finanzas).
- `src/lib/<área>/data.ts`: una capa de datos por área. Hoy devuelven ejemplos de `src/lib/demo/seed.ts`; en Fase 1 leen Supabase.
- `src/config`: servicios, horario, propuesta y direcciones de la web y del app (`urls.ts`).
- El video y el PDF de la propuesta se sirven desde la web.

## Comprobaciones

```powershell
pnpm format:check
pnpm lint
pnpm build
```
