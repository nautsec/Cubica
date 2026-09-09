FROM mcr.microsoft.com/devcontainers/javascript-node:latest

# Instalar herramientas adicionales si quieres
RUN apt-get update && apt-get install -y \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*