---
source: src/ui/organisms/dialog-width.ts
source_sha256: 0fd6655a552f51385b7450e2b98dd3b3cb12afadec53691a23e5c9682a6ab04f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:36:16.765064+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/dialog-width.ts

## Purpose
Defines the three named dialog widths used across the app, so a dialog states which tier it belongs to instead of repeating a pixel value. It is intentionally not a `VDialog` default: some dialogs need a different width, and a default would hide which width a given call site gets.

## Key elements
- `DIALOG_MAX_WIDTH` — a `const` object (`as const`) of maximum dialog widths in px:
  - `narrow: 420` — a confirmation or a one-question prompt.
  - `form: 480` — a form with a handful of fields.
  - `wide: 640` — content that needs room, such as a secret, an import, or an entry with a long value.

## Relationships
No dependency-graph neighbors; this file has no imports and no graph-linked dependents.

## Notes
- Intended usage is binding the value to a dialog's max-width, as in `:max-width="DIALOG_MAX_WIDTH.form"`.
- A phone shows every dialog fullscreen, so these maximum widths apply from the `sm` breakpoint up.
- Because of `as const`, the values are readonly numeric literal types (`420`, `480`, `640`).
