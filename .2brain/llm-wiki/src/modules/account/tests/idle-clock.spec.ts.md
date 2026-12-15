---
source: src/modules/account/tests/idle-clock.spec.ts
source_sha256: e6677863c772c855442be676f8482405fe733375a94072782d2fc741c80792b2
context_sha256: 29eebe6e62077422e29a19c5b1c269f243edcef139093a130a2e914ac7371770
generated_at: 2026-12-14T10:21:08.137501+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/idle-clock.spec.ts

## Purpose
Vitest spec for the staff idle clock held on the credential store. It checks that the clock is derived from the server's reported seconds-remaining (not timestamps), is advanced by this tab's own requests, and is cleared with the session. Only the HTTP transport is mocked.

## Key elements
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a mock that resolves through `parseOrvalFixture(method, url, body)`. For `/account/sessions/current/touch` the body is the module-level `touchAnswer`. Any other URL gets `undefined`.
- **`touchAnswer`**: a mutable variable that each test sets to choose the touch response.
- **`STAFF_ACTIVITY`**: a `SessionActivity` fixture with a 1800 s timeout, 1200 s idle remaining and 7200 s lifetime remaining. Its `lastActiveAt` is deliberately 3 h behind the browser.
- **`BROWSER_NOW`**: the fake-timer system time, used for deadline arithmetic.
- **Setup**: each test gets a fresh Pinia and a cleared `orvalMutator` mock, and fake timers are set to `BROWSER_NOW` and restored afterwards.
- **`describe('the idle clock, carried by the answer that sets the viewer')`**: calls `applyActivity` directly. It covers:
  - `idle` is `{ timeoutMs, endsAt }` and `lifetimeEndsAt` is set, with no network call.
  - A ±1 h browser clock skew does not change `endsAt`, because the server's `lastActiveAt` is ignored for the deadline.
  - A customer answer with only `lastActiveAt` leaves `idle` and `lifetimeEndsAt` undefined, and `clearSession` clears both.
  - A missing `lifetimeRemainingSeconds` leaves only the idle deadline.
  - `setViewer` keeps abilities already set through `setAbilities` when the answer carries none.
- **`describe('the idle clock')`**: covers the touch and activity flow:
  - `touchSession()` reads the clock from the touch response.
  - A customer response gives no idle clock.
  - `noteActivity()` moves `endsAt` to now + timeout − 60 s.
  - A 25-minute pause falls outside the 2-minute warning window and a 27-minute pause falls inside it.
  - `noteActivity()` never changes `lifetimeEndsAt`.
  - `signalIdle()` clears `idle` and sets `idleSignal` to 1, while `expiredSignal` stays 0.
  - A rejected touch resolves to `undefined` and leaves `idle` undefined.

## Relationships
- **`src/modules/account/stores/credential.ts`**: the subject under test. The spec uses `useCredentialStore` and its `applyActivity`, `touchSession`, `noteActivity`, `signalIdle`, `clearSession`, `idle`, `lifetimeEndsAt` and `idleSignal`.
- **`tests/support/unit/orval-fixture-schema.ts`**: provides `parseOrvalFixture`, which the mocked transport uses to produce the touch responses.

## Notes
- The tests assume the server's one-minute stamp interval. The client's guess of the idle deadline is the timeout minus 60 s, so it never exceeds what the server grants.
- Only `touchSession` and `noteActivity` use the fake clock to compute `endsAt`. The server's timestamp is never used.
- Several tests call `touchSession()` without first calling `setViewer`.
