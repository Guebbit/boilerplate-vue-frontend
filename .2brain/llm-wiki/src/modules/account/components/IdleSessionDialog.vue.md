---
source: src/modules/account/components/IdleSessionDialog.vue
source_sha256: 1356a100286580ae72ac083876b55c1a03cec5149a323248b8b2d222e7a18d68
context_sha256: 62d9fea3eee8b2d7d4e568f283f9381e2139ee3b834cf5cd7b5ba3b91ccd9025
generated_at: 2026-12-29T05:55:55.618505+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/IdleSessionDialog.vue

## Purpose
The "still there?" prompt for the staff idle timeout. It is mounted once by `LayoutDefault.vue`. It counts down using the server's own numbers (`idle` and `lifetimeEndsAt` from the credential store) and opens two minutes before the session would end. It warns before whichever limit ends the session first, as a courtesy (WCAG 2.2.1). The server enforces both limits either way.

## Key elements
- **`idle` / `lifetimeEndsAt` / `idleSignal`**: read from the credential store through `storeToRefs`. For a customer both are `undefined`, and the dialog stays closed.
- **`WARN_BEFORE_MS`**: the warning window, 120 000 ms.
- **`now` and `ticker`**: `now` is refreshed once a second by `setInterval`, which starts in `onMounted` and is cleared in `onUnmounted`. This lets the countdown be a plain computed.
- **`idleRemainingMs`, `capRemainingMs`, `capFirst`, `remainingMs`**: time left on each limit. `capFirst` is true when the lifetime cap ends the session first, or when there is no idle clock.
- **`isOpen`**: true when `remainingMs` is above 0 and within the warning window, unless `capFirst` is true and the cap warning was dismissed.
- **`countdown`**: the remaining time formatted as `m:ss`.
- **`tick()`**: once a limit has passed, it calls `session.signalExpired()` if the cap ran out, or `session.signalIdle()` otherwise.
- **`stay()`**: calls `session.touchSession()`. If that does not extend the session, it sets `stayFailed`, which shows an `InlineErrorAlert`. `stayFailed` resets when the dialog closes.
- **`dismiss()` / `dismissedCapEndsAt` / `capDismissed`**: closes the cap warning so the person can save their work. The session still ends at the cap.
- **`leave()`**: calls `hidePageUntilNext(router)`, then `whileSigningOut(session.logout())`. If the logout is not confirmed, it falls back to `offerToFinishSignOut(router)`.
- **`watch(idleSignal)`**: when a session ends for inactivity, it adds a toast (`idle-session.ended`) and forces `router.replace` to the current path, query and hash. This re-runs the route guard.
- **Template**: a persistent `v-dialog` with `role="alertdialog"` and a fullscreen option from `useFullscreenDialog`. It uses `DIALOG_MAX_WIDTH.narrow`. The title and message switch between the idle and lifetime i18n keys. The buttons are Leave plus either Stay (idle) or Dismiss (cap). Each element has a `data-test` attribute.

## Relationships
- **`../stores/credential.ts`**: `useCredentialStore` supplies the clock state (`idle`, `lifetimeEndsAt`, `idleSignal`) and the actions `signalIdle`, `signalExpired`, `touchSession` and `logout`.
- **`../unfinished-sign-out.ts`**: supplies `hidePageUntilNext`, `whileSigningOut` and `offerToFinishSignOut`, which `leave()` uses.
- **`tests/idle-session-dialog.spec.ts`**: the spec for this component.
- **`index.ts`**: the module entry. This file does not import it.

## Notes
- The dismissal is keyed on the deadline value, not a boolean. Every later server answer moves `lifetimeEndsAt` by a few seconds, so the warning stays closed. A new session, such as a sign-in in another tab, moves it by hours, so the warning appears again. `capDismissed` compares the two values against one `WARN_BEFORE_MS` window.
- When the cap runs out, `tick()` signals an ordinary expiry rather than an idle one, because the person was not inactive.
- The ended-session handling lives here, not in the app shell, because the dialog is always mounted and the clock belongs to this module. `app/router/fresh-page.ts` turns the forced navigation into a page load and carries the toast message over.
- Only the cap warning can be dismissed. The idle warning has no dismiss button and is closed by staying signed in or by leaving.
