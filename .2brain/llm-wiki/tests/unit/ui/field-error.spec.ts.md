---
source: tests/unit/ui/field-error.spec.ts
generated_at: 2026-12-14T09:27:08.286593+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/field-error.spec.ts

## Purpose
Vitest unit tests for `fieldErrorProps`, the helper in `src/ui/vuetify/field-error.ts` that produces a field's error-state binding. The tests pin down the rule that `aria-invalid` must track the error messages exactly: present when there is a message, absent when there is none. That attribute is what a screen reader announces and what the toolkit's `revealErrors()` focuses.

## Key elements
- `describe('fieldErrorProps')` contains two cases:
  - **Message present:** `fieldErrorProps(['Required'])` equals `{ 'error-messages': ['Required'], 'aria-invalid': 'true' }`. A bare string (`'Required'`) also yields `aria-invalid: 'true'`.
  - **Empty or absent:** `fieldErrorProps([])` leaves `aria-invalid` undefined. `fieldErrorProps(undefined)` equals `{ 'error-messages': [], 'aria-invalid': undefined }`.

## Relationships
- Imports `fieldErrorProps` via the `@/ui/vuetify/field-error.ts` alias, the only unit under test.
- It has no graph neighbors.

## Notes
- The string `'true'` is used for `aria-invalid`, not the boolean `true`.
- With no messages, `aria-invalid` is `undefined`, not `'false'`, so the attribute is omitted.
- A bare string input is normalized into an `error-messages` list, and `undefined` becomes `[]`. The string case only asserts `aria-invalid`.
