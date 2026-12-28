# Cendar Lab - site

Source code of [cendarlab.com](https://cendarlab.com), Cendar Lab's public site:
marketing and engineering portfolio, blog, resume and lead intake.

This repository is the single source of the site: what runs in production is its `main`.

## Stack

- **Next.js 16** (App Router) + **React 19**
- **Bun** (version in `.bun-version`) installs dependencies, builds (`bun --bun next build`), runs the unit tests
  (`bun test`) and runs the standalone server in the container
- **PostgreSQL** via `Bun.SQL`, the client built into Bun (leads and analytics events)
- **Tailwind CSS 4**
- **oxlint** (`bun run lint`, zero warnings), **Playwright** (e2e, run with `bunx --bun`) and bun test (unit/integration)

## Run locally

```sh
bun install
bun dev                # http://127.0.0.1:3260; set LOCAL_PREVIEW=true to run without a database
bun run typecheck
bun run lint          # oxlint with --deny-warnings (config in .oxlintrc.json)
bun run test           # unit tests (lib/, app/)
bun run test:db        # contact form on a real Postgres; CI runs it on every PR (setup below)
bun run test:e2e       # Playwright; CI runs it on main after each merge (setup below)
```

`test:db` prepares an empty database by itself:

```sh
docker run --rm -d --name cendar-test -p 127.0.0.1:5468:5432 -e POSTGRES_PASSWORD=test -e POSTGRES_DB=cendar_test postgres:16-alpine
CENDAR_TEST_DATABASE_URL=postgres://cendar_intake_test:test@127.0.0.1:5468/cendar_test bun run test:db
docker stop cendar-test
```

`navegador.yml` runs `test:e2e` on `main` after each merge, in the `navegador` stage of the `Dockerfile` (Chromium, synthetic
Analytics ID). It does not block the PR: check that it is green before publishing. Same run on the server:

```sh
docker build --progress=plain --target navegador --output type=cacheonly .
```

Environment variables read by the app: `DATABASE_URL`, `LOCAL_PREVIEW`, `LOCAL_DATA_DIR`, `SITE_URL`,
`NEXT_PUBLIC_GA_ID`, `GOOGLE_SITE_VERIFICATION`.

## Deployment

Multi-stage `Dockerfile` on `oven/bun:<.bun-version>-alpine`: dependencies are installed with Bun (BuildKit cache
mount), `bun --bun next build` produces the standalone output, and the final image runs it with Bun as the
non-root `bun` user. The `verify` stage (typecheck and tests) is **not** part of the image: CI runs it with
`docker build --target verify` (see `.forgejo/workflows/ci.yml`). The model is explained in
[docs/dockerfile-modelo.md](docs/dockerfile-modelo.md). In production the container runs hardened
(non-root, `cap_drop ALL`, read-only, memory-limited) behind Caddy with automatic TLS.

The image is built on the KVM 8 from this repository by `harness/site/site.sh construir [ref]` and started
by `harness/site/site.sh ligar` in [Cendar-Lab/cendar](https://github.com/Cendar-Lab/cendar). Each pull request gets
a preview at `*.previa.cendarlab.com`.

## Where the code lives

The source of truth is `git.cendarlab.com` (Forgejo, private). Pull requests are opened and merged there; CI is the
`ci-kvm4` status. This GitHub repository is a public mirror: Forgejo pushes `main` here after every merge.

## Structure

- app/ - routes (portfolio, services, solutions, blog, tools, resume) and APIs (`contact`, `events`, `badge/aeo`)
- components/ - UI components
- lib/ - content and domain logic (blog data in `blog-content/`, AEO analysis, storage); unit tests sit beside the code
- db/ - SQL migrations (`001` to `004`, already applied in production)
- public/ - static files: images, 3D model, resume PDFs, downloads, `ai-catalog.json`
- scripts/ - `editorial-art.mjs` generates the blog cover images (needs `sharp`); `agente/` rebuilds what the legal agent page shows, in this
  order: `montar-base.ts` (official texts), `rodar.ts` (asks the model), `montar-respostas.ts` (recorded runs + `notas.json` = published answers)
- tests/ - Playwright end-to-end specs
- integration/ - database integration tests

## License

[MIT](LICENSE). STJ themes in `public/agente/temas-stj.json`: CC BY, Superior Tribunal de Justiça, adapted.
