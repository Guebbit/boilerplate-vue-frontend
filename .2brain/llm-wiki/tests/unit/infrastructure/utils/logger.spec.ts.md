---
source: tests/unit/infrastructure/utils/logger.spec.ts
source_sha256: ff62e44b8b056195d93a58c141a4f0871c96148c541f49ed05ab4f712780dfe5
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-14T09:09:35.570994+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/logger.spec.ts

## Purpose
Unit tests for the console logger in `src/infrastructure/utils/logger.ts`. Since the rest of the app routes its console output through the logger, a wrong level or scope comparison would either silence an error or ship debug noise to a production console. The tests pin both behaviours.

## Key elements
- `loadLogger(environment)`: calls `vi.resetModules()`, stubs each given key with `vi.stubEnv`, then dynamically imports `@/infrastructure/utils/logger`. This gives each case a fresh module instance.
- `spies`: `vi.spyOn` mocks (no-op implementations) for `console.debug`, `console.info`, `console.warn` and `console.error`. They are created in `beforeEach` and restored in `afterEach`.
- `describe('scope filtering')`: covers the `VITE_APP_LOG_SCOPES` behaviour.
  - A debug message is emitted only for a scope that was opted into.
  - An empty list drops every scope, which is the default.
  - `*` enables all scopes.
  - Spaces and trailing commas in the list are tolerated.
  - Output is prefixed with `[scope]`, so a call is logged as `('[router]', 'navigating')`.
  - `warn` and `error` are never withheld for being out of scope.
- `describe('level filtering')`: covers the `VITE_APP_LOG_LEVEL` behaviour.
  - Anything below the configured level is dropped, checked with `warn` and `error`.
  - With an empty level, `DEV: true` defaults to debug.
  - With an empty level, `DEV: false` defaults to warn.
  - Errors are still reported in production.
  - An unrecognised level such as `'lowd'` falls back to the environment default rather than to silence.

## Relationships
The only graph neighbor is `tests/cross-cutting/module-map.spec.ts`. The file content shows no direct import or interaction with it. The only module this spec imports is `@/infrastructure/utils/logger`, the module under test.

## Notes
- The logger reads its configuration once, at import. Re-importing after `vi.resetModules()` is how each case gets different settings, and it is also the property under test.
- Every case stubs `VITE_APP_LOG_LEVEL` explicitly, including the default-level cases. Vite loads the developer's own `.env` into `import.meta.env`, so omitting the variable would test whatever is in that file instead of the fallback. Some scope-filtering and production-error cases set only the scope variable, or only the level.
- The suite uses `.then()` chains on the dynamic import instead of `async`/`await`.
- The production-error test comment mentions Faro as the destination for shipped errors. This is a comment only, and the test does not exercise Faro.
