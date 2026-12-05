FROM oven/bun:1.4.2-alpine AS dependencies
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Falha o build se typecheck ou testes quebrarem; construir com --target verify antes da imagem final.
FROM dependencies AS verify
COPY . .
RUN bunx next typegen && bun run typecheck && bun run test

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
ARG SITE_URL=https://cendarlab.com
ARG NEXT_PUBLIC_GA_ID=""
ARG GOOGLE_SITE_VERIFICATION=""
ENV SITE_URL=$SITE_URL NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID GOOGLE_SITE_VERIFICATION=$GOOGLE_SITE_VERIFICATION
RUN node node_modules/next/dist/bin/next build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
