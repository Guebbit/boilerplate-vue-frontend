---
source: src/ui/organisms/FormCard.vue
source_sha256: ed6fceb52592a149b9e8aa28e113caf239a559aef577c5d73f2972842ed0a660
context_sha256: 0c5dc6b206405775db0a242e2aa7ad2f66e531ad84bd536dd7739244d5cd9116
generated_at: 2026-12-29T06:14:59.767218+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A presentational card for single-form pages (e.g. create pages such as `ProductCreate` and `UserCreate`). It provides the shared skeleton: a width-limited card, a `novalidate` form, a block submit button, and an optional centred text link back. Each page supplies only its own fields and logic. It is a sibling of `ItemDetailLayout` and deliberately does not use `LayoutDefault`, so it can sit inside pages that already have a layout.

## Key elements
- **Props**
  - `submitLabel` (required): the already-translated button text.
  - `backTo` and `backLabel`: the text link under the form. It renders only when both are set, and `backTo` goes through `routerLinkI18n` to add the locale prefix.
  - `size`: `'xl'` (default, `max-w-xl`) or `'md'` (`max-w-md`), mapped through `SIZE_CLASSES`.
  - `submitColor`: defaults to `'primary'`. A destructive action passes `error`.
  - `submitTest`: the submit button's `data-test` hook.
  - `loading`: the button spins and is disabled.
  - `lockFields`: also disables the fields while `loading`, by wrapping the default slot in a `<fieldset :disabled>`.
- **Slots**
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button, for example the blocking error.
  - `footer`: below the form, for example OAuth buttons.
- **Emit**: `submit` fires on the form's submit event, with `.prevent`. The page owns validation and the actual submitting.
- **Exposed**: `formElement`, a ref to the `<form>`. It exists so `useStructureFormValidation` can focus the first invalid field inside it.
- **Focus-restore watcher**: it watches `lockFields && loading`. When the lock engages, it remembers the focused element if that element is inside the form. When the lock releases, it waits for `nextTick` and refocuses that element if focus has fallen back to `document.body`.

## Relationships
- Imports `routerLinkI18n` from `@/i18n/router-link.ts` and the `RouteLocationRaw` type from `vue-router`.
- Renders Vuetify components (`v-card`, `v-btn`).
- The graph neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) don't appear in this file's content, so no interaction with them is visible here.

## Notes
- The focus watcher relies on running before the render that disables the fields, so `document.activeElement` is still the field at that point. The browser drops focus from disabled controls, and the watcher hands it back after a refused submit.
- The `<fieldset>` is reset with `m-0 min-w-0 border-0 p-0` so it adds no visible styling.
- The `before` and `footer` slots sit outside the `<form>`. `after-submit` is inside it, but outside the `lockFields` fieldset, so content there is not disabled by `lockFields`.
- The `'after-submit'` slot key has an eslint naming-convention suppression, because slot names are kebab-case in templates.
