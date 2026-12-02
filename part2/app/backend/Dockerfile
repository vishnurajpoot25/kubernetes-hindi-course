# Stage 1: dependencies install (npm sirf yahan chahiye)
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Stage 2: runtime image, npm/npx hata diye (unke andar ke packages pe CVEs aati hain, app ko chahiye bhi nahi)
FROM node:24-alpine
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
ARG APP_VERSION=v1
ENV PORT=3000 APP_VERSION=$APP_VERSION NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "src/index.js"]
