# Multi-stage Dockerfile para Cúbica ERP
# Base de producción ligera y segura con Node.js 20 Alpine

# --- Etapa 1: Dependencias y compilación de módulos nativos ---
FROM node:20-alpine AS deps

WORKDIR /app

# Instalar herramientas requeridas por módulos nativos C/C++ (ej: bcrypt con node-gyp)
RUN apk add --no-cache python3 make g++

COPY package*.json ./

# Instalar únicamente dependencias de producción y limpiar caché de npm
RUN npm ci --omit=dev && npm cache clean --force

# --- Etapa 2: Runner de Producción ---
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Dependencias mínimas del sistema:
# - tini: gestor init para captura correcta de señales PID 1 (SIGTERM, SIGINT)
# - chromium y librerías gráficas: requeridas por Puppeteer para generación de DTE y documentos
# - libreoffice: requerido por Carbone para conversión de plantillas ODT a PDF
RUN apk add --no-cache \
    tini \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    libreoffice

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

# Crear directorios necesarios para uploads y logs con permisos de usuario node
RUN mkdir -p /app/uploads/plantillas /app/logs && \
    chown -R node:node /app

# Copiar dependencias de producción ya compiladas
COPY --chown=node:node --from=deps /app/node_modules ./node_modules

# Copiar archivos fuente y configuración
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public
COPY --chown=node:node ecosystem.config.cjs ./

EXPOSE 3000

USER node

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "src/interface/http/server.js"]
