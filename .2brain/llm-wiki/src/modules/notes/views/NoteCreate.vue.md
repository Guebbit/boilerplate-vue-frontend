---
source: src/modules/notes/views/NoteCreate.vue
source_sha256: f1313acc03e68ad04a08b3a4a9ac826097eea21a20c09cf67ac48dc316cf25df
context_sha256: 3b4c97c775c156f00a0d0b13ce4872d6015b96c444e9a4915df4b37472534eda
generated_at: 2026-12-29T06:06:08.030133+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteCreate.vue

## Purpose
The "create note" page of the notes module. It renders a title and body form inside the shared `FormCard`, validates it, creates the note through the notes store, and opens the new note on success. Failures either appear on the field they name or block the form in place.

## Key elements
- **Named component block**: a plain `<script>` exports `name: 'NoteCreatePage'`, because `<script setup>` cannot declare a name itself.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): supplies `form`, `formErrors`, `showFormErrors`, `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It starts from `{ title: '', body: '' }` and validates with `noteFormSchema`.
  - `revalidateOn: locale` re-validates when the language changes.
  - `onInvalid` shows a `generic.fix-errors` toast.
  - `formElement` is a getter that reads the `<form>` from the `FormCard` template ref.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a half-typed form is lost. It uses the session state to tell a forced sign-out from a user's choice. `markSaved()` lifts the guard after a successful save.
- **`useBlockingError`**: holds `submitError`, which is shown by `InlineErrorAlert`. It is cleared at the start of each submit.
- **`usePageGone`**: reports whether the page was left while the create request was in flight.
- **`submitForm`**: the submit handler.
  - Clears the previous error, then runs `handleSubmit`.
  - Builds the body with `toRequestBody('CreateNoteBody', { title, body })` and calls the store's `createNote`.
  - On success it calls `markSaved()`, shows a success toast and pushes the `NoteTarget` route with the new `id` through `routerLinkI18n`.
  - On error, if the page is gone it calls `reportSubmitError`. Otherwise `applyServerErrors` maps the error onto fields, and unmapped errors go to `reportSubmitError`.
- **Template**: a `FormCard` with `lock-fields`, a back link to `NotesList`, and the `loading` state bound to `isSubmitting`. It contains a required-fields note, a `v-text-field` for the title, a `v-textarea` for the body (6 rows) and the `InlineErrorAlert`. Field errors are shown through `fieldErrorProps` only when `showErrors` is true. The `data-test` attributes are `note-title`, `note-body`, `required-note` and `note-create-error`.

## Relationships
- **`../store` (`src/modules/notes/store.ts`)**: provides `useNoteStore().createNote`. The module doc says the store owns the `Idempotency-Key`, so a retried submit reuses it.
- **`../schemas.ts`**: provides `noteFormSchema`, which drives client-side validation.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but this file does not import or use it.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: it is a graph neighbor, but nothing in this file references it. It is probably a sibling view built on the same form pattern.
- **`src/modules/notes/tests/note-create-view.spec.ts`**: the spec for this view.
- **Shared pieces**: `FormCard`, `InlineErrorAlert`, `useLeaveGuard`, `useBlockingError`, `usePageGone`, `toRequestBody`, `fieldErrorProps`, `routerLinkI18n` and `useSessionStore`.

## Notes
- The navigation to the new note is fire-and-forget (`void router.push`). A `NavigationFailure` therefore cannot turn a completed create into an error, because vue-router reports it through `router.onError`.
- The note is only opened if `created` is truthy and the page has not been left.
- Empty fields are omitted from the request rather than sent as `null`.
- Initial values are empty strings rather than `{}`. This is so that erasing a field's text doesn't leave the form looking dirty.
- A submit error blocks the form in place instead of going to the toast queue, so it isn't missed if the visitor looked away.
