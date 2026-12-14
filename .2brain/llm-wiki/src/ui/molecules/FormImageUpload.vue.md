---
source: src/ui/molecules/FormImageUpload.vue
source_sha256: f467f6441998c4335cc7f8d0de33cd95fd39b25a19daac5256eed07411d9abc8
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:07.750546+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/FormImageUpload.vue

## Purpose
An image picker field for forms. It wraps Vuetify's `v-file-input`, shows a live preview of the chosen file (or the record's existing image on an edit form), and optionally shows an upload-progress bar controlled by the parent.

## Key elements
- **Props**
  - `label` and `hint` fall back to i18n copy. The default hint includes `MAX_UPLOAD_SIZE_LABEL`.
  - `currentImageUrl` is the existing image, shown as the initial preview until the user picks a file.
  - `errorMessages` is passed through `fieldErrorProps()`, so the field composes with `useStructureFormValidation`'s `formErrors` / `showFormErrors`.
  - `progress` is a 0–100 upload completion value. `undefined` hides the bar, while `0` shows an empty bar.
  - `disabled` disables the picker.
- **`pickedFile`**: a `defineModel<File | undefined>()` holding the selected file.
- **`normaliseSelection`**: collapses an array selection from `VFileInput` to a single `File`, or `undefined`.
- **`objectUrl` / `releaseObjectUrl`**: `objectUrl` is a ref holding the `URL.createObjectURL` result for the picked file. `releaseObjectUrl` revokes it and clears the ref.
- **`watch(pickedFile)`**: revokes the old URL, mints a new one if a file is selected, and writes a single file back to the model if the value was an array.
- **`onBeforeUnmount(releaseObjectUrl)`**: frees the blob when the component unmounts.
- **`isUploading` / `progressPercent`**: `isUploading` is true when `progress !== undefined`. `progressPercent` is the rounded percentage.
- **`previewSource`**: `resolveImageUrl(objectUrl ?? currentImageUrl)`.
- **Template**: a `v-file-input` restricted to `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`, an `<img>` preview rendered only when `previewSource` exists, and a `v-progress-linear` (`data-testid="upload-progress"`) rendered only while uploading.

## Relationships
No graph neighbors are listed, so no interactions with other project files are documented here. The component is self-contained within the dependency graph.

## Notes
- The object URL lives in a ref rather than a computed. A computed would mint a new URL on every re-evaluation and leak the previous ones. The old URL is revoked before the new one is created, including when the selection is cleared.
- `resolveImageUrl` is applied to the stored image URL because the API returns paths relative to itself. A bare `/images/…` in `src` would otherwise resolve against the app's origin and 404 when the two differ. It does nothing to an object URL.
- The model is collapsed to a single `File`, since the contract's `imageUpload` fields declare a single file.
- The progress bar uses `data-testid` because `v-file-input` renders its own internal `.v-progress-linear`. A class-based test selector would match that one and pass even if this bar were missing.
