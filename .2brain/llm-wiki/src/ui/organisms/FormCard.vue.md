---
source: src/ui/organisms/FormCard.vue
source_sha256: ed6fceb52592a149b9e8aa28e113caf239a559aef577c5d73f2972842ed0a660
context_sha256: 0c5dc6b206405775db0a242e2aa7ad2f66e531ad84bd536dd7739244d5cd9116
generated_at: 2026-12-29T05:13:33.077866+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A shared card for single-form pages (e.g. `ProductCreate`, `UserCreate`). It holds the fields slot, one block submit button and an optional text link back. Views keep only their own fields and script. It is a sibling of `ItemDetailLayout` and brings no page layout of its own, so a page that already has a layout can use it.

## Key elements
- **Props**
  - `submitLabel` (required): the already-translated button text.
  - `backTo` and `backLabel`: the text link under the form renders only when both are set. `backTo` is passed through `routerLinkI18n`, which adds the locale prefix.
  - `size`: `xl` (default) or `md`. It maps through `SIZE_CLASSES` to `max-w-xl` or `max-w-md`.
  - `submitColor` (default `primary`), `submitTest` (the button's `data-test`).
  - `loading`: the button spins and is disabled.
  - `lockFields`: wraps the fields in a `<fieldset disabled>` while `loading`.
- **Slots**
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button, e.g. the blocking error.
  - `footer`: below the form, e.g. OAuth buttons.
- **Emit**: `submit` fires on form submit (`@submit.prevent`). The page does the validation and the actual submitting.
- **Expose**: `formElement`, a ref to the `<form>`. It lets a parent such as `useStructureFormValidation` focus the first invalid field.
- **Focus-restore watcher**: watches `lockFields && loading`.
  - When the lock engages, it records the focused element if that element is inside the form.
  - When the lock releases, it waits for `nextTick`. If the focus has fallen back to `document.body`, it refocuses the recorded element.

## Relationships
The listed graph neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) are not imported or referenced in this file, so no direct interaction is visible. `tests/support/e2e/touch.ts` may relate to the `submitTest` hook, but nothing in this file says so.

Imports used:
- `routerLinkI18n` from `@/i18n/router-link.ts`
- the `RouteLocationRaw` type from `vue-router`
- Vuetify components `v-card` and `v-btn`, used as globals in the template

## Notes
- The form is `novalidate`, so validation is left to the page.
- Disabled controls lose browser focus. The watcher exists so that a refused submit hands focus back, and it only runs when `lockFields` is set.
- The watcher records focus before the render that disables the fields, because the focus is still in place at that point.
- The `after-submit` slot name needs an ESLint naming-convention disable because slot names are kebab-case.
