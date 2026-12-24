---
source: tests/unit/ui/field-error.spec.ts
generated_at: 2026-12-24T23:33:13.554185+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit tests for `fieldErrorProps`, the helper in `src/ui/vuetify/field-error.ts` (imported as `@/ui/vuetify/field-error.ts`) that builds a single binding for a field's error state. The tests ensure `aria-invalid` tracks the error messages exactly: present when there is a message, absent when there isn't. A screen reader announces this attribute, and the toolkit's `revealErrors()` focuses on it.

## Key elements
- **`fieldErrorProps` tests** (`describe` block) with two cases:
  - **Marks invalid with a message:** `fieldErrorProps(['Required'])` returns `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`. A plain string (`'Required'`) also yields `aria-invalid === 'true'`.
  - **Leaves unmarked when empty or absent:** `fieldErrorProps([])` gives an `undefined` `aria-invalid`. `fieldErrorProps(undefined)` returns `{ 'error-messages': [], 'aria-invalid': undefined }`.

## Relationships
- No graph neighbors. The file imports only `fieldErrorProps` (the unit under test) from the `@/ui/vuetify/field-error.ts` module, plus `describe`, `expect` and `it` from `vitest`.

## Notes
- `aria-invalid` is the string `'true'`, not a boolean. When there are no messages, the key is still present but set to `undefined`. The `undefined` input case uses `toEqual`, which treats an `undefined` property as equal to a missing one.
- A string input is accepted alongside arrays. The output is only asserted for `aria-invalid` in that case, so how the string is normalized in `error-messages` is not covered.
