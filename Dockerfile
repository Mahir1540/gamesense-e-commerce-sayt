# Tam image: Prisma miqrasiya mühərrikinə OpenSSL lazımdır.
FROM node:22-bookworm AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
ENV BUILD_STANDALONE=1 NEXT_TELEMETRY_DISABLED=1
# S3 istifadə edirsinizsə, şəkil domeni build zamanı lazımdır.
ARG S3_PUBLIC_URL=""
ENV S3_PUBLIC_URL=$S3_PUBLIC_URL
RUN npm run build

# Miqrasiya, ilk məlumat və admin: bir dəfə işləyib dayanır.
FROM build AS setup
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:bootstrap"]

FROM node:22-bookworm-slim AS app
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 UPLOAD_DIR=/app/uploads NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
RUN mkdir -p /app/uploads && chown node:node /app/uploads
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.js"]
