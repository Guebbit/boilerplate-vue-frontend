---
source: src/infrastructure/utils/logger.ts
source_sha256: 67bc12a181c78c4f8ce2a9adbd16cbeb251bda7a22dcf66ffad927f076606424
context_sha256: 70dced19cd6cd81507fe5d3229576e301c75a58f8ad0e9efeaec29fb1561ac32
generated_at: 2026-12-19T06:09:53.924552+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error everywhere else). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env vars at module load.

## Key elements
- `LogLevel` — `'error' | 'warn' | 'info' | 'debug'`, derived from the internal `LEVELS` array (most severe first, so array position is the ordering).
- `LogScopes` (interface) / `LogScope` (`keyof LogScopes`) — the closed set of areas: `router`, `http`, `observability`. Modules add their own scope through declaration merging on this module (the `declare module` path is the `@/`-aliased path to this file). A typo is a compile error.
- `resolveLevel()` — reads `APP_LOG_LEVEL` via `runtimeValue`, falling back to `VITE_APP_LOG_LEVEL`. An unrecognised or missing value defaults to `debug` in dev and `warn` in production.
- `resolveScopes()` — reads `APP_LOG_SCOPES` via `runtimeValue`, falling back to `VITE_APP_LOG_SCOPES`. It parses a comma-separated list into a `Set`, trimming entries and dropping empty ones. The default is empty.
- `debug(scope, ...parts)` / `info(scope, ...parts)` — emit through `console.debug` / `console.info`, prefixed with `[scope]`. They require both the level to be met and the scope to be enabled (`*` enables all).
- `warn(...parts)` / `error(...parts)` — level-gated only and never scope-filtered.
- `logger` — grouped object `{ debug, info, warn, error }` for `logger.debug(...)`-style call sites.

## Relationships
- Depends on `@/infrastructure/runtime-config` (`runtimeValue`) for runtime overrides of the log level and scopes.
- The listed neighbors (components, route guards, i18n, HTTP idempotency, config, locale overrides, the `use-ambient-error` / `use-blocking-error` composables, and the e2e, Lighthouse and mutation scripts) are linked to it in the dependency graph. The file's content shows only the exports they would consume, and it doesn't show what each one calls.

## Notes
- Level and scopes are resolved once at import, so changing the env vars at runtime has no effect.
- Runtime config (`runtimeValue`) takes precedence over the build-time `import.meta.env` value.
- `warn` and `error` are never withheld for an area nobody opted into.
- In production, `error` still reaches the console on purpose. Faro's `getWebInstrumentations()` captures console errors, so the module needs no dependency on the observability store, and failures before Faro initialises still leave a trace.
- An invalid `VITE_APP_LOG_LEVEL` falls back to the environment default instead of silencing output.
- Each `console.*` call carries an `eslint-disable-next-line no-console` comment.
- The default scope set is empty, so scoped `debug`/`info` output is off unless opted into.
