---
source: tests/unit/ui/field-error.spec.ts
generated_at: 2026-12-19T04:48:33.482674+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit tests for `fieldErrorProps`, the helper in `src/ui/vuetify/field-error.ts` that produces the binding for a field's error state. The tests pin down one rule: `aria-invalid` must follow the error messages exactly. It is present when there is a message and absent when there is none. Screen readers announce `aria-invalid`, and the toolkit's `revealErrors()` focuses on it.

## Key elements
- `describe('fieldErrorProps')`: the single test suite, with two cases.
- **"marks the field invalid while there is a message"**:
  - `fieldErrorProps(['Required'])` equals `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`.
  - A plain string input (`'Required'`) also yields `aria-invalid` of `'true'`.
- **"leaves the field unmarked when the list is empty or absent"**:
  - `fieldErrorProps([])` gives an `aria-invalid` of `undefined`.
  - `fieldErrorProps(undefined)` equals `{ 'error-messages': [], 'aria-invalid': undefined }`. So an absent input is normalized to an empty `error-messages` array.

## Relationships
It has no graph neighbors. It imports `fieldErrorProps` from `@/ui/vuetify/field-error.ts` (the `@` alias), which is the only module under test.

## Notes
- `aria-invalid` is the string `'true'`, not a boolean. When there are no messages it is `undefined`, so the key is present with an undefined value in the `undefined` case and not the string `'false'`.
- The function accepts either a string or an array of strings, as well as `undefined`.
