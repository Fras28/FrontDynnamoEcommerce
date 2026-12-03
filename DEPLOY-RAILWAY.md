# Despliegue en Railway (front + back)

Un proyecto de Railway con 2 servicios (3 si la base también va a Railway):

| Servicio | Repo | Build | Healthcheck |
|---|---|---|---|
| `backend` | `Fras28/ecommerce-backend` (rama `main`) | `Dockerfile` (NestJS + Prisma) | `/api/health` |
| `frontend` | `Fras28/FrontDynnamoEcommerce` (rama `main`) | `Dockerfile` (Vite → Caddy) | `/` |
| `Postgres` (opcional) | plugin de Railway | — | — |

Ambos repos traen `railway.json`, así que Railway detecta solo el builder y el healthcheck.

## 1. Base de datos

- **Seguir con Supabase:** usar las URLs actuales en `DATABASE_URL` (pooler) y `DIRECT_URL` (directa). Crear el servicio en la **misma región** que la base (Supabase está en `us-west-2` → Railway `us-west`).
- **Pasar a Railway Postgres:** agregar el plugin y en el backend usar `DATABASE_URL=${{Postgres.DATABASE_URL}}` y `DIRECT_URL=${{Postgres.DATABASE_URL}}`. Hay que migrar los datos con `pg_dump` / `pg_restore`.

> El backend corre `prisma migrate deploy` antes de cada deploy (`preDeployCommand`). Si falla, Railway no publica la versión nueva y queda la anterior funcionando.

## 2. Backend — variables

| Variable | Valor |
|---|---|
| `DATABASE_URL` / `DIRECT_URL` | ver punto 1 |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | valores largos y aleatorios |
| `RESEND_API_KEY` | **obligatoria**: sin ella el backend no arranca |
| `RESEND_FROM_EMAIL`, `ADMIN_EMAIL` | emails |
| `MERCADOPAGO_ACCESS_TOKEN` | token de producción |
| `FRONTEND_URL` | `https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}` (o el dominio propio) |
| `BACKEND_URL`, `API_URL` | `https://${{RAILWAY_PUBLIC_DOMAIN}}` |
| `CORS_ORIGINS` | otros dominios del front, separados por coma (opcional) |

`PORT` lo define Railway. Generar dominio público en *Settings → Networking*.

## 3. Frontend — variables

| Variable | Valor |
|---|---|
| `VITE_API_BASE` | `https://${{backend.RAILWAY_PUBLIC_DOMAIN}}` |
| `VITE_STORE_SLUG` | `alquimystic` \| `grupo-gregori` \| `look-arround` |

Las `VITE_*` se incrustan **al compilar**: si cambian, hay que redeployar el front.

Para varias tiendas: un servicio de front por tienda, mismo repo, distinto `VITE_STORE_SLUG` y dominio. El backend es uno solo (multi-tenant por header `X-Store-ID`).

## 4. Mercado Pago

Webhook: `https://<dominio-backend>/payments/webhook`. Es ruta pública (no requiere `X-Store-ID`).

## 5. Dominio propio

*Settings → Networking → Custom domain* en cada servicio. Después actualizar `FRONTEND_URL` (back) y `VITE_API_BASE` (front) y redeployar.
