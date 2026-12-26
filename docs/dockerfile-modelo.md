# Dockerfile-modelo Next.js + Bun

Modelo para copiar nos apps Next (BI-06). Referências: Bun [Next.js](https://github.com/oven-sh/bun/blob/main/docs/guides/ecosystem/nextjs.mdx) e [Docker](https://github.com/oven-sh/bun/blob/main/docs/guides/ecosystem/docker.mdx).

1. **Uma base só.** `oven/bun:${BUN_VERSION}-alpine` em todos os estágios (build e runtime iguais, então `sharp` e SWC casam). `ARG BUN_VERSION=` no topo tem de ser igual a `.bun-version`; o CI confere e o build passa `--build-arg BUN_VERSION="$(cat .bun-version)"`.
2. **`deps`.** Copia só `package.json` e `bun.lock` e roda `bun install --frozen-lockfile` com `--mount=type=cache,target=/root/.bun/install/cache`. Código muda, a camada fica; lockfile muda, o cache do Bun evita baixar tudo de novo.
3. **`verify`.** Typecheck, lint e testes (`bun run typecheck` (que roda `next typegen` antes do `tsc`), `bun run lint`, `bun run test`). Não é ancestral do runtime: fica fora da imagem e das camadas dela. O CI roda `docker build --target verify`.
4. **`build`.** `bun --bun next build` (o `--bun` faz o CLI do Next rodar no Bun; o bundler, Turbopack, é o mesmo). Cache em `--mount=type=cache,target=/app/.next/cache`. As variáveis públicas entram como `ARG` aqui, não no runtime.
5. **`runtime` (último estágio, o padrão).** Copia `.next/standalone`, `.next/static` e `public` com `--chown=bun:bun`, `USER bun`, `CMD ["bun", "--bun", "server.js"]`. Sem `node_modules` de desenvolvimento e sem código de teste. O Next exige `output: "standalone"` no `next.config`.
6. **`HEALTHCHECK`.** `wget --spider` na porta da app (o `wget` vem no Alpine). O compose pode repetir o teste; o de produção já faz.
7. **Para copiar.** Troque só o que é do app: `ARG`/`ENV` públicos do estágio `build`, `EXPOSE`/`PORT`, e o comando de teste do `verify`. Se o app tiver pasta `public/` e `.next/static` (todos têm), nada mais muda.
8. **CI.** `.forgejo/workflows/ci.yml` (Actions da Forja, na KVM 8): confere a versão, constrói `--target verify` e depois a imagem final. Copie o arquivo junto com o Dockerfile.
9. **Compose/produção.** Usuário `bun` é uid/gid 1000, igual ao `node`; `read_only`, `tmpfs` em `/app/.next/cache` e `cap_drop: ALL` continuam valendo sem mudança.
10. **Lockfile.** Só `bun.lock`. Sem `package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock` na pasta, ou o app não é candidato.
11. **Ignorar no build.** `.dockerignore` com `.git`, `node_modules`, `.next`, `.env*`, testes e2e.
12. **Se o Bun falhar no runtime** (ex.: módulo nativo que o Bun não carrega): troque só a última base por `node:22-alpine` e o `CMD` por `["node", "server.js"]`, com `USER node`, e registre o motivo no próprio Dockerfile. Build e `verify` continuam em Bun.
13. **Build local.** `docker build --build-arg BUN_VERSION="$(cat .bun-version)" -t app:teste .` na KVM 8 (o PC tem 8 GB).
14. **Subir a versão do Bun.** Mudar `.bun-version` e o `ARG` no mesmo commit; o CI reprova se divergirem.
15. **Medidas (site, KVM 4, 05/12/2026).** Ver a descrição do PR.
16. **`sharp` só na variante musl.** O `bun.lock` precisa ter o campo `"libc"` nas entradas de `@img/sharp-*` (e nos binários `-gnu`/`-musl` do SWC, do Tailwind e do lightningcss). Sem ele o Bun instala as duas variantes em Alpine, o `next build` leva as duas para o `standalone` e a imagem fica ~28 MB maior, com `@img/sharp-libvips-linux-x64` (glibc, 18 MB) sem uso. Um lock gerado por Bun atual já traz o campo; um lock antigo não. Para consertar sem mexer em versões, acrescente o `libc` às entradas existentes. O CI (`verificar.yml`) reprova se a imagem tiver `sharp-linux-*` ou `sharp-libvips-linux-*`.
