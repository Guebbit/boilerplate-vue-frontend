---
source: src/infrastructure/utils/logger.ts
source_sha256: 67bc12a181c78c4f8ce2a9adbd16cbeb251bda7a22dcf66ffad927f076606424
context_sha256: da5dc99fe1d94eb4d902ea1f1754019d6128f193c8d83bc44f9fe99e24f26bf4
generated_at: 2026-12-29T05:54:06.844800+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env vars at module load.

## Key elements
- `LogLevel`: `'error' | 'warn' | 'info' | 'debug'`, derived from an internal `LEVELS` array. Array position is the severity order, most severe first.
- `LogScopes` (interface) and `LogScope` (`keyof LogScopes`): the closed set of areas. Built-in scopes are `router`, `http` and `observability`. Modules add their own by declaration merging on `@/infrastructure/utils/logger.ts`. Because the set is closed, a typo is a compile error.
- `debug(scope, ...parts)` and `info(scope, ...parts)`: scoped output. Each prints only if the level allows it and the scope is enabled. Output is prefixed with `[scope]`.
- `warn(...parts)` and `error(...parts)`: unscoped. They are filtered by level only.
- `logger`: grouped object `{ debug, info, warn, error }` for `logger.debug(...)`-style call sites.
- Internal `resolveLevel()` and `resolveScopes()`: compute the module-level `level` and `scopes` constants once at load.

## Relationships
- Imports `runtimeValue` from `@/infrastructure/runtime-config`. It checks `APP_LOG_LEVEL` and `APP_LOG_SCOPES` there first, then falls back to `import.meta.env.VITE_APP_LOG_LEVEL` and `VITE_APP_LOG_SCOPES`.
- The dependency graph lists many neighbors, including `src/infrastructure/config.ts`, `src/infrastructure/http/idempotency.ts`, `src/i18n/index.ts`, `src/app/guards/locale-choice.ts`, the `use-*-error` / `use-missing-record` utilities, some Vue components, and several `scripts/` files. Their source isn't shown here. Presumably they use this module as their console boundary, but this page can't confirm how.

## Notes
- **Level resolution:** the level comes from `VITE_APP_LOG_LEVEL`, which mirrors the backend's `NODE_LOG_LEVEL` ladder. An unset or unrecognised value falls back to `debug` in dev and `warn` in production. It never silences everything.
- **Scope resolution:** `VITE_APP_LOG_SCOPES` is a comma-separated list, or `*` for all areas. The default is empty, which means no scoped output. Entries are trimmed and empty ones dropped, so trailing commas and stray spaces are harmless.
- **Unscoped levels:** scopes filter only `debug` and `info`. A `warn` or `error` is never withheld because of its area.
- **Production:** `error` still reaches the console, where Faro's `getWebInstrumentations()` captures it. This keeps the logger independent of the observability store.
- **Load-time config:** level and scopes are fixed at import, so changing the env vars at runtime has no effect.
- **Lint exemptions:** each console call carries an `eslint-disable-next-line no-console` comment.
