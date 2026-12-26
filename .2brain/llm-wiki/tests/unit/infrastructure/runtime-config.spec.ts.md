---
source: tests/unit/infrastructure/runtime-config.spec.ts
source_sha256: adba56530aab59e1b2f0d931ec313331dce5c2fcce27f5829f46530e025adfe1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:55:46.206135+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They check how the app reads runtime configuration that a container injects into `globalThis.__APP_CONFIG` (via `config.js`).

## Key elements
- **`afterEach` cleanup**: deletes `__APP_CONFIG` from `globalThis` so tests don't leak state.
- **`describe('runtimeValue')`**:
  - Returns `undefined` when `config.js` never loaded (dev, unit tests, vite preview).
  - Returns the value the container set, e.g. `API_URL`.
  - Trims surrounding whitespace (`'  My Shop  '` becomes `'My Shop'`).
  - Treats a blank or whitespace-only string as unset, so it never produces an empty override.
  - Returns `undefined` for a key that isn't set, even when other keys are present.
- **`describe('readToursEnabled')`**:
  - Returns `true` by default.
  - Returns `false` when `TOURS_ENABLED` is `'false'`.
  - Returns `true` for any other value, such as `'true'`.

## Relationships
This file has no graph neighbors. It is a standalone test file that imports `readToursEnabled` and `runtimeValue` from the module under test, `src/infrastructure/runtime-config.ts`.

## Notes
- Tests set config by assigning `globalThis.__APP_CONFIG` directly, using a cast to `{ __APP_CONFIG?: object }`.
- Only the literal string `'false'` disables tours.
