FROM node:20-alpine

# Instalar herramientas del sistema requeridas en Alpine para desarrollo:
# - bash, git, curl, openssh-client: soporte para terminal y herramientas de VS Code DevContainer
# - sudo: elevación sin contraseña para el usuario 'node'
# - postgresql-client: CLI para interactuar con el contenedor de PostgreSQL
# - python3, make, g++: herramientas de compilación para módulos nativos C/C++ (node-gyp, bcrypt)
# - chromium, librerías gráficas y fuentes: renderizado headless para Puppeteer (generación de PDFs)
# - libreoffice: motor para conversión de plantillas ODT a PDF con Carbone
RUN apk add --no-cache \
    bash \
    git \
    curl \
    openssh-client \
    sudo \
    postgresql-client \
    python3 \
    make \
    g++ \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    libreoffice

# Permitir a 'node' usar sudo sin contraseña dentro del contenedor
RUN echo "node ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/node && \
    chmod 0440 /etc/sudoers.d/node

# Variables de entorno para Puppeteer en Alpine
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
