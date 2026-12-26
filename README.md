# Salnor Kit Lite

**A clean, modern NestJS 12 starter — free and MIT-licensed.**
Node.js 26 · NestJS 12 · TypeScript 7 · pnpm 12 · Vitest · oxlint · Docker

[![CI](https://github.com/salnor/salnor-kit-lite/actions/workflows/ci.yml/badge.svg)](https://github.com/salnor/salnor-kit-lite/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Most NestJS starters stop at "hello world". Salnor Kit Lite gives you the boring production basics, done properly, so your first commit is already a solid API skeleton.

## What's inside

- **Typed config** — environment variables validated with Zod at boot. Bad config fails fast, not at 3 a.m.
- **Request IDs** — every response carries `x-request-id`; a safe incoming ID is reused, otherwise one is generated.
- **One error shape** — every error returns `{ code, message, details, requestId }`.
- **Health checks** — `GET /v1/health` (liveness) and `GET /v1/health/ready` (readiness, add your own checks).
- **Security defaults** — Helmet, CORS allow-list, body size limit, global rate limiting.
- **Operations** — Pino structured logs, graceful shutdown, URI versioning, optional Swagger at `/docs`.
- **Tooling** — Vitest (unit + e2e), oxlint with type-aware rules, Prettier, GitHub Actions CI, Dependabot.
- **Docker** — dev compose and a small, non-root production image with a health check.

## Quick start

Create a new API without Git:

```bash
npx create-salnor-app my-api
```

Then run `cd my-api && pnpm install && pnpm dev`.

Or clone the template directly:

```bash
git clone https://github.com/salnor/salnor-kit-lite.git my-api
cd my-api
cp .env.example .env
pnpm install
pnpm dev
```

Open `http://localhost:3000/v1` and `http://localhost:3000/docs`.

With Docker: `cp .env.example .env && pnpm docker:dev`.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start with watch mode |
| `pnpm lint` / `pnpm typecheck` | oxlint and TypeScript checks |
| `pnpm test` / `pnpm test:e2e` | Unit and end-to-end tests |
| `pnpm build` / `pnpm start:prod` | Build and run the compiled app |

## Project structure

```text
src/
  common/     request IDs, error filter, response interceptor, validation pipe
  config/     typed environment and product identity
  modules/    health (add your modules here)
test/         end-to-end tests
docker/       production Dockerfile
```

## Lite vs Salnor Kit

Lite is the foundation. [**Salnor Kit**](https://salnor.dev/kit) is the full, tested API starter built on top of it.

| | Lite (free) | [Salnor Kit](https://salnor.dev/kit) |
| --- | :---: | :---: |
| NestJS 12, Node 26, TypeScript 7, pnpm 12 | ✅ | ✅ |
| Typed config, request IDs, one error shape | ✅ | ✅ |
| Health checks, Pino, Helmet, rate limiting | ✅ | ✅ |
| Docker, CI, Vitest, oxlint | ✅ | ✅ |
| PostgreSQL + Prisma 7 behind repositories (documented Prisma 8 path) | — | ✅ |
| Auth: register, login, refresh-token rotation with reuse detection | — | ✅ |
| Email verification, password reset, account lockout | — | ✅ |
| Sessions, "log out everywhere", audit log | — | ✅ |
| Roles and permissions guards, user administration | — | ✅ |
| E2E auth tests against a real PostgreSQL | — | ✅ |
| Production compose, security checklist, deployment docs | — | ✅ |

| Security | Lite | Salnor Kit |
| --- | :---: | :---: |
| Explicit trusted-proxy configuration | ✅ | ✅ |
| Auth rate limits and account lockout | — | ✅ |
| Argon2id password hashing | — | ✅ |
| Race-safe refresh rotation and reuse detection | — | ✅ |
| Placeholder secret rejection | — | ✅ |
| Auth and user-administration audit events | — | ✅ |

## More from Salnor

- [Salnor Kit](https://salnor.dev/kit/) — a NestJS API starter.
- [create-salnor-app](https://github.com/salnor/create-salnor-app) — a CLI for starting a Salnor project.
- [Salnor Notes](https://salnor.dev/ar/blog/) — technical writing in Arabic.
- Salnor Fill — a Chrome extension for repetitive forms, coming soon.

## Contributing

If this starter helped, consider starring the [repository](https://github.com/salnor/salnor-kit-lite).

Issues and pull requests are welcome. Please run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e` before opening a PR.

## License

[MIT](LICENSE) © 2026 Salnor Tech · [salnor.dev](https://salnor.dev)
