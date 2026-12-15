---
source: tests/unit/ui/form-image-upload.spec.ts
source_sha256: 622ac8d8a92cb0d4f96ae5418b60852e0a866192c2abbb7f56e9bbc45b155dee
context_sha256: 0b798911ff831a040010dbfb364cab2fe69e5ccecf5618a93dcaa6182f86ad4d
generated_at: 2026-12-14T12:43:53.719362+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/form-image-upload.spec.ts

## Purpose
Vitest unit spec for the `FormImageUpload.vue` molecule. Its main concern is the object-URL resource the component owns. `URL.createObjectURL` pins a picked blob in memory until `revokeObjectURL` runs, and a missed revoke leaks an image without any visible symptom. The spec also covers the preview, the progress bar, and the field wiring.

## Key elements
- **`created` / `revoked` arrays and the `beforeEach` stub**: `beforeEach` replaces `URL.createObjectURL` and `URL.revokeObjectURL` with counting mocks. Minted URLs look like `blob:mock/N`. A revoke that never happened therefore shows up in the arrays.
- **`served()`**: builds the expected preview `src` from `instance.defaults.baseURL` (the axios client) plus an existing-image path. The expectation follows the real API origin instead of a hard-coded value.
- **`makeFile(name)`**: builds a small PNG `File`.
- **`mountUpload(props)`**: mounts `FormImageUpload` with the `vuetify` and `i18n` plugins.
- **Object-URL resource tests**:
  - Mint exactly one URL per pick.
  - Revoke the old URL when a pick is replaced, when the field is cleared, and on unmount.
  - Revoke nothing if nothing was picked.
- **Preview tests**:
  - Show the existing image when nothing is picked.
  - Prefer the picked file's blob URL over the existing image.
  - Render no `<img>` when there is neither.
  - Fall back to the existing image after the pick is cleared.
- **Progress bar tests**:
  - Hidden when `progress` is undefined.
  - Shown at `0` and at `42`.
  - `42.6` renders `aria-valuenow="43"`.
  - `42` renders `aria-valuenow="42"`.
- **Field tests**:
  - The `accept` attribute equals `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`.
  - `errorMessages` are rendered.
  - `disabled` reaches the file input.
  - An array model value is collapsed so the last `update:modelValue` emit is the single `File`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to pass `[file]` as a `modelValue` for the array-collapse test.
- `tests/support/unit/mounted-vm.ts`: supplies `nextRenderTick(wrapper)`, awaited after prop changes.
- `scripts/e2e/totp.ts`: the file imports nothing from it, so there is no real interaction.
- Other modules the spec imports, none of them graph neighbors:
  - `@/ui/vuetify`
  - `@/i18n`
  - `@/infrastructure/utils/uploads` (`ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`)
  - `@/infrastructure/http/client` (`instance`)

## Notes
- The progress bar is selected by `data-testid=upload-progress`, not `.v-progress-linear`. Vuetify's `v-file-input` renders its own progress bar, so the class would match whether or not the component's bar is present.
- Progress rounding is asserted on `aria-valuenow`, not on the visible label. The label is an i18n message from a lazily loaded dictionary, so it renders as the raw key in unit tests.
- `progress === 0` must show the bar and `undefined` must hide it. A truthiness check would get this wrong.
- Array collapse exists because Vuetify types the file input model as `File | File[] | null`, while every `imageUpload` field in the contract is a single file.
