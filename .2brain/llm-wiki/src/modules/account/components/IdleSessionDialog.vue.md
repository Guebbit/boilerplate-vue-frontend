---
source: src/modules/account/components/IdleSessionDialog.vue
source_sha256: 2ac95aaa8e3623cd6bfd156520a654dc7f5ddb66aaa6f0e9b7175dfafcdccd1a
context_sha256: c9da4bead541fe4e20c5ed1aeb1a44bd5c798e8c52a64d750d00cf47aa48e26a
generated_at: 2026-12-14T10:07:16.371238+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/IdleSessionDialog.vue

## Purpose
The "still there?" prompt for the staff idle timeout. It is mounted once by `LayoutDefault.vue` and counts down from the server's own numbers (`idle` and `lifetimeEndsAt`). It opens two minutes before the session would end, so a person who is reading rather than acting is asked instead of dropped (WCAG 2.2.1). The server enforces both limits regardless; this dialog is the courtesy layer.

## Key elements
- **`WARN_BEFORE_MS`** (120 000): how long before the end the prompt opens.
- **`now` / `ticker` / `tick()`**: `now` is refreshed every second by a `setInterval` that is started on mount and cleared on unmount. Once the remaining time reaches zero, `tick()` calls `session.signalExpired()` if the cap came first, or `session.signalIdle()` otherwise.
- **`idleRemainingMs` / `capRemainingMs`**: time left until inactivity ends the session, and until the lifetime cap does. Each is `undefined` when that limit doesn't apply.
- **`capFirst`**: true when the lifetime cap ends the session first. It switches the dialog to the "lifetime" wording and replaces the "stay" button with a "dismiss" button.
- **`remainingMs` / `isOpen` / `countdown`**: time left until whichever limit comes first. The dialog is open when `remainingMs` is in `(0, WARN_BEFORE_MS]` and the cap warning has not been dismissed. `countdown` is that time formatted as `m:ss`.
- **`dismissedCapEndsAt` / `capDismissed`**: remembers which cap deadline the visitor dismissed. The dismissal holds only while the current deadline is within one warning window of the dismissed one.
- **`stay()`**: calls `session.touchSession()`.
- **`dismiss()`**: records the current `lifetimeEndsAt` as dismissed, so the visitor can close the warning and save their work.
- **`leave()`**: calls `session.logout()`.
- **`watch(idleSignal)`**: when a session has ended for inactivity, adds a toast with `idle-session.ended` through `useNotificationsStore`. It then calls `router.replace` to the same path, query and hash with `force: true`, which re-runs the route guard.
- **Template**: a persistent `v-dialog` with `role="alertdialog"`, `aria-labelledby` and `aria-describedby`. It is fullscreen when `useFullscreenDialog()` says so, and its width is `DIALOG_MAX_WIDTH.narrow`. Test hooks are the `data-test` attributes `idle-session-dialog`, `idle-session-leave`, `idle-session-dismiss` and `idle-session-stay`.

## Relationships
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore` supplies `idle`, `lifetimeEndsAt` and `idleSignal` (read through `storeToRefs`). It also supplies the actions `signalIdle`, `signalExpired`, `touchSession` and `logout`.
- **`src/modules/account/tests/idle-session-dialog.spec.ts`**: the spec for this component; it is not a runtime dependency.
- **`src/modules/account/index.ts`**: a graph neighbor. The file content shows no direct interaction with it.

## Notes
- For a customer, and for the cap when it is off, the relevant values are `undefined`, so the dialog renders nothing.
- The idle path can be answered with "Stay signed in". The lifetime cap cannot be extended by activity, so it only offers dismiss and leave. Dismissing does not change when the session ends.
- The dismissal is tied to the deadline value rather than a boolean. Each server answer moves the deadline by seconds, which keeps the dialog closed. A new session, for example a sign-in in another tab, moves it by hours, which warns again.
- When the idle limit runs out, the session ends client-side slightly before the server would. When the cap runs out, it is treated as an ordinary expiry (`signalExpired`), not an idle one.
- The `router.replace` call is deliberately unawaited; navigation failures go to `router.onError`.
