# Changelog

## [1.0.0] - 2026-11-28

### Added

- NestJS 12 starter on Node.js 26, TypeScript 7 and pnpm 12.
- Typed environment validation with Zod (the app refuses to boot with bad config).
- Request IDs: accepts a safe incoming `x-request-id`, otherwise generates one, and returns it on every response.
- One error shape for every error: `{ code, message, details, requestId }`.
- Liveness and readiness endpoints with `@nestjs/terminus`.
- Structured logging with Pino, Helmet, CORS allow-list, body size limit and global rate limiting.
- Optional Swagger docs, URI versioning (`/v1`), graceful shutdown.
- Docker for development and production, GitHub Actions CI, tagged container release.
- Unit and end-to-end tests with Vitest; oxlint with type-aware rules.
