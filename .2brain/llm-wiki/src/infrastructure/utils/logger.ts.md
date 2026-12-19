---
source: src/infrastructure/utils/logger.ts
generated_at: 2026-12-19T04:31:51.879637+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/logger.ts

## Purpose
The single module in the app allowed to touch `console` (`no-console` is an error everywhere else). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env vars at module load.

## Key elements
- `LogLevel`: `'error' | 'warn' | 'info' | 'debug'`, derived from the internal `LEVELS` array, where array position is the severity order (most severe first).
- `LogScopes` (interface) / `LogScope`: the closed set of areas (`router`, `http`, `observability`). A module can add its own scope by declaration merging on the `@/infrastructure/utils/logger.ts` module specifier. Because the set is closed, a typo is a compile error.
- `resolveLevel()`: reads `APP_LOG_LEVEL` via `runtimeValue`, falling back to `import.meta.env.VITE_APP_LOG_LEVEL`. An unrecognised or missing value falls back to `debug` in dev and `warn` in production.
- `resolveScopes()`: parses the comma-separated `APP_LOG_SCOPES` / `VITE_APP_LOG_SCOPES` into a `Set`. It trims entries and drops empty ones. Unset means no scoped output.
- `debug(scope, ...parts)` and `info(scope, ...parts)`: emit `console.debug` / `console.info` prefixed with `[scope]`. They require both that the level is met and that the scope is enabled (`*` enables all).
- `warn(...parts)` and `error(...parts)`: emit `console.warn` / `console.error` if the level is met. They take no scope and are never scope-filtered.
- `logger`: grouped object `{ debug, info, warn, error }` for `logger.debug(...)`-style call sites.

## Relationships
- Depends on `@/infrastructure/runtime-config` (`runtimeValue`) for the runtime-overridable `APP_LOG_LEVEL` and `APP_LOG_SCOPES`.
- The graph lists these files as neighbors, so they are related through the dependency graph. The logger file itself shows no direct interaction with them:
  - App code: `src/app/components/AppNavigation.vue`, `src/app/guards/locale-choice.ts`, `src/app/tours/AppTourHost.vue`, `src/i18n/index.ts`
  - Infrastructure: `src/infrastructure/config.ts`, `src/infrastructure/http/idempotency.ts`, `src/infrastructure/locale-overrides.ts`, `use-ambient-error.ts`, `use-blocking-error.ts`
  - Docs and scripts: `docs/.vitepress/theme/MermaidDiagram.vue`, `scripts/e2e/*`, `scripts/lighthouse/*`, `scripts/mutation/ci/cli.ts`
- The built-in scopes `router`, `http` and `observability` correspond to routing, HTTP and observability code.

## Notes
- Level and scopes are resolved once at import, so changing the env after load has no effect.
- Scopes filter only `debug`/`info`. A `warn` or `error` is never withheld for an area nobody opted into.
- In production `error` still reaches the console because Faro's `getWebInstrumentations()` captures console errors. This keeps the logger independent of the observability store, and failures before Faro initialises still leave a trace.
- A bad level value deliberately falls back to the environment default instead of silencing output.
- The module doc says `VITE_APP_LOG_LEVEL` uses the same ladder as the backend's `NODE_LOG_LEVEL`.
