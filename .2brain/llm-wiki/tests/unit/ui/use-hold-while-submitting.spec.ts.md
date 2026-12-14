---
source: tests/unit/ui/use-hold-while-submitting.spec.ts
generated_at: 2026-12-14T09:30:38.760308+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-hold-while-submitting.spec.ts

## Purpose
Vitest unit tests for the `holdWhileSubmitting` composable. The tests pin down the intended behavior: an edit form's hydration source stays fixed while a save is in flight, and a rolled-back save (the old content restored) does not count as a change that should re-hydrate the form.

## Key elements
- **`holdWhileSubmitting(busy, source)`** (imported from `src/ui/composables/use-hold-while-submitting.ts`, via the `@/ui/composables/use-hold-while-submitting.ts` alias): takes a `busy` ref and a getter, and returns a ref (`held`) that tracks the getter's value.
- **"follows the record while no save is running"**: with `busy` false, `held.value` updates whenever the underlying record changes.
- **"freezes while busy"**: once `busy` is true, later changes to the record (an optimistic patch) do not change `held.value`.
- **"returns the same object after a rollback"**: if the record is changed and then set back to equal content while busy, then `busy` goes false and a tick passes, `held.value` is the identical object (`toBe`) as before. Nothing re-hydrates.
- **"moves to the saved content once the save is over"**: if the record changes to new content while busy and `busy` then goes false, `held.value` equals the new content.

## Relationships
No graph neighbors. The only dependencies are `vitest`, Vue's `ref` and `nextTick`, and the composable under test.

## Notes
- In the freeze and rollback tests the getter returns a fresh copy (`{ ...record.value }`), so identity checks only pass if the composable compares by content and keeps the old object when the content is equal.
- The rollback test awaits `nextTick()` after `busy` goes false. The other tests read `held.value` synchronously.
