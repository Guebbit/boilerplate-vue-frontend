---
source: tests/unit/ui/field-error.spec.ts
generated_at: 2026-12-14T12:43:20.708885+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit spec for `fieldErrorProps`, the helper that produces a single binding for a form field's error state. The test pins down that `aria-invalid` tracks the error messages exactly. A screen reader announces that attribute, and the toolkit's `revealErrors()` uses it to pick which field to focus.

## Key elements
- **`describe('fieldErrorProps')`** is the only suite. It imports `fieldErrorProps` from `src/ui/vuetify/field-error.ts` (via the `@/ui/vuetify/field-error.ts` alias).
- **"marks the field invalid while there is a message"**
  - Passing `['Required']` must return `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`.
  - Passing the bare string `'Required'` must also give `aria-invalid` the value `'true'`.
- **"leaves the field unmarked when the list is empty or absent"**
  - `[]` must leave `aria-invalid` undefined.
  - `undefined` must return `{ 'error-messages': [], 'aria-invalid': undefined }`. Absent input is normalized to an empty array.

## Relationships
It has no graph neighbors. Its only dependency is the module under test, `src/ui/vuetify/field-error.ts`. The header comment mentions the toolkit's `revealErrors()` as a consumer of `aria-invalid`, but the spec does not exercise it.

## Notes
- `aria-invalid` is the string `'true'`, not a boolean. When there is no error it is `undefined` rather than `'false'`, so the attribute is absent.
- `fieldErrorProps` accepts a string, an array of strings, or `undefined`.
