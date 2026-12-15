---
source: tests/unit/ui/use-hold-while-submitting.spec.ts
generated_at: 2026-12-14T12:47:01.026831+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-hold-while-submitting.spec.ts

## Purpose
Vitest unit tests for the `holdWhileSubmitting` composable. They pin down that an edit form's hydration source stays fixed while a save is in flight, and that a rolled-back save (the old content restored) doesn't count as a change that would re-hydrate the form.

## Key elements
- **`follows the record while no save is running`**: with `busy` false, the held value tracks the source getter and updates when the record changes.
- **`freezes while busy, so an optimistic patch never reaches the form`**: once `busy` is true, later record changes (e.g. an optimistic edit) are not reflected in the held value.
- **`returns the same object after a rollback, so nothing re-hydrates`**: the record changes and then returns to its original content while busy. After `busy` goes false and `nextTick()` runs, the held value is identical by reference (`toBe`) to the value from before.
- **`moves to the saved content once the save is over`**: if the record changes to the saved content while busy and `busy` then goes false, the held value updates to the new content.

## Relationships
The graph lists no neighbors for this file. It imports `holdWhileSubmitting` from `@/ui/composables/use-hold-while-submitting.ts` (the unit under test) and uses `vitest` and `vue` (`ref`, `nextTick`).

## Notes
- The signature the tests use is `holdWhileSubmitting(busyRef, getter)`, which returns a ref-like object with a `.value`.
- In the freeze and rollback tests the getter returns a fresh copy (`{ ...record.value }`) on every call. The rollback test therefore checks reference identity, not just equal content: the held value must stay the same object, not merely an equal one.
- The rollback test awaits `nextTick()`, but the other tests assert synchronously.
