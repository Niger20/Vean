FROM node:22-slim AS app-build
WORKDIR /app
COPY app/package*.json ./
RUN npm ci
COPY app/ ./
RUN npm run build

FROM node:22-slim AS api-build
WORKDIR /api
COPY api/package*.json ./
RUN npm ci
COPY api/ ./
RUN npx prisma generate
RUN npm run build

FROM node:22-slim
WORKDIR /api
ENV NODE_ENV=production
COPY api/package*.json ./
RUN npm ci --omit=dev
COPY --from=api-build /api/dist ./dist
COPY --from=api-build /api/node_modules/.prisma ./node_modules/.prisma
COPY --from=api-build /api/prisma ./prisma
COPY --from=api-build /api/prisma.config.ts ./prisma.config.ts
COPY --from=app-build /app/dist ./public

EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/app.js"]
