---
source: tests/unit/ui/field-error.spec.ts
source_sha256: e0ce69cde3602bb10de773ac176fc6bde758fc3e5d94fb49d9c9259700760a33
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:01:36.222814+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit spec for `fieldErrorProps`, the helper in `src/ui/vuetify/field-error.ts` that produces a field's error-state binding. The header comment explains the key contract: `aria-invalid` is what screen readers announce and what the toolkit's `revealErrors()` focuses, so it must track the error messages exactly (present when there is a message, absent when there is none).

## Key elements
- `describe('fieldErrorProps')` contains two tests:
  - **"marks the field invalid while there is a message"**: `fieldErrorProps(['Required'])` equals `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`. A bare string input (`'Required'`) also yields `aria-invalid === 'true'`.
  - **"leaves the field unmarked when the list is empty or absent"**: `fieldErrorProps([])` has `aria-invalid` undefined. `fieldErrorProps(undefined)` equals `{ 'error-messages': [], 'aria-invalid': undefined }`.

## Relationships
- This spec has no graph neighbors.
- It imports `fieldErrorProps` from `@/ui/vuetify/field-error.ts` (the `@` alias, presumably pointing at `src`), the only unit under test.
- Uses `describe`, `expect` and `it` from `vitest`.
- The header mentions the toolkit's `revealErrors()`, but the spec doesn't exercise it.

## Notes
- `aria-invalid` is the string `'true'`, not a boolean, and the key is `undefined` rather than `'false'` when there are no messages.
- Given `undefined`, the helper normalizes `error-messages` to an empty array. The spec doesn't show what `error-messages` is for a bare string input.
- The `undefined` case uses `toEqual`, which treats an `undefined` property as equal to a missing one. The spec therefore doesn't tell the key being absent apart from it being present with value `undefined`.
