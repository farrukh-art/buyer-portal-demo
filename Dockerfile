FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm test && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production DB_FILE=/data/buyer.sqlite
RUN mkdir /data && chown node /data
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY backend ./backend
COPY order.json invoice-demo.pdf package.json ./
USER node
EXPOSE 8080
CMD ["node","backend/server.mjs"]
