FROM oven/bun:1-slim

# The API runs from source under Bun, as the container's main process. Nothing
# here compiles: passwords go through Bun.password, so there is no native addon
# and no build toolchain in the image.

WORKDIR /app

COPY bun.lock package.json tsconfig.json ./
COPY apps apps
COPY libs libs
COPY scripts scripts

# Runtime dependencies only: linting, typechecking and the web toolchain are not
# part of a running API.
RUN bun install --frozen-lockfile --production

COPY docker/api/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 5200

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
