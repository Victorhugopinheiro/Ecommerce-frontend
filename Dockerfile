# Stage 1: install every package. Cached until package-lock.json changes.
FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# --ignore-scripts skips the husky "prepare" script, which needs git.
RUN npm ci --include=dev --ignore-scripts --no-audit --no-fund

# Stage 2: build the site.
FROM node:26-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The API address is written into the browser's JavaScript during the build.
# Changing it needs a new build, not only a restart.
ARG NEXT_PUBLIC_BASE_URL
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_PUBLIC_BASE_URL" || { echo "NEXT_PUBLIC_BASE_URL is empty. Set it as a build variable."; exit 1; }
RUN npm run build

# Stage 3: the final image, with only the standalone server.
FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
# Owned by "node" because Next.js writes optimized images to .next/cache.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
# Coolify keeps the old version online until this passes.
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "server.js"]
