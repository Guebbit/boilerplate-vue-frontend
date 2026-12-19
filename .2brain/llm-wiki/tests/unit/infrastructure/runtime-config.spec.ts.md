---
source: tests/unit/infrastructure/runtime-config.spec.ts
generated_at: 2026-12-19T04:42:25.102068+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/runtime-config.spec.ts

## Purpose
Vitest unit tests for `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts`. They pin down how the app reads container-injected runtime settings from `globalThis.__APP_CONFIG` (the object `config.js` sets).

## Key elements
- **`afterEach` cleanup** — deletes `globalThis.__APP_CONFIG` after every test, so tests don't leak state into each other.
- **`describe('runtimeValue')`** — covers these cases:
  - Returns `undefined` when `config.js` never loaded (dev, unit tests, vite preview).
  - Returns the value the container set, such as `API_URL`.
  - Trims surrounding whitespace, so `'  My Shop  '` becomes `'My Shop'`.
  - Treats a blank or whitespace-only string as unset, so it never produces an empty override.
  - Returns `undefined` for a key that wasn't set, even when other keys are present.
- **`describe('readToursEnabled')`** — covers these cases:
  - Returns `true` by default.
  - Returns `false` when `TOURS_ENABLED` is `'false'`.
  - Returns `true` for any other value, such as `'true'`.

## Relationships
The graph lists no neighbors for this file. It imports `runtimeValue` and `readToursEnabled` from `src/infrastructure/runtime-config.ts` (the module under test, via the `@/` alias) and nothing else from the project.

## Notes
- Tests set config by casting `globalThis` to `{ __APP_CONFIG?: object }` and assigning directly. They don't go through any loader.
- Only the exact string `'false'` disables tours in the cases tested. The test name "any other value" is backed by just one example, `'true'`.
