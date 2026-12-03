# syntax=docker/dockerfile:1
# ─────────────────────────────────────────────────────────────
# Front (Vite + React) — build estático servido con Caddy
# ─────────────────────────────────────────────────────────────

# ETAPA 1: build
FROM node:20-alpine AS builder
WORKDIR /app

# Las variables VITE_* se incrustan en el bundle en tiempo de build.
# Railway pasa las variables del servicio como build args.
ARG VITE_API_BASE
ARG VITE_STORE_SLUG
ENV VITE_API_BASE=$VITE_API_BASE \
    VITE_STORE_SLUG=$VITE_STORE_SLUG

COPY package*.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

# ETAPA 2: servidor estático
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /app/dist /srv
# Railway define PORT; 8080 es el valor por defecto local
ENV PORT=8080
EXPOSE 8080
