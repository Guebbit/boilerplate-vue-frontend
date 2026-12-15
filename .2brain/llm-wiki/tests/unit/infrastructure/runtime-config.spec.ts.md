---
source: tests/unit/infrastructure/runtime-config.spec.ts
generated_at: 2026-12-15T05:34:32.751226+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They cover how the app reads values from a container-injected `config.js` at runtime. That script sets `globalThis.__APP_CONFIG`.

## Key elements
- **`afterEach` cleanup**: deletes `globalThis.__APP_CONFIG` after each test so tests stay isolated.
- **`runtimeValue` tests**:
  - Returns `undefined` when `config.js` never loaded (dev, unit tests, vite preview).
  - Returns the value the container set, e.g. `API_URL`.
  - Trims surrounding whitespace, e.g. `'  My Shop  '` becomes `'My Shop'`.
  - Treats a blank or whitespace-only string as unset (`undefined`), never as an empty override.
  - Returns `undefined` for a key that wasn't set, even when other keys are present.
- **`readToursEnabled` tests**:
  - Defaults to `true` when no config exists.
  - Returns `false` when `TOURS_ENABLED` is `'false'`.
  - Returns `true` for any other value, e.g. `'true'`.

## Relationships
The dependency graph lists no neighbors for this file. It imports `runtimeValue` and `readToursEnabled` from `@/infrastructure/runtime-config.ts`, the code under test.

## Notes
- Tests set config by assigning `globalThis.__APP_CONFIG` directly, cast to `{ __APP_CONFIG?: object }`. They don't load a real `config.js`.
- Only the exact string `'false'` disables tours. The tests show `'true'` leaves them on, and the test title says any other value does too.
