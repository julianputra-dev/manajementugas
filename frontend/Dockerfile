# =============================================================================
# Stage 1: Build Aplikasi React + Vite
# =============================================================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

# Argumen URL API backend yang disuntikkan saat proses build Vite
ARG VITE_API_URL=http://localhost:5000/api
ENV VITE_API_URL=$VITE_API_URL

COPY . .
RUN npm run build

# =============================================================================
# Stage 2: Sajikan File Statis Menggunakan Nginx
# =============================================================================
FROM nginx:1.27-alpine AS runner

# Salin konfigurasi Nginx khusus SPA dan hasil build statis Vite
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
