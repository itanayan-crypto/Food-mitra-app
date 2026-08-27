# FoodMitra vendor-side — static Vite SPA, built then served by nginx.
#
# VITE_API_URL is baked into the JS bundle at BUILD time (this is how Vite
# env vars work — there's no runtime env injection for a plain static
# build), so it must be passed as a build arg, not a container env var.
# Example: docker build --build-arg VITE_API_URL=https://api.example.com/api .
FROM node:20-alpine AS build
WORKDIR /app
ARG VITE_API_URL=http://localhost:3000/api
ENV VITE_API_URL=$VITE_API_URL
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runner
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
