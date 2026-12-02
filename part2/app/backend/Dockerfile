FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
ARG APP_VERSION=v1
ENV PORT=3000 APP_VERSION=$APP_VERSION
EXPOSE 3000
# root ki jagah normal user: security best practice
USER node
CMD ["node", "src/index.js"]
