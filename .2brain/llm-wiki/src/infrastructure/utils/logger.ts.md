---
source: src/infrastructure/utils/logger.ts
generated_at: 2026-12-14T08:14:25.677723+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error everywhere else). Every write is gated by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from configuration at module load, not per call.

## Key elements
- `LogLevel`: `'error' | 'warn' | 'info' | 'debug'`, derived from the internal `LEVELS` array, whose order is the severity ordering (most severe first).
- `LogScopes` (interface) / `LogScope`: the closed set of areas (`router`, `http`, `observability`). Modules add their own via declaration merging on this module (`declare module '@/infrastructure/utils/logger.ts'`). A typo in a scope name is a compile error.
- `debug(scope, ...parts)` / `info(scope, ...parts)`: emit via `console.debug` / `console.info`, prefixed with `[scope]`. They require both the level ceiling to allow them and the scope to be enabled.
- `warn(...parts)` / `error(...parts)`: emit via `console.warn` / `console.error`. They are checked against the level ceiling only and are never scope-filtered.
- `logger`: grouped object `{ debug, info, warn, error }` for `logger.debug(...)`-style call sites.
- Internal `resolveLevel` / `resolveScopes`: compute the `level` and `scopes` constants at load. Unexported.

## Relationships
- Imports `runtimeValue` from `@/infrastructure/runtime-config`. That is how `APP_LOG_LEVEL` and `APP_LOG_SCOPES` are read, and they take precedence over the build-time `VITE_APP_LOG_*` environment values.
- The listed neighbors (such as `src/infrastructure/http/idempotency.ts`, `src/i18n/index.ts`, `src/app/guards/locale-choice.ts`, the `use-*-error` / `use-missing-record` utilities, and the scripts and docs theme files) are connected through the dependency graph. The logger itself imports nothing from them, so they are presumably consumers of its exports. Only the `http`, `router` and `observability` scope names are defined here.

## Notes
- **Level config:** `APP_LOG_LEVEL` / `VITE_APP_LOG_LEVEL` accepts `error|warn|info|debug`. An unrecognised or missing value falls back to `debug` in dev and `warn` in production. It never silences everything.
- **Scope config:** `APP_LOG_SCOPES` / `VITE_APP_LOG_SCOPES` is a comma-separated list, or `*` for all areas. Whitespace and empty entries are ignored. The default is empty, which means no `debug`/`info` output at all.
- **Production:** `error` still reaches the console because Faro's `getWebInstrumentations()` captures console errors. This keeps the logger independent of the observability store and still leaves a trace if a failure occurs before Faro initialises.
- **Load-time resolution:** changing the env values after the module loads has no effect.
- **Linting:** each console call carries an `eslint-disable-next-line no-console` comment, because this file is the intended console boundary.
