---
source: src/ui/vuetify/field-error.ts
source_sha256: 180c53642a6d0f3f35a8571b6bcbcb231a4733295bd72e3bffdbe3c746006025
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:36:44.072567+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/field-error.ts

## Purpose
Provides a single helper that binds a form field's error state in two ways at once: Vuetify's `error-messages` prop (the visible message) and `aria-invalid` (what screen readers announce, and what the form toolkit's `revealErrors()` looks for when focusing the first invalid field). It is meant to be spread onto a field with `v-bind`.

## Key elements
- `fieldErrorProps(errors)`: takes a string, a readonly string array, or `undefined`, and returns an object with:
  - `'error-messages'`: the input `errors`, or `[]` when it is `undefined`.
  - `'aria-invalid'`: `'true'` when `errors` is non-empty, otherwise `undefined`.

## Relationships
No graph neighbors. The file has no imports. The doc comment says it is used with Vuetify fields and refers to the form toolkit's `revealErrors()`, but neither is imported or referenced in code here.

## Notes
- `aria-invalid` is `undefined` rather than `'false'` when the field is valid, so the attribute is absent.
- An empty string counts as no error: its `length` is 0, so `aria-invalid` is `undefined`. `'error-messages'` is still `''` in that case, because only `undefined` is replaced with `[]`.
- An empty array is treated as valid for `aria-invalid`, and `'error-messages'` is passed through as that same empty array.
