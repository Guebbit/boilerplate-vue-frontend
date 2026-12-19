---
source: tests/unit/ui/field-error.spec.ts
generated_at: 2026-12-19T06:47:13.489551+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit tests for `fieldErrorProps`, the helper in `src/ui/vuetify/field-error.ts` that produces a field's error-state binding. The tests pin down one rule: `aria-invalid` must track the error messages exactly. It is present when there is a message and absent when there is none. A screen reader announces it, and the toolkit's `revealErrors()` focuses on it.

## Key elements
- `describe('fieldErrorProps')` contains two tests.
- **"marks the field invalid while there is a message"**
  - `fieldErrorProps(['Required'])` must equal `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`.
  - A plain string argument (`'Required'`) must also give `aria-invalid` of `'true'`.
- **"leaves the field unmarked when the list is empty or absent"**
  - `fieldErrorProps([])` must leave `aria-invalid` undefined.
  - `fieldErrorProps(undefined)` must equal `{ 'error-messages': [], 'aria-invalid': undefined }`.

## Relationships
The file has no graph neighbors. It imports `fieldErrorProps` from `@/ui/vuetify/field-error.ts`, the code under test. The header comment refers to the toolkit's `revealErrors()`, but the test doesn't import or exercise it.

## Notes
- `aria-invalid` is the string `'true'`, not a boolean.
- When there are no messages, the `aria-invalid` key is still present with the value `undefined`. The `undefined`-input test uses `toEqual`, which treats a missing key and an `undefined` value as equal, so the test doesn't distinguish the two.
- For absent input, `error-messages` is normalized to `[]`.
- A single string is accepted as input, in addition to an array.
