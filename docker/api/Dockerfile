FROM node:24-slim

# The apps run under Bun and are supervised by pm2. Build tools are for native
# modules (bcrypt) that ship no prebuilt binary for Node 24 and compile on install.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates curl unzip python3 make g++ \
    && rm -rf /var/lib/apt/lists/* \
    && curl -fsSL https://bun.sh/install | bash \
    && npm install -g pm2

ENV PATH="/root/.bun/bin:${PATH}"

WORKDIR /app

COPY bun.lock package.json tsconfig.json ./
COPY apps apps
COPY libs libs
COPY scripts scripts

RUN bun install --frozen-lockfile

COPY docker/api/ecosystem.config.cjs /app/docker/api/ecosystem.config.cjs
COPY docker/api/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 5200

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
