FROM oven/bun:1 AS build

WORKDIR /app

COPY bun.lock package.json tsconfig.json ./
COPY apps apps
COPY libs libs
COPY scripts scripts

RUN bun install --frozen-lockfile

# Baked into the bundle at build time, exactly as in a development build.
ARG VITE_API_URL=http://localhost:5200/api
ENV VITE_API_URL=$VITE_API_URL

RUN bun run --cwd apps/web build

FROM nginx:1.27-alpine

COPY docker/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80
