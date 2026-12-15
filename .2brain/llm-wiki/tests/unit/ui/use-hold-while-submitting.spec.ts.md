---
source: tests/unit/ui/use-hold-while-submitting.spec.ts
source_sha256: 9e6239126b22b24cb9facb977123161f603eb5bef53df6e57edf2e8c947a0244
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:42:39.895885+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-hold-while-submitting.spec.ts

## Purpose
Vitest unit tests for the `holdWhileSubmitting` composable. They specify that an edit form's hydration source stays frozen while a save is in flight, and that a rolled-back save (the old content restored) is not treated as a change that triggers re-hydration.

## Key elements
- **`holdWhileSubmitting(busy, source)`** (imported from `src/ui/composables/use-hold-while-submitting.ts`, via the `@/` alias): takes a busy ref and a getter, and returns a ref (`held`) of the held value. The tests cover four behaviors:
  - **Follows the record when idle:** with `busy` false, `held.value` tracks the getter's result as the record changes.
  - **Freezes while busy:** once `busy` is true, later changes to the record, such as an optimistic patch, do not reach `held.value`.
  - **Same object after rollback:** the record goes to a typed value and back to `'a'` while busy. After `busy` is set to false and `nextTick()` runs, `held.value` is the same object as before (`toBe`), so nothing re-hydrates. The getter returns a fresh copy (`{ ...record.value }`) each time, so this identity check is meaningful.
  - **Moves to saved content after the save:** if the record changes while busy and `busy` then goes false, `held.value` equals the new saved content.

## Relationships
The file imports only `vitest`, Vue (`ref`, `nextTick`) and the composable under test. It has no other dependency-graph neighbors.

## Notes
- The "follows the record" and "moves to the saved content" tests read `held.value` synchronously, with no `nextTick`. Only the rollback test awaits `nextTick()`.
- The rollback test compares by identity (`toBe`) and the other tests compare by value (`toEqual`). The rollback test depends on that difference.
