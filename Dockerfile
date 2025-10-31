# -------- Build Stage --------
FROM node:22-bullseye-slim AS build
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de desarrollo y producción
RUN npm install --legacy-peer-deps

# Copiar código fuente
COPY . .

# Compilar aplicación NestJS
RUN npm run build && npm prune --omit=dev --legacy-peer-deps

# Auditar y corregir vulnerabilidades
RUN npm audit fix --legacy-peer-deps

# -------- Runtime Stage --------
FROM node:22-bullseye-slim AS runtime
WORKDIR /app

# Instalar dependencias del sistema para Oracle Instant Client 11g
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    libaio1 \
    libnsl2 \
    tzdata \
    libstdc++6 && \
    rm -rf /var/lib/apt/lists/*

# Copiar Oracle Instant Client desde el contexto de build
# (debe estar disponible en el directorio raíz al hacer docker build)
COPY instantclient_11_2 /opt/oracle/instantclient_11_2

# Otorgar permisos ejecutables a los binarios de Oracle
RUN chmod +x /opt/oracle/instantclient_11_2/adrci \
    && chmod +x /opt/oracle/instantclient_11_2/genezi \
    && chmod 755 /opt/oracle/instantclient_11_2/*.so*

# Crear symlinks requeridos por node-oracledb
RUN ln -sf /opt/oracle/instantclient_11_2/libclntsh.so.11.1 /opt/oracle/instantclient_11_2/libclntsh.so \
    && ln -sf /opt/oracle/instantclient_11_2/libocci.so.11.1 /opt/oracle/instantclient_11_2/libocci.so

# Registrar la ruta del Instant Client en el linker y actualizar cache
RUN echo /opt/oracle/instantclient_11_2 > /etc/ld.so.conf.d/oracle-instantclient.conf && ldconfig

# Crear symlink para compatibilidad con libnsl.so.1 (si es necesario)
RUN [ -e /lib/x86_64-linux-gnu/libnsl.so.1 ] || \
    ln -s /lib/x86_64-linux-gnu/libnsl.so.2 /lib/x86_64-linux-gnu/libnsl.so.1 2>/dev/null || true

# Configurar variables de entorno para Oracle
ENV LD_LIBRARY_PATH=/opt/oracle/instantclient_11_2
ENV IC_DIR=/opt/oracle/instantclient_11_2

# Silenciar warnings de deprecación de Node.js (opcional)
ENV NODE_NO_WARNINGS=1

# Copiar artefactos compilados y dependencias desde el stage de build
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./

# Cambiar al usuario node por seguridad (no ejecutar como root)
USER node

# Exponer puerto 3000 (puerto por defecto de la aplicación)
EXPOSE 3000

# Healthcheck para verificar que la aplicación está respondiendo
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Comando de inicio
CMD ["node", "dist/main.js"]
