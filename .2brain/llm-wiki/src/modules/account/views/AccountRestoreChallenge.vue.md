---
source: src/modules/account/views/AccountRestoreChallenge.vue
source_sha256: 995b240a659cf6a30e25a7d281402871078e597da66e1956b96e464df353bdc3
context_sha256: ffd77f7ade8488c20940c650398c1845ca58cdc4ea7506ab7c4529fa9f15bec0
generated_at: 2026-12-14T10:33:20.529717+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/AccountRestoreChallenge.vue

## Purpose
Guest-route page shown as the last step of a sign-in to an account that is in its deletion grace period. Credentials have already been verified but no session exists yet. The visitor can restore the account, which redeems the claim check, starts a session and redirects as a normal login would. Or they can leave, and the account is erased on schedule. A visitor who arrives with no pending offer (a reload or bookmark) is sent back to `Login`.

## Key elements
- **Named script block**: exports `name: 'AccountRestoreChallengePage'`. This gives devtools and `<KeepAlive>` a stable name, because `<script setup>` cannot declare one.
- **`pending` / `loading`**: refs taken from the deletion-restore store via `storeToRefs`. `pending` is the offer on screen (it exposes `purgeAt`). `loading` is true while a call is in flight.
- **`restore`**: the whole store, used for its `restoreAndSignIn()` and `clear()` actions.
- **`onMounted`**: if there is no `pending` offer, it calls `router.replace` to `Login`.
- **`handleRestore`**: clears any prior error, calls `restore.restoreAndSignIn()`, then `redirectAfterLogin()`. A failure goes to `reportRestoreError`, so a refusal blocks in place.
- **`handleLeave`**: calls `restore.clear()` and pushes to `Home`. The account stays locked and is erased on schedule.
- **`onUnmounted(restore.clear)`**: ensures a spent or abandoned offer does not survive to the next visit.
- **Template**: renders only when `pending` is set. It shows a title, an intro with the purge date from `formatDeadline(pending.purgeAt)`, a primary Restore button (with loading state), an `InlineErrorAlert` for the restore error, and a text "Leave" button that is disabled while loading. The `data-test` hooks are `account-restore-challenge-restore`, `-error` and `-leave`.

## Relationships
- `src/modules/account/stores/deletion-restore.ts`: provides `useAccountDeletionRestoreStore`, the source of `pending` and `loading` and of the `restoreAndSignIn` and `clear` actions.
- `src/modules/account/composables/use-post-login-redirect.ts`: `usePostLoginRedirect().redirectAfterLogin` sends the user to their intended destination after a successful restore.
- `src/modules/account/tests/account-restore-challenge-view.spec.ts`: the spec for this view.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor, but this file does not import it directly.
- Other imports: `useBlockingError`, `formatDeadline`, `InlineErrorAlert`, `routerLinkI18n`, and `vue-i18n`, `vue-router` and `pinia`.

## Notes
- The restore error is a "blocking" error on the button itself, not a field error, because a spent or expired claim check names no field.
- Navigation promises are deliberately not awaited in `onMounted`. The eslint disable comment says failures are reported via `router.onError`.
- The store is cleared on unmount as well as on leave, so the offer cannot be reused by revisiting the route.
