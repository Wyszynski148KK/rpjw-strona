# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS base
RUN apk add --no-cache libc6-compat
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store \
    && pnpm install --frozen-lockfile

FROM base AS tools
ENV NODE_ENV=production \
    TZ=Europe/Warsaw \
    MEDIA_DIR=/app/media
COPY --from=deps /app/node_modules ./node_modules
COPY . .
CMD ["pnpm", "seed"]

FROM base AS builder
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SITE_ENV=production
ARG NEXT_PUBLIC_CALCOM_EVENT_ONLINE=
ARG NEXT_PUBLIC_CALCOM_EVENT_OFFICE=
ARG NEXT_PUBLIC_CALCOM_USERNAME=
ARG NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE=
ARG BUILD_MEMORY_MB=4096
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    NEXT_PUBLIC_SITE_ENV=${NEXT_PUBLIC_SITE_ENV} \
    NEXT_PUBLIC_CALCOM_EVENT_ONLINE=${NEXT_PUBLIC_CALCOM_EVENT_ONLINE} \
    NEXT_PUBLIC_CALCOM_EVENT_OFFICE=${NEXT_PUBLIC_CALCOM_EVENT_OFFICE} \
    NEXT_PUBLIC_CALCOM_USERNAME=${NEXT_PUBLIC_CALCOM_USERNAME} \
    NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE=${NEXT_PUBLIC_CALCOM_EVENT_CLIENT_PLACE} \
    NODE_ENV=production
RUN test -n "$NEXT_PUBLIC_SITE_URL" || (echo "Brak build-arg NEXT_PUBLIC_SITE_URL" >&2 && exit 1)
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN NODE_OPTIONS="--no-deprecation --max-old-space-size=${BUILD_MEMORY_MB}" pnpm exec next build

FROM node:${NODE_VERSION}-alpine AS runner
ARG APP_VERSION=dev
LABEL org.opencontainers.image.title="rpjw-strona" \
      org.opencontainers.image.version="${APP_VERSION}"
RUN apk add --no-cache libc6-compat tzdata \
    && addgroup -S -g 1001 nodejs \
    && adduser -S -u 1001 -G nodejs nextjs
WORKDIR /app
ENV NODE_ENV=production \
    NODE_OPTIONS=--no-deprecation \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    TZ=Europe/Warsaw \
    MEDIA_DIR=/app/media \
    APP_VERSION=${APP_VERSION}
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p "$MEDIA_DIR" /app/.next/cache \
    && chown -R nextjs:nodejs "$MEDIA_DIR" /app/.next/cache
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --start-interval=5s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["node", "server.js"]
