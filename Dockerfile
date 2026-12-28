# syntax=docker/dockerfile:1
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
RUN bun run typecheck && bun run lint && bun run test

FROM deps AS build
COPY . .
ARG SITE_URL=https://cendarlab.com
ARG NEXT_PUBLIC_GA_ID=""
ARG GOOGLE_SITE_VERIFICATION=""
ENV SITE_URL=$SITE_URL NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID GOOGLE_SITE_VERIFICATION=$GOOGLE_SITE_VERIFICATION
RUN --mount=type=cache,id=site-next,target=/app/.next/cache bun --bun next build

# Testes de tela (CI): Chromium da imagem do Playwright, na mesma versão do package.json. Fora da imagem final. Compila de novo
# porque o endereço do site entra no build. Sem mudança no contexto, a camada vem do cache e nada roda.
FROM oven/bun:${BUN_VERSION} AS bun-glibc
FROM mcr.microsoft.com/playwright:v1.66.1-noble AS navegador
WORKDIR /app
COPY --from=bun-glibc /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --frozen-lockfile
COPY . .
# Analytics com ID e endereço fictícios: sem eles, os testes de consentimento ficam pulados. Nada sai para o Google.
ENV SITE_URL=http://127.0.0.1:3260 NEXT_TELEMETRY_DISABLED=1 CENDAR_GA_TEST=true NEXT_PUBLIC_GA_ID=G-TESTCENDAR \
    NEXT_PUBLIC_GA_ALLOWED_ORIGIN=http://127.0.0.1:3260 GOOGLE_SITE_VERIFICATION=synthetic-public-verification
RUN --mount=type=cache,id=site-next-navegador,target=/app/.next/cache bun --bun next build
RUN cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/ && bun x --bun playwright test --reporter=list --retries=1 --workers=2 --timeout=90000

# Imagem final: saída `standalone` do Next, rodando com Bun, sem node_modules de desenvolvimento.
FROM base AS runtime
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
# Separe as dependências rastreadas pelo Next do código que muda a cada versão.
COPY --link --from=build --chown=1000:1000 /app/.next/standalone/node_modules ./node_modules
COPY --link --from=build --chown=1000:1000 --exclude=node_modules --exclude=public --exclude=.next/static /app/.next/standalone ./
COPY --link --from=build --chown=1000:1000 /app/.next/static ./.next/static
COPY --link --from=build --chown=1000:1000 /app/public ./public
USER bun
RUN --network=none test "$(id -u)" = 1000 && test -s server.js && test -d .next/static \
    && test -s node_modules/next/package.json && test ! -e node_modules/typescript \
    && test ! -e .git && test ! -e .env && test ! -e .env.production
# Mesmo critério no CI e na imagem da main. Valide o conteúdo como usuário do runtime.
RUN --network=none <<'SH'
set -eu
cd node_modules/@img
ls -1 | grep -q '^sharp-linuxmusl-' || { echo 'faltou a variante musl do sharp' >&2; exit 1; }
if ls -1 | grep -Eq '^sharp(-libvips)?-linux-'; then
  echo 'variante glibc do sharp na imagem Alpine: confira os campos libc do bun.lock' >&2
  exit 1
fi
SH
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider "http://127.0.0.1:${PORT}/" || exit 1
CMD ["bun", "--bun", "server.js"]
