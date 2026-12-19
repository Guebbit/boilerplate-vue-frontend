---
source: src/ui/organisms/FormCard.vue
generated_at: 2026-12-19T04:33:15.570063+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A reusable card for single-form pages (e.g. `ProductCreate`, `UserCreate`). It provides the shared skeleton: a width-constrained card, a `novalidate` form, one block submit button, and an optional text link back. Each page supplies only its own fields and script. It is a sibling of `ItemDetailLayout` and does not wrap itself in `LayoutDefault`, because the page owns its layout.

## Key elements
- **Props**
  - `submitLabel` (required): the already-translated button text.
  - `size`: `'xl'` (default, `max-w-xl`) or `'md'` (`max-w-md`), looked up in `SIZE_CLASSES`.
  - `submitColor`: the button colour. Defaults to `'primary'`; a destructive action passes `error`.
  - `submitTest`: the button's `data-test` hook.
  - `loading`: spins the button and disables it, so a second submit is refused.
  - `backTo` and `backLabel`: the text link under the form. It renders only when both are set.
- **Slots**
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button. It is meant for the blocking error.
  - `footer`: below the form, e.g. OAuth buttons.
- **Emit**: `submit` fires on form submit, with the default prevented. The page owns validation and the actual submitting.
- **Expose**: `formElement`, a ref to the `<form>` element.

## Relationships
- Is documented as the sibling of `ItemDetailLayout`.
- The comments say `useStructureFormValidation` uses the exposed `formElement` to focus the first invalid field.
- The listed graph neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) are not referenced in this file. Any link to them is indirect.

## Notes
- The form is `novalidate`, so validation is entirely the page's job.
- Labels are not translated here. Callers must pass translated strings.
- The `loading` prop is read through destructuring with defaults for `size` and `submitColor`. The prop doc comments are on the `defineProps` type.
- `'after-submit'` carries an ESLint naming-convention disable because slot names are kebab-case in templates.
- `backTo` is passed through `routerLinkI18n` (from `@/i18n/router-link.ts`) to add the locale prefix.
