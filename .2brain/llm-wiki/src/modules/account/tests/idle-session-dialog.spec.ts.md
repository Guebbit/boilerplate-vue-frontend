---
source: src/modules/account/tests/idle-session-dialog.spec.ts
source_sha256: d1f7085aa9ae86a86b47fde1e82bb14aeb2fa7313e671a5c72751d2930af9c67
context_sha256: daa00bc5963192d7ea6e398c9024851fdc55c8b0834a26594e2cd9801c144226
generated_at: 2026-12-14T10:21:24.138289+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/idle-session-dialog.spec.ts

## Purpose
Vitest unit spec for `IdleSessionDialog`, the "still there?" prompt of the staff idle timeout. It verifies when the dialog opens (two minutes before the earlier of the idle deadline or the staff lifetime cap), what it offers (stay, sign out, or dismiss), and how the session is ended when the countdown reaches zero. The credential store is mocked, since its own calls are covered by `credential.spec.ts`.

## Key elements
- **Mocked state refs**: `idle` (`{ timeoutMs, endsAt }`, `undefined` for a customer), `lifetimeEndsAt` (`undefined` means no cap) and `idleSignal` (counter bumped when a session ended for inactivity).
- **Mocked actions**: `touchSession`, `signalIdle`, `signalExpired`, `logout` and the router's `replace`.
- **`vi.mock('vue-router')` / `vi.mock('../stores/credential.ts')`**: replace `useRoute`/`useRouter` (route `/plain`, query `{ tab: '1' }`) and `useCredentialStore` with the refs and stubs above.
- **`mountDialog()`**: mounts the component with the `vuetify` and `i18n` plugins and stubs `VDialog` as a plain `<div v-if="modelValue"><slot /></div>`.
- **`withSecondsLeft(seconds)` / `withCapIn(seconds)`**: set the idle deadline or lifetime-cap deadline that many seconds from now.
- **`LIMIT_MS`**: 30 minutes, the staff default.
- **Test cases**:
  - Inactivity signal: shows the notification message and calls `replace` with the current route and `force: true`.
  - Customer: nothing is rendered.
  - Closed with more than two minutes left.
  - Open inside the window, showing the countdown (`1:39`).
  - "Stay" calls `touchSession`.
  - "Sign out" calls `logout`.
  - Clock expiry calls `signalIdle`.
- **Lifetime cap tests**:
  - Warns with no "stay" button and shows the "Save your work" text.
  - Warns even when the idle timeout is off.
  - Still offers "stay" when idle ends first.
  - Dismiss closes the dialog and it stays closed.
  - It stays closed when the deadline is re-read slightly later.
  - It reopens for a new session whose deadline is far away.
  - Cap expiry calls `signalExpired`, not `signalIdle`.

## Relationships
- Tests `src/modules/account/components/IdleSessionDialog.vue`, selecting its elements via `data-test` attributes: `idle-session-dialog`, `idle-session-stay`, `idle-session-leave`, `idle-session-dismiss`.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` at load time so the module's i18n dictionary is wired in. `loadLocale('en')` is then awaited in `beforeEach`.
- Also uses `i18n`/`loadLocale` from `@/i18n`, `vuetify` from `@/ui/vuetify`, and `useNotificationsStore` from `@guebbit/vue-toolkit` to check the inactivity message.

## Notes
- Fake timers are used throughout (`vi.useFakeTimers()` in `beforeEach`, real timers restored in `afterEach`), and tests advance time with `advanceTimersByTimeAsync`.
- Assertions on English text (e.g. "Save your work", the inactivity message) depend on the `en` locale being loaded.
- The dismiss logic is tested to distinguish a re-read of the same deadline (shifted by seconds, stays dismissed) from a new session (deadline hours away, warns again).
