---
source: tests/unit/ui/form-image-upload.spec.ts
source_sha256: 622ac8d8a92cb0d4f96ae5418b60852e0a866192c2abbb7f56e9bbc45b155dee
context_sha256: 0b798911ff831a040010dbfb364cab2fe69e5ccecf5618a93dcaa6182f86ad4d
generated_at: 2026-12-15T05:41:32.627128+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/form-image-upload.spec.ts

## Purpose
Vitest unit spec for the `FormImageUpload.vue` molecule. Its main concern is the object-URL resource the component owns: `URL.createObjectURL` pins a picked blob in memory until `revokeObjectURL` is called. The spec asserts that no image leaks on replace, clear or unmount. It also pins the preview source, the progress bar and the field wiring.

## Key elements
- **`created` / `revoked` arrays and the `beforeEach` stubs**: replace `URL.createObjectURL` and `URL.revokeObjectURL` with counting mocks. They return `blob:mock/N` and record every URL minted or revoked, so a missing revoke can be observed.
- **`served()`**: builds the expected absolute image URL from `instance.defaults.baseURL` (the axios client) plus a fixed relative image path. It does not hard-code the URL, so the test can't agree with a stale `.env`.
- **`makeFile(name)`**: builds a small `image/png` `File`.
- **`mountUpload(props)`**: mounts `FormImageUpload` with the `vuetify` and `i18n` plugins.
- **Object-URL resource tests**:
  - Exactly one URL is minted per pick.
  - The old URL is revoked when the pick is replaced.
  - The URL is revoked when the field is cleared.
  - The URL is revoked on unmount.
  - Nothing is revoked if nothing was picked.
- **Preview tests**:
  - The existing image (`currentImageUrl`) is shown while nothing is picked.
  - A picked file takes precedence over the existing image.
  - No `img` renders when there is neither.
  - The preview falls back to the existing image once the pick is cleared.
- **Progress bar tests**:
  - The bar is hidden when `progress` is `undefined`.
  - It is shown at `0` and at `42`.
  - `42.6` rounds to `aria-valuenow="43"`.
  - `42` reports `"42"`.
- **Field tests**:
  - The `accept` attribute equals `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE`.
  - `errorMessages` are rendered.
  - `disabled` disables the file input.
  - An array `modelValue` is collapsed so the last `update:modelValue` emit is the single `File`.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to pass `[file]` as a `File` typed `modelValue` in the array-collapse test.
- `tests/support/unit/mounted-vm.ts`: supplies `nextRenderTick`, awaited after prop changes before assertions.
- `scripts/e2e/totp.ts`: the file doesn't import it or use it in any visible way. It is only a graph neighbor.
- Other dependencies: `@/ui/vuetify`, `@/i18n`, `ACCEPTED_IMAGE_ACCEPT_ATTRIBUTE` from `@/infrastructure/utils/uploads`, and the axios `instance` from `@/infrastructure/http/client`.

## Notes
- Progress-bar tests select by `[data-testid=upload-progress]`, not `.v-progress-linear`. Vuetify's `v-file-input` renders its own progress bar, so the class would match even when the component's bar is absent.
- `progress === 0` (started, nothing sent) must show the bar, while `undefined` (idle) hides it. A truthiness check would conflate them.
- Rounding is asserted through `aria-valuenow`, not the visible label. The label is a lazily loaded i18n message that renders as the raw key in unit tests.
- Array collapse exists because Vuetify types the file-input model as `File | File[] | null`, but every `imageUpload` field in the contract is a single file.
- The "revokes nothing" test covers the guard in `releaseObjectUrl`, which prevents revoking `undefined`.
