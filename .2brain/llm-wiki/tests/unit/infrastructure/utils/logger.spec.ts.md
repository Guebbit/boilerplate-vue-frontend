---
source: tests/unit/infrastructure/utils/logger.spec.ts
source_sha256: ff62e44b8b056195d93a58c141a4f0871c96148c541f49ed05ab4f712780dfe5
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-14T12:24:55.993533+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/logger.spec.ts

## Purpose
Unit tests for the console logger at `src/infrastructure/utils/logger.ts`. Because the rest of the app routes its console output through this module, the tests pin its level and scope filtering. Their aim is to stop errors from being silenced and to stop debug noise from reaching a production console.

## Key elements
- `loadLogger(environment)` is a helper. It calls `vi.resetModules()`, stubs each key with `vi.stubEnv`, then dynamically imports a fresh `@/infrastructure/utils/logger`. The logger reads its configuration once at import, so each case needs a fresh import.
- `spies` is a set of `vi.spyOn` mocks (silenced) on `console.debug`, `info`, `warn` and `error`. They are created in `beforeEach` and restored in `afterEach`.
- `describe('scope filtering')` covers `VITE_APP_LOG_SCOPES`:
  - A debug message is emitted only for scopes that were opted into.
  - An empty list, which is the default, drops every scope.
  - `*` enables all scopes.
  - Spaces and trailing commas in the list are tolerated.
  - Output is prefixed as `'[scope]'`, passed as the first console argument.
  - `warn` and `error` are never withheld for being out of scope.
- `describe('level filtering')` covers `VITE_APP_LOG_LEVEL`:
  - Anything below the configured level is dropped (`warn` and `error` levels are tested).
  - With no level set, the default is `debug` when `DEV` is true and `warn` when it is false.
  - Errors are still reported in production.
  - An unrecognised level, such as `'lowd'`, falls back to the environment default instead of silencing output.

## Relationships
`tests/cross-cutting/module-map.spec.ts` is the only graph neighbour. The file content shows no direct interaction with it. The only code it imports is the logger, through the `@/` alias.

## Notes
- Every case stubs `VITE_APP_LOG_LEVEL` explicitly, including the cases about its default. Vite loads the developer's own `.env` into `import.meta.env`, so omitting the variable would test whatever that file contains rather than the fallback. (Cases that assert only on `error`, or only on scope behaviour, may skip it in a few places.)
- `debug` and `info` take a scope as their first argument (`logger.debug('router', 'msg')`). `warn` and `error` take only the message.
- `DEV` is stubbed to simulate development and production defaults.
