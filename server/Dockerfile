FROM node:22-alpine
WORKDIR /srv
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY server.js rules.js schema.sql rooms.json ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
