---
source: src/ui/vuetify/field-error.ts
source_sha256: 180c53642a6d0f3f35a8571b6bcbcb231a4733295bd72e3bffdbe3c746006025
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:34:15.941307+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/vuetify/field-error.ts

## Purpose
Provides a single helper that binds a form field's error state in two ways at once. It sets Vuetify's `error-messages`, which is the visible message. It also sets `aria-invalid`, which screen readers announce and which the form toolkit's `revealErrors()` looks for when it focuses the first invalid field. Spread the result onto a field with `v-bind`.

## Key elements
- `fieldErrorProps(errors)` takes a string, a readonly string array, or `undefined`. It returns an object with two keys:
  - `'error-messages'` is `errors ?? []`, so a missing value becomes an empty array.
  - `'aria-invalid'` is `'true'` when `errors` is truthy and has a non-zero `length`. Otherwise it is `undefined`.

## Relationships
The graph lists no neighbors. The file has no imports. The only outside tie in the source is a comment saying that `revealErrors()` in the form toolkit relies on the `aria-invalid` attribute.

## Notes
- `aria-invalid` is `undefined`, not `'false'`, for valid fields. Under Vue's usual attribute handling, the attribute is then left off rather than rendered as `false`.
- An empty string counts as no error, because its `length` is 0.
- A list of strings counts as invalid whenever it is non-empty. The function does not check whether the strings themselves are empty.
