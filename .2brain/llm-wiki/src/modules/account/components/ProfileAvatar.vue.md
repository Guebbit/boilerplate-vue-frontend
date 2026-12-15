---
source: src/modules/account/components/ProfileAvatar.vue
source_sha256: a37076197dfba35f894ba7412cae412dbf7aab9496d6e8fd2d09063bae9ea8cd
context_sha256: 551bece64d1b6232698d35c1b14ca9aeb4a8a9560bd2d4a600c78d02e17b8a6e
generated_at: 2026-12-14T10:08:15.570064+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileAvatar.vue

## Purpose
The profile picture panel of the account profile page. It offers an image picker that uploads immediately on selection (no separate save step, since the picture is not part of the details form) and a button to remove the current picture. Upload and remove share a single blocking-error display next to the picker.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'ProfileAvatar'`, giving the SFC a stable name for devtools and `<KeepAlive>`, which `<script setup>` cannot declare itself.
- **`pickedFile` / `errorMessage`**: the `FormImageUpload` model value and the client-side validation message for it.
- **`watch(pickedFile)`**: on a new pick, it clears the previous error and stale state, then validates the file with `imageUploadSchema.safeParse`. An invalid file sets `errorMessage` and resets the pick. A valid file is sent through `trackUpload(...)` as `updateProfile({ imageUpload: file }, options)`, which toasts success, routes failures to `reportAvatarFailure`, and always resets `pickedFile` to `undefined` in `finally`.
- **`handleRemove`**: wrapped in `singleFlight`. It asks for confirmation through `useDialogStore().confirm`, then calls `updateProfile({ imageUrl: null })`, toasts on success and reports failures.
- **`busy`**: computed from `uploadingAvatar || removingAvatar`. It disables both the picker and the remove button.
- **`useBlockingError()`**: provides the shared `avatarError` message plus `reportAvatarError`, `warnAvatarError` and `clearAvatarError`.
- **`useStaleRecord(...)`**: handles a 412 response. It provides `isStale`, `handleStaleSave`, `reloadLatest` and `clearStale`, and reloads via `profileStore.fetchProfile(true)`.
- **`reportAvatarFailure`**: treats a 412 as the stale warning, and any other error as a blocking error.
- **Template**: a title, `FormImageUpload` (with `current-image-url`, `progress`, and field-error props), a remove `v-btn` shown only when `profile?.imageUrl` exists, an `InlineErrorAlert` (warning type when stale, otherwise error), and a "reload latest" button shown when stale. `data-test` attributes: `profile-avatar-input`, `profile-avatar-remove`, `profile-avatar-error`, `profile-avatar-reload-latest`.

## Relationships
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` supplies `profile`, the `uploadingAvatar` and `removingAvatar` flags, `updateProfile` and `fetchProfile`.
- **`src/modules/account/views/Profile.vue`**: the page that hosts this panel. The comments say its details form skips hydrating while dirty, so a stale reload here does not wipe typed input.
- **`src/modules/account/tests/profile-avatar-panel.spec.ts`**: tests for this panel, which likely rely on the `data-test` hooks above.
- **`src/modules/account/index.ts`**: the module entry in the same directory tree. The file itself shows no direct interaction with it.
- **Shared dependencies**: `FormImageUpload`, `InlineErrorAlert`, `useAxiosUploadProgress`, `useBlockingError`, `useStaleRecord`, `singleFlight`, `imageUploadSchema`, `useDialogStore`, and the `useNotificationsStore` toasts from `@guebbit/vue-toolkit`.

## Notes
- `imageUrl: null` means "remove the picture", `undefined` means "not sent" (the stored picture stays), and `''` must never be sent, because the contract's `minLength: 1` rejects it with a 422.
- Client-side validation is for the message, not security. The backend's upload limiter and image pipeline are the real gate.
- Only a new pick clears the last failure. Clearing on the `undefined` reset after an upload would wipe the warning the failure just raised.
- `busy` prevents concurrent `PATCH /account` requests from racing each other's responses and refetches.
- The `{ imageUpload, ...rest }` split mirrors `src/modules/users/store.ts`. See `docs/understand/request-flow.md` for the blocking-error approach.
