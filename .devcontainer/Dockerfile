# Usamos Node.js 22 (Versión 'Iron' LTS - Estándar 2025)
FROM mcr.microsoft.com/devcontainers/javascript-node:1-22-bookworm

# Instalar Angular CLI (Latest para obtener la v21)
# Esto garantiza que tengamos Signal Forms y Zoneless por defecto
RUN npm install -g @angular/cli@latest

# Exponer el puerto de desarrollo de Angular
EXPOSE 4200
