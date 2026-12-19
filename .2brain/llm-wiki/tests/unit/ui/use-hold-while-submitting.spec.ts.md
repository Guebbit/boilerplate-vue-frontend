---
source: tests/unit/ui/use-hold-while-submitting.spec.ts
source_sha256: 9e6239126b22b24cb9facb977123161f603eb5bef53df6e57edf2e8c947a0244
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:48:55.183759+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-hold-while-submitting.spec.ts

## Purpose
Vitest unit tests for the `holdWhileSubmitting` composable. They pin down that an edit form's hydration source stays frozen while a save is in flight, and that a rolled-back save (the old content restored) doesn't count as a change worth re-hydrating from.

## Key elements
- **`holdWhileSubmitting(busy, source)`** (imported from `src/ui/composables/use-hold-while-submitting.ts`): takes a busy ref and a getter, and returns a ref (`held`) that tracks the getter's value. The tests cover four behaviors:
  - **Follows the record when idle:** with `busy` false, `held` updates as the underlying record changes.
  - **Freezes while busy:** once `busy` is true, changes to the record (e.g. an optimistic patch) don't reach `held`.
  - **Rollback keeps the same object:** if the record changes and then returns to its original content while busy, then `busy` goes false and `nextTick` runs, `held.value` is the identical object (`toBe`) as before. Nothing re-hydrates.
  - **Moves to saved content after the save:** if the record changes to new content while busy and `busy` then goes false, `held` reflects the saved content (`toEqual`).

## Relationships
Its only import from the codebase is `holdWhileSubmitting`. Otherwise it uses `vue` (`ref`, `nextTick`) and `vitest`.

## Notes
- The freeze and rollback tests use a getter that returns a fresh copy (`{ ...record.value }`). That makes the identity check in the rollback test meaningful: `held` must keep the original object even though the getter yields new objects.
- The rollback test awaits `nextTick()`, but the "moves to the saved content" test checks synchronously. That suggests `held` is computed or evaluated lazily and doesn't depend on a watcher flush in that case.
