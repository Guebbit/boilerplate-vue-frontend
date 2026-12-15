---
source: tests/unit/infrastructure/runtime-config.spec.ts
generated_at: 2026-12-14T12:22:54.261253+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They check how the app reads runtime configuration that a container injects into `globalThis.__APP_CONFIG` (the `config.js` mechanism).

## Key elements
- **`afterEach` cleanup**: deletes `globalThis.__APP_CONFIG` after every test, so tests don't leak state into each other.
- **`describe('runtimeValue')`** covers these cases:
  - It returns `undefined` when `config.js` was never loaded (dev, unit tests, vite preview).
  - It returns the value the container set, for example `API_URL`.
  - It trims surrounding whitespace, so `'  My Shop  '` becomes `'My Shop'`.
  - It treats a blank or whitespace-only string as unset (`undefined`), never as an empty override.
  - It returns `undefined` for a key that was never set, even when other keys are present.
- **`describe('readToursEnabled')`** covers these cases:
  - It returns `true` by default.
  - It returns `false` when `TOURS_ENABLED` is `'false'`.
  - It returns `true` for any other value, such as `'true'`.

## Relationships
The dependency graph lists no neighbors for this file. It imports the module under test, `@/infrastructure/runtime-config.ts`, but that module is not a graph neighbor. The tests don't mock anything. They set `globalThis.__APP_CONFIG` directly.

## Notes
- Tests set `__APP_CONFIG` through a cast to `{ __APP_CONFIG?: object }` on `globalThis`.
- Only the exact string `'false'` disables tours.
- Keys used in the tests include `API_URL`, `APP_NAME`, `LOCALE_APP` and `TOURS_ENABLED`.
