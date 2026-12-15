---
source: src/ui/organisms/dialog-width.ts
source_sha256: 0fd6655a552f51385b7450e2b98dd3b3cb12afadec53691a23e5c9682a6ab04f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:33:55.283889+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/dialog-width.ts

## Purpose
Defines the three named dialog widths used across the app. A dialog picks a tier by name instead of repeating a pixel value. It is deliberately not a `VDialog` default, because some dialogs need a different width and a default would hide which width a given call site gets.

## Key elements
- `DIALOG_MAX_WIDTH`: a `const` object of maximum dialog widths in px. These are typed `as const`, so they are literal types.
  - `narrow` (420): a confirmation or a one-question prompt.
  - `form` (480): a form with a handful of fields.
  - `wide` (640): content that needs room, such as a secret, an import, or an entry with a long value.

## Relationships
No dependency-graph neighbors. The file has no imports and is self-contained.

## Notes
- A phone shows every dialog fullscreen, so these widths only apply from the `sm` breakpoint up.
- Each dialog must set `max-width` explicitly. Nothing applies a default width.
- The doc comment says the values are meant to be bound in templates, for example as `:max-width="DIALOG_MAX_WIDTH.form"`.
