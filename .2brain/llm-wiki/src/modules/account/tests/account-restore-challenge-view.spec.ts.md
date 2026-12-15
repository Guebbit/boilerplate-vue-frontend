---
source: src/modules/account/tests/account-restore-challenge-view.spec.ts
source_sha256: 76f2b4dedd2332b438bd88cf365eb33f02adc4afc24868471bceb45d90a8fb0f
context_sha256: fb304087a010a92076443176b42fde18f6156c5609bf68ec9accceb7a8f03a23
generated_at: 2026-12-14T10:16:50.552118+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/account-restore-challenge-view.spec.ts

## Purpose
Vitest component spec for the `AccountRestoreChallenge` view, the page that offers a visitor whose account is scheduled for deletion the chance to restore it. It checks that the page shows the erasure date, restores through the store and redirects like a normal login, lets the visitor decline, shows a refused claim check inline, and redirects to `Login` when there is no offer.

## Key elements
- **`mountPage(offer = true)`**: Helper that, when `offer` is true, seeds the restore store via `beginOAuth({ purgeAt, expiresAt })`, then mounts `AccountRestoreChallenge` with the Vuetify and i18n plugins. Passing `false` mounts with no offer.
- **`vi.hoisted` mocks (`push`, `replace`, `redirectAfterLogin`)**: Shared spies so tests can see where the page navigated.
- **`vue-router` mock**: `useRoute` returns an empty query, and `useRouter` returns `{ push, replace }`.
- **`usePostLoginRedirect` mock** (`src/modules/account/composables/use-post-login-redirect.ts`): Provides `redirectAfterLogin`.
- **`beforeEach`**: Creates a fresh Pinia, clears mocks, resolves `push` and `redirectAfterLogin`, and awaits `loadLocale('en')`.
- **Test cases**:
  - Shows the year, a time (`\d{1,2}:\d{2}`) and the text "scheduled for deletion".
  - Clicking `[data-test=account-restore-challenge-restore]` calls `restoreAndSignIn` once, then `redirectAfterLogin` once.
  - A rejected `restoreAndSignIn` (401 `UNAUTHORIZED`, "expired") renders the message in `[data-test=account-restore-challenge-error]` and does not call `redirectAfterLogin`.
  - Clicking `[data-test=account-restore-challenge-leave]` clears `pending` in the store and calls `push` once with a route named `Home`.
  - With no offer, `replace` is called once with a route named `Login`.

## Relationships
- **`src/modules/account/views/AccountRestoreChallenge.vue`**: The component under test, driven through its `data-test` selectors.
- **`src/modules/account/stores/deletion-restore.ts`**: `useAccountDeletionRestoreStore` supplies the offer state (`beginOAuth`, `pending`). `restoreAndSignIn` is spied on to simulate success or failure.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at module load, before the mocks and tests, to wire modules into the core app.

## Notes
- The test mocks `vue-router` and the post-login redirect composable, so navigation is only observed through spies and no real router runs.
- `restoreAndSignIn` is spied on after the page is mounted. This works because the spy is installed on the store instance before the click.
- Tests that need an offer rely on the store's `pending` state. The no-offer test does not seed it.
