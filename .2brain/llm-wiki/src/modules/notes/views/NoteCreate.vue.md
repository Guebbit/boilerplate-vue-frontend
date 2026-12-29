---
source: src/modules/notes/views/NoteCreate.vue
source_sha256: f1313acc03e68ad04a08b3a4a9ac826097eea21a20c09cf67ac48dc316cf25df
context_sha256: 3b5f62127c578ad3adda31c4cdb56ecb48ef8bcf3ada3d904ae2acc01efca696
generated_at: 2026-12-29T05:11:27.206539+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteCreate.vue

## Purpose
The "create note" page of the notes module. It renders a form (title and body) inside the shared `FormCard`, validates it, creates the note through the notes store, and navigates to the new note on success. A refusal that names a field lands on that field. Any other failure blocks the form in place with an inline alert.

## Key elements
- **Two script blocks**: a plain `<script>` sets the component `name` to `NoteCreatePage`. `<script setup>` holds the logic, because `<script setup>` cannot declare a name.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `showFormErrors` (aliased `showErrors`), `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It starts from `{ title: '', body: '' }` and validates against `noteFormSchema`.
  - It reads the `<form>` element lazily through `card.value?.formElement`.
  - It revalidates when `locale` changes.
  - On invalid input it shows a `generic.fix-errors` toast.
- **`submitForm`**:
  1. Clears any previous submit error.
  2. Runs `handleSubmit`, which builds the request body with `toRequestBody('CreateNoteBody', …)`. Empty fields are omitted rather than sent as `null`.
  3. Calls `createNote` from `useNoteStore`.
  4. On success, calls `markSaved()`, shows a success toast, and pushes the `NoteTarget` route with the new `id`. It skips the push if the page is already gone.
  5. On failure, reports the error in place if the page is gone. Otherwise `applyServerErrors` maps it to fields and falls back to `reportSubmitError` for unmapped errors.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a half-typed form is lost. The session check lets it tell a forced sign-out from a choice to leave.
- **`useBlockingError`**: gives `submitError`, `reportSubmitError` and `clearSubmitError`. The message defaults to `note-create-page.error-create`.
- **`usePageGone()`**: reports whether the page was left while the request was in flight.
- **Template**: `FormCard` (with `lock-fields`, a back link to `NotesList`, and a loading state tied to `isSubmitting`), a required note, a `v-text-field` for the title, a `v-textarea` for the body, and an `InlineErrorAlert`. Field errors are spread through `fieldErrorProps`, and only when `showErrors` is true.

## Relationships
- **`../store` (`useNoteStore`)**: `createNote` performs the API call. The module doc comment says the store owns the `Idempotency-Key`, so a retried submit reuses it.
- **`../schemas.ts`**: `noteFormSchema` drives client-side validation.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but this file does not import it directly.
- **`../tests/note-create-view.spec.ts`**: the spec for this view.
- **Other imports**: `FormCard`, `InlineErrorAlert`, `useSessionStore`, `routerLinkI18n`, the toolkit's `useNotificationsStore`, and the `use-blocking-error`, `use-page-gone` and `forms` utilities.

## Notes
- The `data-test` attributes (`note-title`, `note-body`, `note-create-error`, `required-note`) are hooks for tests.
- The navigation after a create is fire-and-forget (`void router.push`). A `NavigationFailure` therefore cannot turn a completed create into an error. Failed navigations are reported through `router.onError`.
- An ESLint disable on the `formElement` getter works around TypeScript-ESLint's inability to resolve the `FormCard` instance type.
- The initial values are empty strings rather than `{}`, so that erasing a field does not still count as dirty.
