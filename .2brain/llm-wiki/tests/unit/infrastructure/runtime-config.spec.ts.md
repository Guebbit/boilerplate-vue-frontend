---
source: tests/unit/infrastructure/runtime-config.spec.ts
generated_at: 2026-12-19T06:39:47.249207+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They check how the app reads runtime configuration that a container injects through `globalThis.__APP_CONFIG` (the `config.js` mechanism).

## Key elements
- **`afterEach` cleanup**: deletes `globalThis.__APP_CONFIG` after every test, so tests don't affect each other.
- **`describe('runtimeValue')`**:
  - Returns `undefined` when `__APP_CONFIG` was never set (dev, unit tests, vite preview).
  - Returns the value the container set, for example `API_URL`.
  - Trims surrounding whitespace, for example `'  My Shop  '` becomes `'My Shop'`.
  - Treats a blank or whitespace-only string as unset (`undefined`), so it never produces an empty override.
  - Returns `undefined` for a key that isn't set, even when other keys are present (`LOCALE_APP` is the example).
- **`describe('readToursEnabled')`**:
  - Defaults to `true` when no config is present.
  - Returns `false` only when `TOURS_ENABLED` is `'false'`.
  - Returns `true` for any other value, such as `'true'`.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports `readToursEnabled` and `runtimeValue` from `@/infrastructure/runtime-config.ts`, the module it tests.

## Notes
- Tests set `__APP_CONFIG` by casting `globalThis` to `{ __APP_CONFIG?: object }`. They remove it with `Reflect.deleteProperty` rather than assigning `undefined`.
- The tests cover the string value `'false'` but no other disabling values, such as `'FALSE'` or `'0'`.
