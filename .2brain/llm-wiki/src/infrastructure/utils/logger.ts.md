---
source: src/infrastructure/utils/logger.ts
source_sha256: 67bc12a181c78c4f8ce2a9adbd16cbeb251bda7a22dcf66ffad927f076606424
context_sha256: da5dc99fe1d94eb4d902ea1f1754019d6128f193c8d83bc44f9fe99e24f26bf4
generated_at: 2026-12-29T05:09:16.698468+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). Every write is gated by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env/runtime config at module load.

## Key elements
- `LogLevel`: `'error' | 'warn' | 'info' | 'debug'`, derived from the internal `LEVELS` array, where array position is the severity order.
- `LogScopes` (interface) and `LogScope` (`keyof LogScopes`): the closed set of areas, initially `router`, `http` and `observability`. Other modules add their own scope by declaration merging on `@/infrastructure/utils/logger.ts`.
- `debug(scope, ...parts)` and `info(scope, ...parts)`: gated by both level and scope. They prefix output with `[scope]`.
- `warn(...parts)` and `error(...parts)`: gated by level only and never scope-filtered.
- `logger`: grouped object `{ debug, info, warn, error }` for `logger.debug(...)`-style call sites.
- `resolveLevel()` and `resolveScopes()`: compute the ceiling and the scope set. Both prefer `runtimeValue('APP_LOG_LEVEL')` / `runtimeValue('APP_LOG_SCOPES')` over `import.meta.env.VITE_APP_LOG_*`.

## Relationships
- Imports `runtimeValue` from `@/infrastructure/runtime-config` to read the runtime log settings.
- Of the listed neighbors, only `scripts/*`, `src/app/*`, `src/i18n/index.ts`, `src/infrastructure/config.ts`, `http/idempotency.ts`, `locale-overrides.ts` and the `use-*-error` / `use-missing-record` utilities appear in the dependency graph alongside it. This file's content doesn't show how each one uses it. They are presumably callers of the log functions.

## Notes
- **Level:** `VITE_APP_LOG_LEVEL` defaults to `debug` in dev and `warn` in production. An unrecognised value falls back to that default instead of silencing output.
- **Scopes:** `VITE_APP_LOG_SCOPES` is a comma-separated list or `*`. It defaults to empty, which means no `debug`/`info` output. Whitespace and trailing commas are tolerated.
- **Load-time resolution:** changing the env or runtime values after module load has no effect.
- **Production errors:** `error` still reaches the console in production, where Faro's `getWebInstrumentations()` captures it. This keeps the logger independent of the observability store.
- **Scope typos:** the scope type is closed, so a typo is a compile error and not a silently dropped message.
