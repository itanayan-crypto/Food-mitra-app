# FoodMitra user-side — unlike vendor/admin this app ships its own Express
# server (server.ts, built to dist/server.cjs) instead of being a pure
# static SPA, mainly so it can hold the Gemini API key server-side. So this
# image runs `node dist/server.cjs` instead of nginx.
#
# VITE_ prefixed vars are baked in at build time (see vendor-side Dockerfile
# note); GEMINI_API_KEY is read at container runtime by server.ts, so it's
# passed as a normal `docker run -e` / compose `environment:` var, not a
# build arg.
FROM node:20-alpine AS build
WORKDIR /app
ARG VITE_API_URL=http://localhost:3000/api
ENV VITE_API_URL=$VITE_API_URL
COPY package.json package-lock.json* ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist

RUN addgroup -S nodegrp && adduser -S nodeusr -G nodegrp \
  && chown -R nodeusr:nodegrp /app
USER nodeusr

EXPOSE 5172
CMD ["node", "dist/server.cjs"]
