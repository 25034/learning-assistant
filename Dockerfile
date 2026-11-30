FROM node:24 AS base
WORKDIR /app

FROM base AS server-dev
COPY server/package*.json ./
RUN npm ci
COPY server/ .
EXPOSE 3000
CMD ["npx", "tsx", "watch", "src/index.ts"]

FROM base AS client-dev
COPY client/package*.json ./
RUN npm ci
COPY client/ .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM base AS client-build
COPY client/package*.json ./
RUN npm ci
COPY client/ .
RUN npm run build

FROM base AS server-build
COPY server/package*.json ./
RUN npm ci
COPY server/ .
RUN npm run build

FROM base AS server-deps
COPY backend/package*.json ./
RUN npm ci --omit=dev

FROM node:24-slim AS final
WORKDIR /app
ENV NODE_ENV=production
COPY --from=server-deps /app/node_modules ./node_modules
COPY server/package.json ./
COPY --from=server-build /app/dist ./dist
COPY --from=client-build /app/dist ./public
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
