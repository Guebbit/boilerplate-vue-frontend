---
source: tests/unit/ui/field-error.spec.ts
generated_at: 2026-12-15T05:41:17.067782+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit tests for `fieldErrorProps`, the helper that builds the binding for a form field's error state. The tests pin down one invariant: `aria-invalid` must follow the error messages exactly. It is present when there is a message and absent when there isn't. The file's header comment says screen readers announce this attribute and the toolkit's `revealErrors()` focuses on it.

## Key elements
- `describe('fieldErrorProps')` contains two tests against `fieldErrorProps`, imported from `src/ui/vuetify/field-error.ts`.
- **"marks the field invalid while there is a message"**
  - `fieldErrorProps(['Required'])` equals `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`.
  - A bare string (`fieldErrorProps('Required')`) also gives `aria-invalid === 'true'`.
- **"leaves the field unmarked when the list is empty or absent"**
  - `fieldErrorProps([])` leaves `aria-invalid` `undefined`.
  - `fieldErrorProps(undefined)` equals `{ 'error-messages': [], 'aria-invalid': undefined }`. This means an absent input is normalized to an empty `error-messages` array.

## Relationships
- It imports `fieldErrorProps` from `src/ui/vuetify/field-error.ts` (written as `@/ui/vuetify/field-error.ts` in the import), the only module under test. The graph lists no neighbors for this file.
- The header comment mentions the toolkit's `revealErrors()`, but this file doesn't import or test it.

## Notes
- `aria-invalid` is the string `'true'`, not a boolean. When there is no error, the key is still present in the returned object with the value `undefined`. `toEqual` treats that as equivalent to the key being missing.
- The function accepts a single string, an array, or `undefined` for its input.
