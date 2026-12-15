---
source: src/ui/organisms/FormCard.vue
generated_at: 2026-12-14T11:32:39.343734+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A reusable card for single-form pages. It renders the fields (via a slot), one block submit button, and an optional text link back. It exists because the create pages (`ProductCreate`, `UserCreate`) shared the same skeleton. Each view now keeps only its own fields and script. It is a sibling of `ItemDetailLayout`. It does not use `LayoutDefault`, because the page owns its layout.

## Key elements
- **Props**
  - `submitLabel` (required): the already-translated button text.
  - `backTo` and `backLabel`: the back link. It renders only when both are set.
  - `size`: `'xl'` (default, `max-w-xl`) or `'md'` (`max-w-md`), taken from `SIZE_CLASSES`.
  - `submitColor`: defaults to `'primary'`. A destructive action passes `error`.
  - `submitTest`: sets the button's `data-test` attribute.
  - `loading`: makes the button spin and disables it.
- **Slots**
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button, for example the blocking error.
  - `footer`: below the form, for example OAuth buttons.
- **Emit**: `submit` is emitted on form submit, with the default prevented. The page owns validation and the actual submitting.
- **Exposed**: `formElement`, a ref to the `<form>` element.
- **Template**: a `v-card` with the classes `narrow-column p-8` plus the size class. Inside it is a `novalidate` `<form>` with a `v-btn type="submit"` (size `large`, `block`).

## Relationships
- The listed graph neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) are not referenced in this file's content. Any link to them is indirect, for example the `data-test` hook for e2e tests.
- The header says `useStructureFormValidation` uses `formElement` to focus the first invalid field. The page that owns the form state sits a level above the element.

## Notes
- All label props must be translated before they are passed in. The component does no i18n of its own for text.
- `novalidate` disables native browser validation, so validation is entirely the page's job.
- Pass `loading` while a submit is in flight. The button is disabled during that time, which blocks a second submit.
- The `after-submit` slot name is kebab-case, and an ESLint naming rule is disabled for it.
- The file imports `routerLinkI18n` from `@/i18n/router-link.ts` to wrap `backTo`, so the back link gets the locale prefix. It also takes the `RouteLocationRaw` type from `vue-router`.
