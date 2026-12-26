---
source: tests/unit/infrastructure/runtime-config.spec.ts
source_sha256: adba56530aab59e1b2f0d931ec313331dce5c2fcce27f5829f46530e025adfe1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:11.299046+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They check how the app reads values from the runtime `config.js` that a container injects as `globalThis.__APP_CONFIG`.

## Key elements
- **`afterEach` cleanup**: deletes `globalThis.__APP_CONFIG` after every test so tests don't leak state.
- **`describe('runtimeValue')`**:
  - Returns `undefined` when `__APP_CONFIG` was never set (dev, unit tests, vite preview).
  - Returns the value the container set, e.g. `API_URL`.
  - Trims surrounding whitespace, so `'  My Shop  '` becomes `'My Shop'`.
  - Treats a blank or whitespace-only string as unset (`undefined`), never as an empty override.
  - Returns `undefined` for a key that isn't set, even when other keys are present.
- **`describe('readToursEnabled')`**:
  - Returns `true` by default.
  - Returns `false` only when `TOURS_ENABLED` is `'false'`.
  - Stays `true` for any other value, such as `'true'`.

## Relationships
The dependency graph lists no neighbors for this file. The only module it exercises is `src/infrastructure/runtime-config.ts`, which it imports (via the `@/` alias) for `readToursEnabled` and `runtimeValue`.

## Notes
- Tests set config by assigning `__APP_CONFIG` directly on `globalThis` with a cast. They don't load a real `config.js`.
- The tests only cover `'false'` as the off value for tours. They don't test casing variants.
