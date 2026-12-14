---
source: src/ui/organisms/FormCard.vue
generated_at: 2026-12-14T08:35:06.270708+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A card component for single-form pages: it renders the fields, one submit button, and an optional text link back. It exists to share the skeleton that the create pages (`ProductCreate`, `UserCreate`) had in common: the card width, the `novalidate` form, the block submit button, and the centred text link. Each view now keeps only its own fields and script.

## Key elements
- **`SIZE_CLASSES`**: maps `size` to a width class (`md` → `max-w-md`, `xl` → `max-w-xl`).
- **Props**:
  - `submitLabel` (required, already translated).
  - `backTo` and `backLabel`: the back link renders only when both are set.
  - `size`: defaults to `xl`.
  - `submitColor`: defaults to `primary`; a destructive action passes `error`.
  - `submitTest`: used as the button's `data-test`.
  - `loading`: makes the submit button spin and disables it.
- **Slots**:
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button (e.g. the blocking error).
  - `footer`: below the form (e.g. OAuth buttons).
- **Emit `submit`**: fired on form submit, which is `.prevent`ed. The page owns validation and does the actual submitting.
- **Exposed `formElement`**: a ref to the `<form>` element.

## Relationships
- Is a sibling of `ItemDetailLayout`. Like it, the card does not use `LayoutDefault`, so it can sit inside a page that already has a layout.
- The `formElement` exposure serves `useStructureFormValidation`, which focuses the first invalid field inside the form.
- The graph neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) are not referenced in the file, so no interaction is visible here. `submitTest` is the only test hook the component provides.

## Notes
- Labels are not translated by the component, so callers must pass translated strings.
- `loading` both shows the spinner and sets `disabled`, which blocks a second submit.
- The component does no validation. It only emits `submit`.
- The `after-submit` slot name needs quotes in the slot typing, which is why there is an ESLint naming-convention disable comment.
- The back link's `backTo` goes through `routerLinkI18n` (from `@/i18n/router-link.ts`), which adds the locale prefix.
