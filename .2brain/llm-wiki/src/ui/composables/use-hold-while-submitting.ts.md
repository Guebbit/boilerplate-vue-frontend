---
source: src/ui/composables/use-hold-while-submitting.ts
source_sha256: fe190aab4861546b3addaa3a90d683bf0b452c9c0d2afd6ba67d2fef2eaa9fbe
context_sha256: 9cb42be5e0ea0b3a00fcd953dde022d5081fdb36028e83828251dd69889124ea
generated_at: 2026-12-29T05:12:38.829190+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-hold-while-submitting.ts

## Purpose
Provides `holdWhileSubmitting`, a Vue composable that hydrates an edit form from a record without overwriting words the user has typed but not saved. It holds the form while a save is running and while it differs from its baseline. It also detects when the record changed underneath unsaved edits (a conflict), and it handles saves that got no answer, which may still have been stored by the server.

## Key elements
- **`holdWhileSubmitting(state, source, recordId, onLanded?)`**: the main export.
  - `state` is a `Pick` of `IStructureFormValidation` from `@guebbit/vue-toolkit`: `form`, `isDirty`, `isSubmitting`, `setForm`, `setInitialData`, `resetForm`.
  - `source` reads the record into the form's shape. It returns `undefined` until the record is loaded.
  - `recordId` identifies which record `source` reads. A different id always replaces the form.
  - `onLanded` is an optional callback. It runs when the record turns out to hold everything the form shows, though no answer said so, meaning a save that was thought lost was taken.
- **`HeldForm<T>`**: the return type.
  - `conflict` is a `ComputedRef<boolean>`. It is true when the record has a field the server changed to a value the form neither shows nor sent. The page is meant to lock Save until the form is reset.
  - `saved(sent)` is called once the server took a save. The record becomes the new baseline. Fields untouched since being sent take the stored value (the server may have trimmed it). Words typed since stay.
  - `refused()` is called when the server refused the last press. It drops the most recent entry from the tracked attempts.
- **Internal state**: `start` is the baseline record and `startId` is its id. `attempts` is a list of shallow copies of the form taken each time `isSubmitting` turns true. A sync watcher on `isSubmitting` records them.
- **Helpers**:
  - `asStored` and `same` compare values as the server would store them: strings are trimmed and null or undefined become `''`. The comparison uses lodash `isEqual`.
  - `isKnown` says whether a record field matches the baseline, or matches a value a press sent. A press only counts while the field is still changed from the baseline.
  - `takeFromRecord` writes selected record fields into the form with `setForm`.
  - `startFrom` sets a record as the baseline with `setInitialData`.

## Relationships
- `scripts/mutation/ci/merge.ts` is the only listed graph neighbor. This file shows no direct interaction with it.
- It builds on `useStructureFormValidation`'s state from `@guebbit/vue-toolkit`, and uses `vue` and `lodash-es`.
- The header points to `docs/understand/request-flow-strategies.md#forms-and-late-answers` for the background.

## Notes
- The hydration watcher is `immediate`. It watches `isSubmitting`, `isDirty`, `recordId`, and `JSON.stringify(source())`. The content is serialized so that a patch followed by a rollback, which changes only the record's identity, does not retrigger it.
- The watcher does nothing while submitting or when there is no record.
  - If the record id changed or the form is clean, it resets to the record and clears `attempts`.
  - If the form is dirty, it adopts the record only when every field is known. Otherwise it leaves the form alone, which can show up as `conflict`.
- `conflict` is false while submitting, when the form is clean, or when there is no record or baseline. A field counts as a conflict only if it is unknown and also differs from what the form shows.
- `saved` keeps only the last attempt, because a second request may still be unanswered. `refused` removes only the last one.
- Copies of the form are shallow because the form may hold a `File`.
