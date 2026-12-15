---
source: tests/unit/kernel/module-setup.spec.ts
source_sha256: 33f646469cd5e6fe1609752d3cd9cd6ffff4c8fa1b21c4db749048bc9696129b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:27:44.280482+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/module-setup.spec.ts

## Purpose
Unit tests for `runModuleSetups` from `@/kernel/registry`. That function runs each listed module's boot work once, and per the header comment it is what `main.ts` calls after mount. The spec checks that contract with Vitest.

## Key elements
- `moduleWith(name, setup?)` is a test helper. It builds a minimal `AppModule` with an empty `routes` array. It adds a `setup` property only when one is passed.
- `describe('runModuleSetups')` holds two tests:
  - **Runs every module's setup once.** Two modules get `vi.fn()` spies. After `runModuleSetups([...])`, each spy has been called exactly once.
  - **Skips modules with no boot work.** A module with no `setup` doesn't make `runModuleSetups` throw.

## Relationships
- It imports `runModuleSetups` and the `AppModule` type from `@/kernel/registry`, the code under test.

## Notes
- `moduleWith` omits the `setup` key entirely instead of setting it to `undefined`. This models "no boot work" as an absent property, so the second test exercises that case.
- The tests don't check execution order or error handling.
