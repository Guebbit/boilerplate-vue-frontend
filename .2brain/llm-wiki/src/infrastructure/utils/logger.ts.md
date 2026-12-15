---
source: src/infrastructure/utils/logger.ts
generated_at: 2026-12-14T10:02:32.032177+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are resolved once at module load, not per call.

## Key elements
- `LogLevel`: `'error' | 'warn' | 'info' | 'debug'`, derived from the internal `LEVELS` array, where position is severity (most severe first).
- `LogScopes` / `LogScope`: an interface of allowed areas (`router`, `http`, `observability`) and its key union. Modules add their own scope by declaration merging on the `@/infrastructure/utils/logger.ts` module specifier (the path alias for this file). A closed set means a typo is a compile error.
- `resolveLevel()`: reads `APP_LOG_LEVEL` via `runtimeValue` (from `@/infrastructure/runtime-config`), falling back to `import.meta.env.VITE_APP_LOG_LEVEL`. An unrecognised or missing value falls back to `debug` in dev and `warn` in production.
- `resolveScopes()`: reads `APP_LOG_SCOPES` the same way. It parses a comma-separated list into a `Set`, trimming entries and dropping empty ones. Empty or unset means no scoped output.
- `debug(scope, ...parts)` and `info(scope, ...parts)`: emit `console.debug`/`console.info` prefixed with `[scope]`. They require both the level to be met and the scope to be enabled (or `*`).
- `warn(...parts)` and `error(...parts)`: emit `console.warn`/`console.error` if the level allows. They take no scope and are never scope-filtered.
- `logger`: grouped object `{ debug, info, warn, error }`, for `logger.debug(...)` style call sites.

## Relationships
The listed neighbors are the files in the dependency graph linked to this module, and they are presumably its consumers (the page is derived from the graph, not from their source). Within the visible content, the only dependency this file itself declares is `@/infrastructure/runtime-config`, which supplies `runtimeValue` for the env settings. No neighbor's code is shown, so their specific usage isn't described here.

## Notes
- Because the level and scopes are read at module load, changing them requires a reload.
- Scopes filter `debug`/`info` only. A `warn` or `error` is never withheld for an area nobody opted into.
- In production `error` still reaches the console, because Faro's `getWebInstrumentations()` captures console errors. This keeps the logger independent of the observability store, and failures before Faro initialises still leave a trace.
- Defaults: `debug` level in dev, `warn` in production. With no scopes configured, `debug` and `info` output nothing, even at `debug` level.
- Each `console` call carries an `eslint-disable-next-line no-console` comment, since this module is the single console boundary.
