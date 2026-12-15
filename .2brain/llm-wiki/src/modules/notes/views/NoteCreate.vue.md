---
source: src/modules/notes/views/NoteCreate.vue
source_sha256: 39b35be6cffaf15d49f12367aa081b984bad235c705a7b1f78a693f5f84c2466
context_sha256: 3b4c97c775c156f00a0d0b13ce4872d6015b96c444e9a4915df4b37472534eda
generated_at: 2026-12-14T10:57:16.786642+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteCreate.vue

## Purpose
Create-note page for the notes module. It renders a title/body form inside the shared `FormCard`, validates it against `noteFormSchema`, creates the note through the notes store, and navigates to the new note. Field-specific server refusals are shown on the matching field. Any other API failure blocks the form in place with an inline alert.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'NoteCreatePage'`, so devtools and `<KeepAlive>` see a stable name. `<script setup>` can't declare one.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `showFormErrors` (aliased `showErrors`), `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It is configured with `noteFormSchema`.
  - `formElement` is a getter over the `FormCard` ref, so the `<form>` element is resolved lazily.
  - `revalidateOn: locale` revalidates when the locale changes.
  - `onInvalid` shows a `generic.fix-errors` toast.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a dirty form is lost. `markSaved()` lifts the guard after a successful save. The session lets it distinguish a forced sign-out from a user's choice.
- **`useBlockingError()`**: supplies `submitError`, `reportSubmitError` and `clearSubmitError` for the in-place error alert.
- **`submitForm`**:
  1. Clears any previous submit error.
  2. Runs `handleSubmit`, which builds the body with `toRequestBody('CreateNoteBody', { title, body })` and calls `createNote`.
  3. On success it calls `markSaved()`, shows a `note-create-page.success-create` toast, and pushes to the `NoteTarget` route with the created `id`, wrapped in `routerLinkI18n`.
  4. On failure it calls `applyServerErrors`, with `onUnmapped` reporting the error through `reportSubmitError`.
- **Template**: a `FormCard` containing a required-fields note, a `v-text-field` (`note-title`), a `v-textarea` (`note-body`, 6 rows) and an `InlineErrorAlert` (`note-create-error`). Field errors go through `fieldErrorProps`, and only appear when `showErrors` is true. The card's back link goes to `NotesList`.

## Relationships
- **`src/modules/notes/schemas.ts`**: `noteFormSchema` drives client-side validation.
- **`src/modules/notes/store.ts`**: `useNoteStore().createNote` performs the create. The module comment says the store owns the `Idempotency-Key`, so a retried submit reuses it.
- **`src/modules/notes/tests/note-create-view.spec.ts`**: the spec for this view.
- **`src/infrastructure/utils/logger.ts`** and **`src/modules/account/views/TwoFactorChallenge.vue`**: the graph lists them as neighbors, but this file doesn't import or reference either directly.
- Other imports (not graph neighbors):
  - Session store, error and request helpers, UI pieces and Vuetify/i18n helpers: `FormCard`, `InlineErrorAlert`, `use-leave-guard`, `fieldErrorProps` and `routerLinkI18n`.

## Notes
- Navigation is fire-and-forget (`void router.push(...)`), so a `NavigationFailure` can't turn a completed create into an error. Failures are reported through `router.onError`. The push only happens if `createNote` returned a value.
- Empty fields are omitted from the request body rather than sent as `null`, since a create has nothing to clear.
- API failures block the form inline instead of going to the toast queue, because the visitor may have looked away from it.
- A scoped ESLint disable on `formElement` works around TypeScript-ESLint failing to resolve the `FormCard` template-ref instance type.
