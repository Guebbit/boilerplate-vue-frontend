---
source: tests/unit/kernel/module-setup.spec.ts
source_sha256: 33f646469cd5e6fe1609752d3cd9cd6ffff4c8fa1b21c4db749048bc9696129b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:12:17.466554+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/module-setup.spec.ts

## Purpose
Unit tests for `runModuleSetups` from `@/kernel/registry`, the function that runs each listed module's boot work once. The file checks that every module's `setup` runs, and that modules without one are tolerated.

## Key elements
- `moduleWith(name, setup?)`: local helper that builds an `AppModule` with an empty `routes` array. It adds a `setup` property only when a function is passed.
- `describe('runModuleSetups')`: contains two tests:
  - Runs the setup of every module in the list, once each. Two modules get `vi.fn()` spies, and each spy is asserted to be called exactly once.
  - Skips a module that has no boot work. A module without `setup` must not make `runModuleSetups` throw.

## Relationships
- Has no graph neighbors.
- Imports `runModuleSetups` and the `AppModule` type from `@/kernel/registry`. That module is the only thing under test, and nothing else is mocked or imported besides Vitest.

## Notes
- `setup` is optional on `AppModule`, and the helper's conditional spread makes the "no boot work" case a real absence of the property, not `undefined`.
- The tests don't check execution order across modules or what happens when a `setup` throws.
