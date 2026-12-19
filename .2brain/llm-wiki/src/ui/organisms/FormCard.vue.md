---
source: src/ui/organisms/FormCard.vue
generated_at: 2026-12-19T06:25:17.907440+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A Vue single-file component that renders the card for a single-form page: the fields, one submit button, and an optional text link back. It exists because the create pages (`ProductCreate`, `UserCreate`) shared the same skeleton (card width, `novalidate` form, block submit button, centred text link) and differed only in their fields. It is a sibling of `ItemDetailLayout` and deliberately does not use `LayoutDefault`, because the page owns its layout.

## Key elements
- **`SIZE_CLASSES`**: maps `size` to a width class. `md` is `max-w-md` (narrow auth card) and `xl` is `max-w-xl` (wide create-form card).
- **Props**:
  - `submitLabel` (required, already translated).
  - `backTo` (`RouteLocationRaw`) and `backLabel`.
  - `size` (default `xl`).
  - `submitColor` (default `primary`; a destructive action passes `error`).
  - `submitTest` (the button's `data-test` hook).
  - `loading`.
- **Slots**:
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button (e.g. the blocking error).
  - `footer`: below the form (e.g. OAuth buttons).
- **Emit `submit`**: fired on form submit, with `.prevent` applied. The page owns validation and the actual submitting.
- **Exposed `formElement`**: a ref to the `<form>`. `useStructureFormValidation` uses it to focus the first invalid field.
- **Template**: a `v-card` (classes `narrow-column p-8` plus the size class) containing the form and a `v-btn type="submit"`. When `loading` is true, the button shows a spinner and is disabled.

## Relationships
- The graph neighbors `scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts` and `tests/support/e2e/touch.ts` are not referenced in this file's content. Any link to them is through tooling or tests, not through code here.
- Documented as a sibling of `ItemDetailLayout`.
- Consumed by the create pages (`ProductCreate`, `UserCreate`) and by `useStructureFormValidation`, which reads the exposed `formElement`.

## Notes
- The back link renders only when both `backTo` and `backLabel` are set. The locale prefix is added to `backTo` by `routerLinkI18n` from `@/i18n/router-link.ts`.
- `novalidate` turns off native browser validation, so the parent must validate.
- The label props expect strings that are already translated, and the component does no i18n lookup itself.
- `loading` both disables the submit button and shows its spinner, so a second submit is refused.
- The kebab-case `after-submit` slot name needs an ESLint naming-convention disable comment in `defineSlots`.
