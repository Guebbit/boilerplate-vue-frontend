---
source: src/ui/organisms/FormCard.vue
source_sha256: 30803736b880e3bbcde419c7ea43f46cc4e9a4fb2fa1e1a6877348e56034de9f
context_sha256: 0c5dc6b206405775db0a242e2aa7ad2f66e531ad84bd536dd7739244d5cd9116
generated_at: 2026-12-24T23:44:16.826081+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A reusable card for single-form pages: it renders the fields, one submit button, and an optional text link back. It exists because pages such as `ProductCreate` and `UserCreate` shared the same skeleton (card width, `novalidate` form, block submit button, centred text link) and differed only in their fields. It is a sibling of `ItemDetailLayout`. It does not use `LayoutDefault`, because the page owns its layout.

## Key elements
- **Props**
  - `submitLabel` (required): the submit button text, already translated.
  - `backTo` and `backLabel`: the text link under the form. It renders only when both are set. `backTo` goes through `routerLinkI18n`, which adds the locale prefix.
  - `size`: `xl` (default, `max-w-xl`) or `md` (`max-w-md`). The widths come from the `SIZE_CLASSES` map.
  - `submitColor`: the button colour, default `primary`. A destructive action passes `error`.
  - `submitTest`: bound to the submit button's `data-test` attribute.
  - `loading`: shows the spinner on the button and disables it.
- **Slots**
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button, e.g. the blocking error.
  - `footer`: below the form, e.g. OAuth buttons.
- **Emit**: `submit`, fired on the form's `submit` event with `.prevent`.
- **Exposed**: `formElement`, a ref to the `<form>` element.

## Relationships
- The graph neighbors `scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts` and `tests/support/e2e/touch.ts` are not referenced in the file content, so no interaction is visible.
- The file's own dependencies are `routerLinkI18n` (from `@/i18n/router-link.ts`) and the `RouteLocationRaw` type (from `vue-router`).
- The doc comment says `useStructureFormValidation` focuses the first invalid field inside the exposed `formElement`.

## Notes
- The card does no validation or submitting itself. The page owns validation and the actual submit, and the form is `novalidate`.
- `loading` disables the button as well as showing the spinner, so a second submit is refused.
- The `after-submit` slot name needs a quoted key in `defineSlots`. An ESLint naming-convention disable comment covers this.
