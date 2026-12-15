---
source: src/infrastructure/utils/logger.ts
generated_at: 2026-12-15T05:20:17.247993+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error everywhere else). It gates every write by a severity ceiling and, for `debug`/`info`, by an opt-in scope set. Both are read once from env vars at module load.

## Key elements
- `LogLevel`: `'error' | 'warn' | 'info' | 'debug'`, derived from the internal `LEVELS` array, where array position is the severity order.
- `LogScopes` / `LogScope`: an interface of allowed areas (`router`, `http`, `observability`). `LogScope` is `keyof LogScopes`, so a typo is a compile error. Modules add their own scopes by declaration merging on this module (`declare module '@/infrastructure/utils/logger.ts'`, the module specifier used in the file's own doc comment).
- `resolveLevel()`: reads `APP_LOG_LEVEL` via `runtimeValue`, falling back to `VITE_APP_LOG_LEVEL`. An unrecognised or missing value falls back to `debug` in dev and `warn` in production.
- `resolveScopes()`: reads `APP_LOG_SCOPES` via `runtimeValue`, falling back to `VITE_APP_LOG_SCOPES`. It parses a comma-separated list into a `Set` and ignores blanks. The default is an empty set.
- `debug(scope, ...parts)` and `info(scope, ...parts)`: emit only if the level allows it and the scope is enabled (or `*` is set). Output is prefixed with `[scope]`.
- `warn(...parts)` and `error(...parts)`: only level-gated, with no scope argument and no scope filtering.
- `logger`: grouped object `{ debug, info, warn, error }` for `logger.debug(...)`-style call sites.

## Relationships
- Imports `runtimeValue` from `@/infrastructure/runtime-config` to read the level and scope settings.
- The listed neighbors (config, HTTP idempotency, locale overrides, i18n, the router guard `locale-choice.ts`, the `use-*-error` composables, Vue components, and the e2e/lighthouse scripts) are in this file's dependency graph. The file content doesn't show which of them import it or how.

## Notes
- Level and scopes are resolved once at module load, so changing env values requires a reload.
- Scopes never suppress `warn` or `error`.
- In production, `error` still reaches the console by design. Faro's `getWebInstrumentations()` captures console errors, so this module needs no dependency on the observability store, and failures before Faro initialises still leave a trace.
- The level setting is the same ladder as the backend's `NODE_LOG_LEVEL`.
- Each `console` call carries an `eslint-disable-next-line no-console` comment, as this is the one allowed console boundary.
