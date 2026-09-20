FROM oven/bun:1 AS build

WORKDIR /app

COPY bun.lock package.json tsconfig.json ./
COPY apps apps
COPY libs libs
COPY scripts scripts

RUN bun install --frozen-lockfile

# Baked into the bundle at build time, exactly as in a development build. The
# prod stack passes the value scripts/prod-config.ts derives from BACKEND_URL;
# the default here only covers a bare `docker build` of this file.
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN bun run --cwd apps/web build

FROM nginx:1.27-alpine

COPY --from=build /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80 443
