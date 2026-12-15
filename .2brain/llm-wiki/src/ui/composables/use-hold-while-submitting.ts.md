---
source: src/ui/composables/use-hold-while-submitting.ts
source_sha256: 2ad38d064c6ce3a35c9db0abefb8aae4e20413c66ac5f0fb5dac64b387193f3e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:26:48.680486+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-hold-while-submitting.ts

## Purpose
Keeps an edit form's hydration source still while a save is in flight. The store's update is optimistic: it patches the record and restores the old one if the save fails. If that were fed directly to `activateAutoHydrate`, the rollback would overwrite what the user typed. This composable ensures a change the server did not confirm never reaches the form.

## Key elements
- `holdWhileSubmitting(busy, source)`: generic (`T extends object`) function that returns a `ComputedRef<T | undefined>`.
  - `busy`: a readonly ref indicating a save is in flight (documented as `useStructureFormValidation().isSubmitting`).
  - `source`: a getter that reads the record into the form's shape. It returns `undefined` until the record is loaded.
  - While `busy` is true, it returns the last held value and does not read `source`.
  - When not busy, it reads `source()` and replaces the held value only if the `JSON.stringify` output differs from the held value's.

## Relationships
No dependency-graph neighbors. It imports only `computed`, `ComputedRef` and `Ref` from `vue`. According to its doc comments, its output is meant to feed `activateAutoHydrate`, and `busy` comes from `useStructureFormValidation().isSubmitting`. Neither is imported here.

## Notes
- Because the same object is returned for an equal record, a rolled-back save (old content again) triggers no hydration. A saved one (new content) does, which also becomes the form's new baseline.
- Equality is structural (`JSON.stringify`), since the record's identity changes on every patch and rollback. Values that JSON does not represent faithfully (e.g. `undefined` fields, functions, key order differences) can affect the comparison.
- The held value lives in a closure variable, not reactive state, so each call has its own independent hold.
