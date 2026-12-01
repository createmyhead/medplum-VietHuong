# syntax=docker/dockerfile:1.7
# Một Dockerfile cho mọi app Node của viethuong/ (build context = viethuong/)
#   target core    → services/core            (:4100)
#   target legacy  → services/legacy-gateway  (:4110) · cũng chạy winsoft-sync-agent (:4120, máy dev)
#   target tools   → scripts/*.mjs (seed)
#   target web     → nginx phục vụ HIS (:3010), kiosk STT (:3011), LCD (:3012)

FROM node:22-alpine AS deps
WORKDIR /app
COPY . .
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --loglevel=error

# ---------- Backend ----------
FROM deps AS core
ENV NODE_ENV=production
WORKDIR /app/services/core
EXPOSE 4100
CMD ["sh", "-c", "node src/migrate.mjs && node src/server.mjs"]

FROM deps AS legacy
ENV NODE_ENV=production
WORKDIR /app/services/legacy-gateway
EXPOSE 4110
CMD ["node", "src/server.mjs"]

FROM deps AS tools
WORKDIR /app
CMD ["node", "scripts/seed-orgs.mjs"]

# ---------- Frontend build ----------
FROM deps AS web-build
ARG MEDPLUM_BASE_URL=http://localhost:8103/
ARG MEDPLUM_PROJECT_ID=
ARG VIETHUONG_CORE_URL=http://localhost:4100
ARG VIETHUONG_LEGACY_URL=http://localhost:4110
ARG VIETHUONG_SYNC_URL=http://localhost:4120
# Vite đọc biến tiền tố MEDPLUM_/VIETHUONG_ từ môi trường (ưu tiên hơn file .env)
ENV MEDPLUM_BASE_URL=$MEDPLUM_BASE_URL \
    MEDPLUM_PROJECT_ID=$MEDPLUM_PROJECT_ID \
    VIETHUONG_CORE_URL=$VIETHUONG_CORE_URL \
    VIETHUONG_LEGACY_URL=$VIETHUONG_LEGACY_URL \
    VIETHUONG_SYNC_URL=$VIETHUONG_SYNC_URL
RUN cd apps/his && npx vite build \
 && cd ../kiosk-stt && npx vite build \
 && cd ../lcd-display && npx vite build

FROM nginx:1.27-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/apps/his/dist /usr/share/nginx/his
COPY --from=web-build /app/apps/kiosk-stt/dist /usr/share/nginx/kiosk
COPY --from=web-build /app/apps/lcd-display/dist /usr/share/nginx/lcd
EXPOSE 3010 3011 3012
