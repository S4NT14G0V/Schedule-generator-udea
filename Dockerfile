# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./

# Datos reales del backend y API en el mismo origen (/api), servida por este mismo
# contenedor. Sin esto, el frontend usaría los datos de prueba. Se pueden cambiar con
# --build-arg (ej. VITE_USE_MOCK_DATA=true para una demo sin scraping).
ARG VITE_USE_MOCK_DATA=false
ARG VITE_API_URL=
ENV VITE_USE_MOCK_DATA=$VITE_USE_MOCK_DATA     VITE_API_URL=$VITE_API_URL

RUN npm run build

# Stage 2: Backend
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_OPTIONS=--max-old-space-size=256

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/ ./

COPY --from=frontend-builder /app/frontend/dist ./public

EXPOSE 3000

CMD ["node", "app.js"]