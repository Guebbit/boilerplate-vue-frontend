---
source: src/ui/molecules/FormImageUpload.vue
source_sha256: f467f6441998c4335cc7f8d0de33cd95fd39b25a19daac5256eed07411d9abc8
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:29:23.012699+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/FormImageUpload.vue

## Purpose
An image picker field for forms. It wraps Vuetify's `v-file-input` and adds a live preview of the picked file (or the record's existing image on an edit form). It also shows an optional upload-progress bar that the parent controls through a prop.

## Key elements
- **Props**
  - `label` and `hint` override the default i18n copy.
  - `currentImageUrl` is the stored image shown as the initial preview.
  - `errorMessages` is the same validation prop other fields take. It is passed through `fieldErrorProps`.
  - `progress` is a 0–100 value. `undefined` hides the bar, which is different from `0`.
  - `disabled` disables the picker.
- **`pickedFile`** is a `defineModel<File | undefined>()`. It holds the single picked file.
- **`normaliseSelection(value)`** collapses an array selection to its first `File`. It returns `undefined` if nothing usable was picked.
- **`objectUrl` / `releaseObjectUrl()`** hold the `URL.createObjectURL` blob URL in a ref and revoke it.
  - The URL is revoked on every selection change before a new one is created, and on `onBeforeUnmount`.
  - A ref is used instead of a computed so that old URLs are not leaked.
- **`watch(pickedFile)`** keeps `objectUrl` in sync. If the model was set to an array, it writes the single file back into the model.
- **`previewSource`** is `resolveImageUrl(objectUrl ?? currentImageUrl)`. The `<img>` is rendered only when it has a value.
- **`isUploading` / `progressPercent`** drive the `v-progress-linear`, which has `data-testid="upload-progress"`. The percent is rounded.

## Relationships
No graph neighbors are listed, so this file has no tracked dependency-graph relationships. The only runtime dependencies visible in the file are the `vue` and `vue-i18n` packages (the latter for the `image-upload-form.*` keys), plus Vuetify's global `v-file-input` and `v-progress-linear` components.

## Notes
- `resolveImageUrl` is needed for the stored image. The API returns a path relative to itself, and a bare `/images/…` would resolve against the app's origin and 404.
- The progress bar uses `data-testid` rather than a class. `v-file-input` renders its own internal `.v-progress-linear`, so a class selector would match even when this bar is absent.
- The `prepend-icon` is blanked and `$upload` is used as the inner icon. The input is `clearable`, and the hint is always shown (`persistent-hint`).
- The comments say the component is meant to work with `useStructureFormValidation`'s `formErrors` / `showFormErrors` pair.
