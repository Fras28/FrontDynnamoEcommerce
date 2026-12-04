# Despliegue: front en Cloudflare, back y base en Railway

| Parte | Dónde | Repo |
|---|---|---|
| Front (React) | Cloudflare Workers (assets estáticos) | `Fras28/FrontDynnamoEcommerce` |
| Back (NestJS) | Railway, servicio con `Dockerfile` | `Fras28/ecommerce-backend` |
| Base de datos | Railway Postgres | — |

Se hace en este orden porque cada paso necesita la URL del anterior.

## 1. Railway: base de datos

1. Crear un proyecto en Railway.
2. *Create → Database → PostgreSQL*.
3. *Settings → Backups*: activar backups automáticos.

La base arranca vacía. Las tablas se crean solas en el primer deploy del back.

## 2. Railway: backend

1. En el mismo proyecto: *Create → GitHub Repo → `Fras28/ecommerce-backend`*, rama `main`.
   Railway lee `railway.json`: usa el `Dockerfile`, corre `npm run release` antes de cada deploy y chequea `/api/health`.
2. *Variables*:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (red privada de Railway) |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | dos valores largos y aleatorios distintos |
| `BOOTSTRAP_STORES` | tiendas a crear, ej. `alquimystic` (o `alquimystic,look-arround`) |
| `BOOTSTRAP_ADMIN_EMAIL` | tu email de admin |
| `BOOTSTRAP_ADMIN_PASSWORD` | contraseña inicial, mín. 10 caracteres |
| `RESEND_API_KEY` | **obligatoria**: sin ella el back no arranca |
| `RESEND_FROM_EMAIL`, `ADMIN_EMAIL` | remitente de los emails / quién recibe avisos de pedidos |
| `MERCADOPAGO_ACCESS_TOKEN` | token de Mercado Pago (primero el de prueba) |
| `FRONTEND_URL` | por ahora vacío; se completa en el paso 4 |
| `BACKEND_URL`, `API_URL` | `https://${{RAILWAY_PUBLIC_DOMAIN}}` |

3. *Settings → Networking → Generate Domain*. Anotar la URL (ej. `https://ecommerce-backend-production.up.railway.app`).
4. Deploy. En los logs del pre-deploy tiene que aparecer:
   `All migrations have been successfully applied` y `[bootstrap] admin creado para "alquimystic"`.
5. Probar: `https://<url-del-back>/api/health` → 200.

`npm run release` corre en cada deploy. Aplica las migraciones pendientes y crea las tiendas y el admin solo si no existen: nunca borra ni pisa datos, ni cambia la contraseña de un admin existente. Después del primer deploy podés borrar `BOOTSTRAP_ADMIN_PASSWORD`.

> El seed con productos de prueba (`npm run seed`) es solo para local: borra toda la base y se niega a correr contra Railway.

## 3. Cloudflare: front

1. *Workers & Pages → Create → Import a repository → `Fras28/FrontDynnamoEcommerce`*, rama `main`.
2. Configuración de build:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - *Variables de build*:
     - `VITE_API_BASE` = URL del back del paso 2 (sin `/` al final)
     - `VITE_STORE_SLUG` = `alquimystic` (o la tienda que corresponda)
3. Deploy. Cloudflare da una URL `https://dynamo-front.<tu-cuenta>.workers.dev`.

`wrangler.jsonc` ya define todo lo demás: sube `dist/` y devuelve `index.html` en cualquier ruta (React Router). Los headers de cache y seguridad están en `public/_headers`.

Las `VITE_*` se incrustan **al compilar**: si cambian, hay que volver a desplegar el front.

## 4. Conectar front y back

1. En Railway, backend → *Variables*: `FRONTEND_URL` = URL del front (paso 3). Se redeploya solo.
2. Entrar al front, iniciar sesión con el admin del paso 2 y cargar categorías y productos desde el panel.

## 5. Mercado Pago

En el panel de Mercado Pago, webhook: `https://<url-del-back>/payments/webhook`. Es ruta pública (no requiere `X-Store-ID`).

## 6. Dominio propio

Con el dominio en Cloudflare (nameservers del registrador apuntando a Cloudflare):

- **Front:** Worker → *Settings → Domains & Routes → Add → Custom domain* → `tudominio.com` (y `www` si se usa). Cloudflare crea el DNS y el certificado.
- **Back:** en Railway, backend → *Settings → Networking → Custom Domain* → `api.tudominio.com`. Railway muestra un registro CNAME (y a veces un TXT de verificación): cargarlos en Cloudflare → *DNS*, con el CNAME en **DNS only** (nube gris) para que Railway emita el certificado.
- Después actualizar y volver a desplegar:
  - Railway: `FRONTEND_URL=https://tudominio.com`, `BACKEND_URL` y `API_URL` = `https://api.tudominio.com`
  - Cloudflare: `VITE_API_BASE=https://api.tudominio.com`
  - Mercado Pago: webhook con el dominio nuevo

## Varias tiendas

El back es uno solo (multi-tenant por el header `X-Store-ID`). Cada tienda es un Worker distinto del mismo repo:

- Agregar la tienda en `BOOTSTRAP_STORES` del back.
- En Cloudflare, otro *Import a repository* del mismo repo con:
  - Deploy command: `npx wrangler deploy --name dynamo-<slug>`
  - `VITE_STORE_SLUG=<slug>`
  - su propio dominio
- Sumar ese dominio a `CORS_ORIGINS` del back (separados por coma).
