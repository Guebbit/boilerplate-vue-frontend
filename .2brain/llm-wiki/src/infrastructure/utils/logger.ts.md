---
source: src/infrastructure/utils/logger.ts
source_sha256: 67bc12a181c78c4f8ce2a9adbd16cbeb251bda7a22dcf66ffad927f076606424
context_sha256: 70dced19cd6cd81507fe5d3229576e301c75a58f8ad0e9efeaec29fb1561ac32
generated_at: 2026-12-24T04:17:45.979775+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). It gates every write by a severity ceiling and, for the quieter levels, an opt-in scope set. Both are read once from config at module load.

## Key elements
- `LogLevel`: union `'error' | 'warn' | 'info' | 'debug'`, derived from an internal `LEVELS` array ordered most severe first.
- `LogScopes` / `LogScope`: `LogScopes` is an interface of allowed areas (`router`, `http`, `observability`). `LogScope` is its `keyof`, so a typo is a compile error. Modules can add scopes by declaration merging on this module (`declare module` with the module's own path alias).
- `resolveLevel()`: reads `APP_LOG_LEVEL` through `runtimeValue`, falling back to `VITE_APP_LOG_LEVEL`. An unrecognised value falls back to `debug` in dev and `warn` in production.
- `resolveScopes()`: reads `APP_LOG_SCOPES` the same way (runtime value first, then `VITE_APP_LOG_SCOPES`). It parses a comma-separated list into a `Set`, trimming entries and dropping empty ones. The default is an empty set.
- `debug(scope, ...parts)` and `info(scope, ...parts)`: need both the level to be met and the scope to be enabled (`*` enables all). Output is prefixed with `[scope]`.
- `warn(...parts)` and `error(...parts)`: gated by level only and never scope-filtered.
- `logger`: grouped object `{ debug, info, warn, error }`, for `logger.debug(...)` call style.

## Relationships
- Imports `runtimeValue` from `@/infrastructure/runtime-config` to read the level and scope settings.
- The graph lists many consumers: router and guard code (`src/app/guards/locale-choice.ts`, `src/app/components/AppNavigation.vue`, `src/app/tours/AppTourHost.vue`), `src/i18n/index.ts`, `src/infrastructure/config.ts`, `src/infrastructure/http/idempotency.ts`, `src/infrastructure/locale-overrides.ts`, the error composables (`use-ambient-error.ts`, `use-blocking-error.ts`), docs (`MermaidDiagram.vue`) and scripts (`scripts/e2e/*`, `scripts/lighthouse/*`, `scripts/mutation/ci/cli.ts`). They route console output through this module rather than calling `console` directly.

## Notes
- Level and scopes are resolved once at import. Changing the env vars later has no effect.
- `warn` and `error` are never withheld for an area nobody opted into.
- In production, `error` still reaches the console because Faro's `getWebInstrumentations()` captures console errors. This keeps the logger independent of the observability store, and errors raised before Faro initialises still leave a trace.
- Defaults: `debug` level in development, `warn` in production. With no scopes configured, `debug` and `info` produce no output at all.
- Each `console` call carries an `eslint-disable-next-line no-console` comment, marking this file as the one console boundary.
