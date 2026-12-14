---
source: src/ui/composables/use-hold-while-submitting.ts
source_sha256: 2ad38d064c6ce3a35c9db0abefb8aae4e20413c66ac5f0fb5dac64b387193f3e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:29:39.426843+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-hold-while-submitting.ts

## Purpose
A Vue composable that keeps an edit form's hydration source frozen while a save is in flight. The store's update is optimistic: it patches the record, then restores the old one if the save fails. If that were fed directly to `activateAutoHydrate`, the rollback would overwrite what the user typed. This helper ensures a change the server did not confirm never reaches the form.

## Key elements
- `holdWhileSubmitting<T extends object>(busy, source)`: the only export. Returns a `ComputedRef<T | undefined>` of the latest form data worth hydrating from.
  - `busy`: a `Readonly<Ref<boolean>>` indicating a save is in flight (documented as `useStructureFormValidation().isSubmitting`).
  - `source`: a getter that maps the record into the form's shape. It returns `undefined` until the record is loaded.

## Relationships
No graph neighbors. The doc comments reference `activateAutoHydrate` (the intended consumer of the returned ref) and `useStructureFormValidation().isSubmitting` (the intended `busy` input). Neither is imported here. The only import is `computed` and the `ComputedRef`/`Ref` types from `vue`.

## Notes
- While `busy` is true, the computed returns the last held value and does not call `source`.
- When not busy, it compares `JSON.stringify(next)` with `JSON.stringify(held)`. The held object is replaced only when they differ. The record's identity changes on every patch and rollback, so the comparison is structural.
- A rolled-back save restores the old content. The same object is returned, so no hydration fires.
- A saved record has new content, so a new object is returned. Hydration fires, and that data becomes the form's new baseline.
- `held` is plain closure state, so each call keeps its own independent held value.
- Equality via `JSON.stringify` depends on key order and ignores non-JSON values such as functions and `undefined` properties.
