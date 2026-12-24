---
source: src/ui/organisms/FormCard.vue
source_sha256: 30803736b880e3bbcde419c7ea43f46cc4e9a4fb2fa1e1a6877348e56034de9f
context_sha256: 0c5dc6b206405775db0a242e2aa7ad2f66e531ad84bd536dd7739244d5cd9116
generated_at: 2026-12-24T04:18:32.166446+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/FormCard.vue

## Purpose
A Vue single-file component that renders the card used by single-form pages. It holds the fields, one submit button, and an optional text link back. It exists because the create pages (`ProductCreate`, `UserCreate`) shared the same skeleton, so each view now keeps only its own fields and script. It is a sibling of `ItemDetailLayout`. It deliberately does not use `LayoutDefault`, because the page owns its layout.

## Key elements
- **Props**
  - `submitLabel` (required): the submit button text, already translated.
  - `backTo` and `backLabel`: the text link under the form. It renders only when both are set.
  - `size`: `'xl'` (default, `max-w-xl`) or `'md'` (`max-w-md`), taken from the `SIZE_CLASSES` map.
  - `submitColor`: defaults to `'primary'`. A destructive action passes `error`.
  - `submitTest`: the `data-test` hook on the submit button.
  - `loading`: makes the button spin and disables it, so a second submit is refused.
- **Slots**
  - `before`: above the form.
  - default: the fields.
  - `after-submit`: inside the form, under the button, intended for the blocking error.
  - `footer`: below the form, for example the OAuth buttons.
- **Emit**: `submit` is emitted from the form's `@submit.prevent`. The page owns validation and does the actual submitting.
- **Exposed**: `formElement`, a ref to the `<form>`. `useStructureFormValidation` uses it to focus the first invalid field.
- **Template**: a `v-card` with the `narrow-column p-8` classes, a `novalidate` form, and a block, large `v-btn` with `type="submit"`.

## Relationships
- None of the listed neighbors (`scripts/audit/check-clean.ts`, `scripts/mutation/baseline.ts`, `tests/support/e2e/touch.ts`) is referenced in this file's content, so no interaction with them is visible here.

## Notes
- `novalidate` turns off native browser validation. Validation is left to the page.
- The `after-submit` slot name is quoted in the `defineSlots` typing. An ESLint naming-convention disable comment covers it, because slot names are kebab-case in templates (`#after-submit`).
