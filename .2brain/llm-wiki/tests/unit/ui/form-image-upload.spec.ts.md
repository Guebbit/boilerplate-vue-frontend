---
source: tests/unit/ui/form-image-upload.spec.ts
generated_at: 2026-12-14T09:27:40.187022+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/form-image-upload.spec.ts

## Purpose
Unit tests for `FormImageUpload.vue`, the image-picker molecule. The file's focus is the component's ownership of a resource: `URL.createObjectURL` pins a blob in memory until `revokeObjectURL` is called. The leaks this can cause don't fail any assertion elsewhere and aren't visible in the UI, so they are asserted here against a counted stub. The spec also pins the progress-bar semantics and the collapsing of array selections to a single file.

## Key elements
- **`created` / `revoked` arrays and the `beforeEach` stub**: `beforeEach` replaces `URL.createObjectURL` and `URL.revokeObjectURL` with mocks that record minted URLs (`blob:mock/N`) and revoked URLs, so a missing revoke can be observed.
- **`served()`**: builds the expected preview `src` for a stored image from `instance.defaults.baseURL` (the axios instance) plus a fixed image path (`/images/existing.png` in the tests), not from a hard-coded absolute URL. The preview prefixes the API's own origin, because the API returns paths relative to itself.
- **`makeFile(name)`**: builds a small `image/png` `File`.
- **`mountUpload(props)`**: mounts `FormImageUpload` with the `vuetify` and `i18n` plugins.
- **Test groups**:
  - *The object-URL resource*: mints one URL per pick. Revokes the previous URL on replace, on clear, and on unmount. Revokes nothing if nothing was picked.
  - *The preview*: shows the existing image when nothing is picked, prefers the picked file, renders no `img` when there is neither, and falls back to the existing image after a clear.
  - *The progress bar*: hidden when `progress` is `undefined`, shown at `0` and at `42`. `aria-valuenow` is `'43'` for `42.6` and `'42'` for `42`.
  - *The field*: the `accept` attribute equals `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`, `errorMessages` are rendered, `disabled` disables the file input, and an array `modelValue` emits a single `File` via `update:modelValue`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to pass `[file]` as a `modelValue` in the array-collapse test.
- `tests/support/unit/mounted-vm.ts`: supplies `nextRenderTick(wrapper)`, awaited after prop changes before asserting.
- `scripts/e2e/totp.ts`: no interaction is visible in this file.
- Other modules it imports (not graph neighbors): the component under test, `@/ui/vuetify`, `@/i18n`, `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` from `@/infrastructure/utils/uploads`, and the axios `instance` from `@/infrastructure/http/client`.

## Notes
- The progress bar is selected by `[data-testid=upload-progress]`, not `.v-progress-linear`. Vuetify's `v-file-input` renders its own progress bar, so the class would match even when the component's bar is absent.
- Progress is asserted via `aria-valuenow` rather than the label text, because the i18n dictionary is lazily loaded and the label renders as a raw key in unit tests.
- The array-selection test exists because Vuetify types the model as `File | File[] | null`, while every `imageUpload` field in the contract is a single file.
- The "revokes nothing" test guards against `releaseObjectUrl` revoking `undefined` when no file was ever picked.
