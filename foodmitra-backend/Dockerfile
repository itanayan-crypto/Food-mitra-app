# FoodMitra backend — production image.
#
# Notes:
# - Prisma's query engine is platform-specific, so `npx prisma generate`
#   MUST run inside this image (not just copied from a host node_modules)
#   or the client will fail at runtime with the "wrong OS target" error
#   the Phase 2/3 changelogs already ran into in the sandbox.
# - Migrations are NOT run automatically on container start on purpose —
#   running `prisma migrate deploy` as part of every container boot is a
#   common footgun in multi-replica deployments (N containers racing to
#   migrate at once). Run it explicitly as a one-off command instead, see
#   docker-compose.yml / README for the exact command.
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM base AS runner
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src

# Uploads dir must exist and be writable — real KYC files land here at
# runtime (mount a volume over this path in production, see
# docker-compose.yml, so uploads survive a container restart/redeploy).
RUN mkdir -p uploads logs

# Run as a non-root user inside the container.
RUN addgroup -S nodegrp && adduser -S nodeusr -G nodegrp \
  && chown -R nodeusr:nodegrp /app
USER nodeusr

EXPOSE 3000
CMD ["node", "src/server.js"]
