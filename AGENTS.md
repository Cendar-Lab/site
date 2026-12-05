# site

Código de cendarlab.com (Next.js 16, Bun, Postgres). Este repo é a fonte única do site: a `main` é o que vai ao ar.

## Rodar
`bun install`, `bun run typecheck`, `bun run test` (unitários). Antes do PR, o alvo de verificação do Dockerfile:
`docker build --target verify .` (na KVM 4, não no PC). E2E e testes com banco: ver README.

## Produção
A imagem é construída na KVM 4 por `harness/site/site.sh construir` (repo `Cendar-Lab/cendar`), que baixa a `main` daqui.
Cada PR tem prévia em `*.previa.cendarlab.com`. Deploy e banco pedem o titular.

## Não mexer
- `db/001` a `db/004`: já aplicados em produção; mudança de banco é migração nova.
- `public/moises-costa-*.pdf`, `public/ai-catalog.json`, `public/downloads/*`, `llms.txt`: URLs indexadas e citadas no blog.
- Sem segredo no repo: `DATABASE_URL` vem do cofre. Nada de `.env` no git.

## Git
Branch `<tipo>/<assunto>` a partir da `main`, PR em rascunho no primeiro commit; o robô `prs-em-dia` mescla.
Padrão geral: `factory/agentes/padrao-trabalho.md`.
