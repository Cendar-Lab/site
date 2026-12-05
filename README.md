# Cendar Lab - site

Source code of [cendarlab.com](https://cendarlab.com), Cendar Lab's public site:
marketing and engineering portfolio, blog, resume and lead intake.

## Stack

- **Next.js 16** (App Router) + **React 19**
- **Bun 1.4** for scripts, tests and container builds
- **PostgreSQL** via **Drizzle ORM** (leads, CRM, analytics)
- **Tailwind CSS 4**
- **Playwright** (e2e) and bun test (unit/integration)

## Run locally

```sh
bun install
bun dev        # needs DATABASE_URL pointing to a Postgres instance
bun test
bun run typecheck
```

## AEO checker

At `/tools/aeo-checker`, **Try an example** scores one of three built-in snapshots. **Analyze my HTML** starts with an empty draft and scores pasted markup locally. Switching modes preserves the draft. The reference URL labels the Markdown report; it does not trigger a crawl. Without robots.txt, crawler access is not scored. An example cannot be exported as a site badge.

Regression: `tests/aeo-checker-source.spec.ts` covers both modes, exports, URL-only input, draft preservation, and mobile width.

## Deployment

Multi-stage Dockerfile: dependencies are installed with Bun, a verify stage runs
typecheck and tests (build fails if they break), and the final image is a Node
standalone server. In production it runs hardened on our own infrastructure:
non-root, cap_drop ALL, memory-limited, behind Caddy with automatic TLS.

## Structure

- app/ - routes (portfolio, services, blog, solutions, resume, lead intake API)
- components/ - UI components
- lib/ - content and domain logic (blog data, AEO analysis, storage)
- db/ - Drizzle schema and SQL migrations
- tests/ - Playwright end-to-end specs
- integration/ - database integration tests

## License

[MIT](LICENSE)
