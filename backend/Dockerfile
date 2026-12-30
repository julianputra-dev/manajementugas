# =============================================================================
# Stage 1: Build TypeScript & Generate Prisma Client
# =============================================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Salin manifest dependensi dan skema Prisma terlebih dahulu untuk memanfaatkan layer cache Docker
COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

# Generate Prisma Client untuk target Linux Alpine
RUN npx prisma generate

# Salin kode sumber backend dan kompilasi TypeScript ke folder dist/
COPY tsconfig.json ./
COPY src ./src/

RUN npm run build

# =============================================================================
# Stage 2: Runtime Produksi Ringan
# =============================================================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Prisma membutuhkan OpenSSL di Alpine Linux untuk koneksi TLS ke Supabase PostgreSQL
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci --omit=dev

# Salin Prisma Client hasil generate dan hasil build JavaScript dari stage builder
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 5000

CMD ["node", "dist/server.js"]
