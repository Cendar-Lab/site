# site

Código de cendarlab.com (Next.js 16, Bun, Postgres). Este repo é a fonte única do site: a `main` é o que vai ao ar.

## Rodar
`bun install`, `bun run typecheck`, `bun run lint` (oxlint, zero avisos), `bun run test` (unitários). Em todo PR o CI roda os três, o contato
gravado num Postgres (`test:db`) e a imagem, e só mescla no verde: não precisa repetir antes. Os testes de tela rodam na `main` depois da
mescla (`navegador.yml`): antes de publicar, confira se o commit está verde. Subir o Bun: `.bun-version` e o `ARG BUN_VERSION` do Dockerfile no mesmo commit.

## Produção
A imagem (base `oven/bun`, runtime em Bun) é construída na KVM 8 a partir da `main` daqui por `site.sh construir` e ligada por
`harness/site/site.sh ligar` (repo `Cendar-Lab/cendar`). Modelo do Dockerfile: `docs/dockerfile-modelo.md`.
Cada PR tem prévia em `*.previa.cendarlab.com`. Deploy e banco pedem o titular.

## Não mexer
- `db/001` a `db/005`: já aplicados em produção; mudança de banco é migração nova.
- `public/moises-costa-*.pdf`, `public/ai-catalog.json`, `public/downloads/*`, `llms.txt`: URLs indexadas e citadas no blog.
- Sem segredo no repo: `DATABASE_URL` vem do cofre. Nada de `.env` no git.

## Git
Branch `<tipo>/<assunto>` a partir da `main`, PR com `msc-pr criar`; a Forja mescla sozinha quando o CI (`.forgejo/workflows/ci.yml`) fica verde. A fonte é o Forgejo (`origin` = `git.cendarlab.com`, onde o PR é aberto, rascunho = título com prefixo `WIP:`); o remoto `github` é só a vitrine pública, que o Forgejo atualiza depois de cada mescla na `main`.
Padrão geral: já está nas instruções globais do agente.
