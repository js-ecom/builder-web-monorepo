FROM node:22-alpine AS base
RUN apk upgrade --no-cache && corepack enable && corepack prepare pnpm@12.18.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/database/package.json ./packages/database/
COPY packages/pi-sdk-extension/package.json ./packages/pi-sdk-extension/
COPY packages/templates-kit/package.json ./packages/templates-kit/
COPY packages/ui-blocks/package.json ./packages/ui-blocks/
COPY apps/api-gateway/package.json ./apps/api-gateway/
RUN npm_config_fetch_retries=5 \
    npm_config_fetch_retry_mintimeout=20000 \
    npm_config_fetch_retry_maxtimeout=120000 \
    npm_config_network_timeout=300000 \
    pnpm install --frozen-lockfile --filter @jsweb/api-gateway...

FROM deps AS builder
COPY . .
RUN pnpm --filter @jsweb/database build && pnpm --filter @jsweb/api-gateway build

FROM node:22-alpine AS runner
RUN apk upgrade --no-cache
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/database/dist ./packages/database/dist
COPY --from=builder /app/packages/database/package.json ./packages/database/package.json
COPY --from=builder /app/packages/database/prisma ./packages/database/prisma
COPY --from=builder /app/apps/api-gateway/dist ./apps/api-gateway/dist
COPY --from=builder /app/apps/api-gateway/package.json ./apps/api-gateway/package.json

EXPOSE 4000
CMD ["node", "apps/api-gateway/dist/main.js"]
