---
source: src/ui/organisms/FormCard.vue
generated_at: 2026-12-15T05:23:33.196474+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A presentational card for single-form pages: it wraps the fields, one submit button, and an optional text link back. It exists so create-style pages (the header names `ProductCreate` and `UserCreate`) can share the same skeleton (card width, `novalidate` form, block submit button, centred link under it) and keep only their own fields and script. It is a sibling of `ItemDetailLayout` and does not use `LayoutDefault`, because the page owns its layout.

## Key elements
- **`SIZE_CLASSES`**: maps `size` to a width class. `md` is `max-w-md` (narrow auth card) and `xl` is `max-w-xl` (wide create-form card).
- **Props**:
  - `submitLabel` (required, already translated).
  - `backTo` and `backLabel` for the text link. It renders only when both are set.
  - `size` (default `xl`).
  - `submitColor` (default `primary`).
  - `submitTest`, which becomes the button's `data-test`.
  - `loading`, which makes the button spin and disables it.
- **Slots**:
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button, meant for the blocking error.
  - `footer`: below the form, for example OAuth buttons.
- **Emit `submit`**: fired on form submit with `.prevent`. The page owns validation and does the actual submitting.
- **Exposed `formElement`**: a ref to the `<form>`. `useStructureFormValidation` uses it to focus the first invalid field.

## Relationships
- The graph neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) are not referenced in this file. Nothing here shows how it interacts with them.

## Notes
- The form has `novalidate`, so validation is left to the parent page.
- Labels are expected to be translated before they are passed in.
- `backTo` goes through `routerLinkI18n` (from `@/i18n/router-link.ts`) to add the locale prefix.
- The `after-submit` slot name needs an eslint-disable for the naming-convention rule, because slot names are kebab-case in templates.
