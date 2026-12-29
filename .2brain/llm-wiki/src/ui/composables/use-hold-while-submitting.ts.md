---
source: src/ui/composables/use-hold-while-submitting.ts
source_sha256: fe190aab4861546b3addaa3a90d683bf0b452c9c0d2afd6ba67d2fef2eaa9fbe
context_sha256: 043aa9efd30f4c577f5df69eb7485e24dc5f6f66f5b0cd9efe71636315f0c1db
generated_at: 2026-12-29T06:14:05.021417+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-hold-while-submitting.ts

## Purpose
Provides `holdWhileSubmitting`, a composable that fills an edit form from its record without overwriting words the person has typed but not saved. The form is held (not re-hydrated) while a save is running and while it differs from its starting baseline. If the record changes under unsaved edits, that is reported as a conflict for the page to show. A save the server accepted becomes the new baseline. A save that got no answer may still have been stored, so what it sent is not treated as a colleague's change.

## Key elements
- **`holdWhileSubmitting(state, source, recordId, onLanded?)`**: the main export.
  - `state` is a `Pick` of `IStructureFormValidation` from `@guebbit/vue-toolkit` (`form`, `isDirty`, `isSubmitting`, `setForm`, `setInitialData`, `resetForm`).
  - `source` reads the record into the form's shape, and is `undefined` until the record loads.
  - `recordId` identifies the record. A different id always replaces the form.
  - `onLanded` is called when the record turns out to hold everything the form shows, although no answer said so (a save thought lost was taken).
- **`HeldForm<T>`**: the return type, with three members:
  - `conflict`: a `ComputedRef<boolean>`, true when a record field changed to a value the form neither shows nor sent. The page locks Save until the form is reset.
  - `saved(sent)`: call once the server took a save. The record becomes the new start. Fields untouched since sending take the stored value (which may be trimmed), and words typed since stay.
  - `refused()`: call when the server refused the last press. It drops the last recorded attempt, so the same value seen later counts as somebody else's.
- **Internal state**:
  - `start` and `startId` hold the baseline record and its id.
  - `attempts` is the list of form snapshots taken each time `isSubmitting` turns true. The watcher on it uses `flush: 'sync'`.
- **`asStored` / `same`**: compare values as the server would store them. Strings are trimmed, and null or undefined become `''`. Comparison is done with lodash `isEqual`.
- **`isKnown`**: a record field is "known" if it equals the baseline value, or equals a value a press sent. A sent value counts only while the person still has the field changed from the baseline.

## Relationships
- Depends on `vue` (`computed`, `shallowRef`, `watch`), `lodash-es` (`isEqual`) and the `IStructureFormValidation` type from `@guebbit/vue-toolkit`.
- The doc comment points to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
- The graph lists `scripts/mutation/ci/merge.ts` and `tests/cross-cutting/module-map.spec.ts` as neighbors. The file content shows no direct interaction with either, so the link is likely only structural, such as a mutation-testing script or a module-map test that covers it.

## Notes
- The main watcher is `immediate` and tracks `isSubmitting`, `isDirty`, `recordId` and `JSON.stringify(source())`. It tracks the record's content rather than its identity, so a patch and its rollback do not trigger it.
- The watcher does nothing while submitting or when `source()` is `undefined`. It also does nothing when the same record is unchanged from the baseline.
- If the record is different or the form is not dirty, the watcher re-baselines (`setInitialData`), clears `attempts` and calls `resetForm`.
- If the form is dirty, the watcher adopts the record only when every record field is known. Fields still as sent take the stored value, the baseline moves, and `attempts` is cleared. `onLanded` fires if the form is no longer dirty afterwards.
- `saved` keeps only the last attempt, because an earlier request's answer may still be pending. `refused` removes the last one.
- Attempt snapshots are shallow copies because the form may hold a `File`.
- `conflict` is false while submitting, when the form is not dirty, or before the record or baseline exists.
