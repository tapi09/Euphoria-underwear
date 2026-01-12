# ═══════════════════════════════════════════════════════════
# STAGE 1: DEPENDENCIES
# Instala dependencias de Node.js
# ═══════════════════════════════════════════════════════════
FROM node:20-alpine AS deps

# Instalar libc6-compat para compatibilidad
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copiar archivos de dependencias
COPY package.json package-lock.json* ./

# Instalar dependencias (solo producción para optimizar)
RUN npm ci #--only=production

# ═══════════════════════════════════════════════════════════
# STAGE 2: BUILD
# Construye la aplicación Next.js
# ═══════════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar dependencias desde stage anterior
COPY --from=deps /app/node_modules ./node_modules

# Copiar código fuente
COPY . .

# Variables de build-time
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY

# Setear variables de entorno para build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=$NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY
ENV NEXT_TELEMETRY_DISABLED=1

# Build de Next.js (genera .next con modo standalone)
RUN npm run build

# ═══════════════════════════════════════════════════════════
# STAGE 3: RUNTIME
# Imagen mínima para ejecutar Next.js
# ═══════════════════════════════════════════════════════════
FROM node:20-alpine AS runner

WORKDIR /app

# Metadata
LABEL maintainer="euphoria-underwear"
LABEL description="Frontend Next.js - Euphoria Underwear"

# Variables de entorno
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Crear usuario no-root por seguridad
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copiar archivos necesarios desde builder
COPY --from=builder /app/public ./public

# Copiar archivos standalone (Next.js optimizado)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Cambiar a usuario no-root
USER nextjs

# Puerto de Next.js
EXPOSE 3000

# Variable para puerto
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Comando de inicio
CMD ["node", "server.js"]
