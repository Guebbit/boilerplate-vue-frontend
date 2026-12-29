---
source: src/modules/account/unfinished-sign-out.ts
source_sha256: 6ccd005a76f83bb9cfb237fc33064b2969891ca30a75dfbdfb742c45a2cdf2d6
context_sha256: fa873b06d371164a87502a1c9bb98a8e0acb8186f6b5e9ef84ee419efe060ade
generated_at: 2026-12-29T06:00:18.939997+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/unfinished-sign-out.ts

## Purpose
Handles a sign-out that the server did not confirm. It shows the layout loader while the server is asked, hides the current page when the sign-out is unconfirmed, and opens a dialog that offers to retry. The dialog is shown before navigating Home, because the Home route may not be loaded yet when there is no network.

## Key elements
- **`hidePageUntilNext(router)`**: sets `session.isEnding = true`. It registers a one-shot `router.afterEach` hook that resets the flag after the next successful navigation. Failed navigations are ignored.
- **`whileSigningOut(call)`**: turns on the `'core'` loading state in the core store and turns it off in `finally`. It returns the same promise outcome. It is not meant for sign-outs that may ask for the password first, because that prompt would open over the blocked screen.
- **`offerToFinishSignOut(router, isEverywhere = false)`**: the main export, wrapped in `singleFlight`.
  - It does nothing if `session.unconfirmedEnd` is falsy. A repeat call while the dialog is already up is dropped and resolves `undefined`.
  - Otherwise it hides the page and waits for `router.isReady()`. It then shows a confirm dialog with a retry button and a leave button. The message differs when `isEverywhere` is true.
  - On retry, it calls the bare `apiLogout()` inside `whileSigningOut`. If that works and `unconfirmedEnd` is clear, it does `location.replace` to the resolved Home URL, giving a fresh page. If another tab signed someone in meanwhile, it does a `router.push` to Home instead. If the call fails, the dialog is asked again.
  - On leave, it pushes Home.
  - The promise never rejects. Navigation errors are swallowed because `router.onError` opens the error page.

## Relationships
- Imports `useSessionStore` (`isEnding`, `unconfirmedEnd`), `useDialogStore` (`confirm`, `declineAll`), `useCoreStore` from `@guebbit/vue-toolkit`, `apiLogout` from `@api`, `translate`, `routerLinkI18n` and `singleFlight`.
- The neighbors `IdleSessionDialog.vue`, `ProfileSessions.vue`, `index.ts`, `routes.ts` and `tests/unfinished-sign-out.spec.ts` are related through the module graph. The file does not import any of them. The spec covers this file.
- More detail is in `docs/modules/account.md#unfinished-sign-out`.

## Notes
- The Home link is built inside `ask`, not at module load. On a direct visit the router sets the language only with its first page. It uses `force: true` because Home may already be the current address.
- A `watch` on `session.unconfirmedEnd` calls `dialogs.declineAll` if the state clears while the dialog is open, for example when the session ends by itself or someone signs in from another tab. The watcher is stopped once the dialog settles.
- The retry calls `apiLogout` directly and not the store's `logout`, because there is nothing left to clear.
- When `isEverywhere` is true, a retry can end only the current device's session.
