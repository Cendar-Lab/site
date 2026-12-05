# Dockerfile-modelo Next.js + Bun (E2, 05/12/2026). Explicação em docs/dockerfile-modelo.md.
# Precisa de BuildKit (padrão no Docker >= 23). Alvos: `verify` (CI) e o último estágio, `runtime` (a imagem).
#   docker build --target verify --build-arg BUN_VERSION="$(cat .bun-version)" .
#   docker build --build-arg BUN_VERSION="$(cat .bun-version)" -t cendar/site:<sha> .

# O Dockerfile não lê arquivo dentro do FROM: o padrão abaixo tem de ser igual a .bun-version (o CI confere).
ARG BUN_VERSION=1.4.5

# Base única: build e runtime usam a mesma imagem (musl), então os binários nativos (sharp, swc) casam.
FROM oven/bun:${BUN_VERSION}-alpine AS base
WORKDIR /app

# Dependências: só package.json + bun.lock, para a camada sobreviver a mudança de código.
FROM base AS deps
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --frozen-lockfile

# Verificação (CI): typecheck, lint (oxlint) e testes. Fica FORA da imagem final; nada daqui é copiado para o runtime.
FROM deps AS verify
COPY . .
RUN bun x next typegen && bun run typecheck && bun run lint && bun run test

FROM deps AS build
COPY . .
ARG SITE_URL=https://cendarlab.com
ARG NEXT_PUBLIC_GA_ID=""
ARG GOOGLE_SITE_VERIFICATION=""
ENV SITE_URL=$SITE_URL NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID GOOGLE_SITE_VERIFICATION=$GOOGLE_SITE_VERIFICATION
RUN --mount=type=cache,target=/app/.next/cache bun --bun next build

# Imagem final: saída `standalone` do Next, rodando com Bun, sem node_modules de desenvolvimento.
FROM base AS runtime
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=bun:bun /app/.next/standalone ./
COPY --from=build --chown=bun:bun /app/.next/static ./.next/static
COPY --from=build --chown=bun:bun /app/public ./public
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider "http://127.0.0.1:${PORT}/" || exit 1
CMD ["bun", "--bun", "server.js"]
