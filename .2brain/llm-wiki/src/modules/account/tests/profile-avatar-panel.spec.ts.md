---
source: src/modules/account/tests/profile-avatar-panel.spec.ts
generated_at: 2026-12-14T10:25:31.376694+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-avatar-panel.spec.ts

## Purpose
Vitest spec for `ProfileAvatar.vue`, the account avatar panel. It covers two behaviors: the remove button appears only when the account has a picture (`imageUrl`), and a picture write that fails with HTTP 412 (account changed since load) shows an in-place warning with a "reload latest" action that re-reads `/account`.

## Key elements
- `updateProfile` / `fetchProfile`: shared `vi.fn()` mocks standing in for the store's write and read, so tests can count calls.
- `profile`: a `ref<{ imageUrl?: string } | undefined>` that tests set before mounting.
- `vi.mock('../stores/profile.ts', ...)`: replaces `useAccountProfileStore` (from `src/modules/account/stores/profile.ts`) with a stand-in exposing `profile`, `uploadingAvatar` and `removingAvatar` (both `ref(false)`), `updateProfile`, and `fetchProfile`. This avoids needing a transport to seed the real store.
- `beforeEach`: sets a fresh active Pinia and clears all mocks.
- `mountPanel(imageUrl?)`: sets `profile` and mounts `ProfileAvatar` with the `vuetify` and `i18n` plugins.
- `describe('ProfileAvatar — the remove button')`:
  - The button (`[data-test=profile-avatar-remove]`) exists with a picture and is absent without one.
  - Two clicks before the first answer result in one `confirm` call (spied on `useDialogStore`) and one `updateProfile` call.
- `describe('ProfileAvatar — a picture write answered 412')`:
  - `PRECONDITION_FAILED`: a 412 problem built with `aProblem`.
  - `uploadRefused()`: rejects `updateProfile` with the 412, emits `update:modelValue` with a `File` on the `FormImageUpload` component, waits for `updateProfile` to be called, flushes promises, and returns the wrapper.
  - Tests:
    - An upload 412 shows `[data-test=profile-avatar-error]` with the `generic.error-stale-record` text and a `warning` class, plus the reload button.
    - A refused removal shows the same reload offer.
    - Clicking reload calls `fetchProfile(true)` and removes the reload button.
    - A 500 failure shows a non-empty plain error with no reload button.

## Relationships
- `src/modules/account/components/ProfileAvatar.vue`: the component under test, found by `data-test` selectors.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time, before the tests run.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)` to build the rejection envelope.
- `tests/support/unit/mounted-vm.ts`: provides `emitOn` to emit `update:modelValue` on the `FormImageUpload` component.
- Also imports `useDialogStore`, `i18n`, `vuetify`, and `FormImageUpload`. The profile store module is mocked rather than used.

## Notes
- The 412 tests mix `async/await` and promise chains. Several return promises instead of using `await`.
- The upload-refusal helper uses `vi.waitFor` to wait for `updateProfile` before flushing. The 500 test only calls `flushPromises`.
- `profile` is module-level state, and each `mountPanel` call overwrites it.
