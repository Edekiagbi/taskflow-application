FROM node:20-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

FROM node:20-alpine AS production

# The production image only runs `node`, so drop the package managers that ship
# inside node:20-alpine (npm, yarn, corepack). Trivy flags their bundled
# dependencies (tar, cross-spawn, glob, minimatch, brace-expansion, pacote,
# sigstore, ip-address) as HIGH/CRITICAL, and they cannot be patched from this
# project's package.json because they belong to the base image.
# Also patch the Alpine OS packages (busybox, openssl, musl, zlib) up to the
# fixed versions currently published in the alpine repositories.
RUN apk upgrade --no-cache \
  && rm -rf /usr/local/lib/node_modules/npm \
            /usr/local/lib/node_modules/corepack \
            /opt/yarn-* \
            /usr/local/bin/npm \
            /usr/local/bin/npx \
            /usr/local/bin/yarn \
            /usr/local/bin/yarnpkg \
            /usr/local/bin/corepack

WORKDIR /app
ENV NODE_ENV=production
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node src ./src
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
