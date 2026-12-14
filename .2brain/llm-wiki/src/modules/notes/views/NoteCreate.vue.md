---
source: src/modules/notes/views/NoteCreate.vue
source_sha256: 39b35be6cffaf15d49f12367aa081b984bad235c705a7b1f78a693f5f84c2466
context_sha256: 3b5f62127c578ad3adda31c4cdb56ecb48ef8bcf3ada3d904ae2acc01efca696
generated_at: 2026-12-14T08:25:20.002416+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteCreate.vue

## Purpose
The "create note" page of the notes module. It renders a title and body form inside the shared `FormCard`, validates it, creates the note through the notes store, and then navigates to the new note's page. A server error that names a field is shown on that field. Any other error blocks the form in place with an inline alert.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'NoteCreatePage'`, so the component has a stable name for devtools and `<KeepAlive>`. `<script setup>` cannot declare a name itself.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `showFormErrors` (aliased `showErrors`), `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It is validated against `noteFormSchema`.
  - `formElement` is a getter that reads `card.value?.formElement`, so the `<form>` is resolved lazily from `FormCard`.
  - `revalidateOn: locale` re-validates when the locale changes.
  - `onInvalid` shows a `generic.fix-errors` toast.
- **`card`**: a template ref to the `FormCard` instance.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a dirty form is lost on navigation. `markSaved` lifts the warning after a successful save. The session getter lets the guard distinguish a forced sign-out from a user's choice.
- **`useBlockingError()`**: supplies `submitError`, `reportSubmitError` and `clearSubmitError` for the in-place error state.
- **`submitForm`**:
  1. Clears any previous submit error.
  2. Runs `handleSubmit`, which builds the body with `toRequestBody('CreateNoteBody', { title, body })`. This omits empty fields instead of sending `null`.
  3. Calls `createNote(body)`.
  4. On success, calls `markSaved()`, shows the `note-create-page.success-create` toast, and pushes the `NoteTarget` route with `created.id`. The push is fire-and-forget (`void`), so a navigation failure does not turn a completed create into an error.
  5. On failure, calls `applyServerErrors(error, { onUnmapped: () => reportSubmitError(error) })`.
- **Template**: `FormCard` wraps a required-fields note, a `v-text-field` (`note-title`), a `v-textarea` (`note-body`, 6 rows) and an `InlineErrorAlert` (`note-create-error`). Field errors go through `fieldErrorProps` and are shown only when `showErrors` is true. `FormCard` also gets a submit label, a back link to `NotesList`, and `isSubmitting` as its loading state.

## Relationships
- **`src/modules/notes/schemas.ts`**: supplies `noteFormSchema`, which drives the form validation.
- **`src/modules/notes/store.ts`**: supplies `useNoteStore().createNote`, which performs the create. The header comment says the store owns the `Idempotency-Key`, so a retried submit reuses it.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file doesn't import or use it directly.
- **`src/modules/notes/tests/note-create-view.spec.ts`**: the spec for this view. The `data-test` attributes (`note-title`, `note-body`, `required-note`, `note-create-error`) are the hooks it can target.
- **Other collaborators**: `useSessionStore`, `useLeaveGuard`, `useBlockingError`, `toRequestBody`, `routerLinkI18n`, `fieldErrorProps`, `FormCard`, `InlineErrorAlert`, and the toolkit's `useNotificationsStore`.
- **Routes**: it links to `NotesList` and `NoteTarget`.

## Notes
- Both fields are marked required in the UI (an `*` in each label), but the form's validity is decided by `noteFormSchema`, not by this file.
- The `eslint-disable` comments cover typing limits: TypeScript-ESLint cannot resolve the `FormCard` instance type, and the `router.push` promise is intentionally not awaited.
