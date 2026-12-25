FROM node:24-alpine AS assets
WORKDIR /srv
COPY dist/ ./
COPY deploy/compress.mjs /tmp/compress.mjs
RUN node /tmp/compress.mjs

FROM caddy:2-alpine
COPY --from=assets /srv /srv
COPY deploy/static.caddy /etc/caddy/Caddyfile
