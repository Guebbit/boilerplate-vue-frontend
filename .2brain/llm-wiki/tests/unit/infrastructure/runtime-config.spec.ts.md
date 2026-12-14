---
source: tests/unit/infrastructure/runtime-config.spec.ts
generated_at: 2026-12-14T09:07:34.318907+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They pin down how the app reads container-injected runtime settings from the global `__APP_CONFIG` object, which is set by `config.js`.

## Key elements
- **`afterEach` cleanup**: removes `globalThis.__APP_CONFIG` after every test so tests don't leak state.
- **`describe('runtimeValue')`**:
  - Returns `undefined` when `config.js` never loaded (dev, unit tests, vite preview).
  - Returns the value the container set, e.g. `API_URL`.
  - Trims surrounding whitespace, e.g. `'  My Shop  '` becomes `'My Shop'`.
  - Treats a blank or whitespace-only string as unset (`undefined`), never as an empty override.
  - Returns `undefined` for a key that wasn't set, even when other keys are present, e.g. `LOCALE_APP`.
- **`describe('readToursEnabled')`**:
  - Returns `true` by default.
  - Returns `false` when `TOURS_ENABLED` is `'false'`.
  - Returns `true` for any other value, e.g. `'true'`.

## Relationships
No graph neighbors are listed for this file. It imports `readToursEnabled` and `runtimeValue` from `@/infrastructure/runtime-config.ts`, the module under test.

## Notes
- Tests set `__APP_CONFIG` by casting `globalThis` to `{ __APP_CONFIG?: object }` and assigning plain objects with string values.
- Only the exact string `'false'` disables tours, per the visible tests. The suite doesn't check other variants such as casing or whitespace.
