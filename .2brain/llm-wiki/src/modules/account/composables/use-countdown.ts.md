---
source: src/modules/account/composables/use-countdown.ts
source_sha256: 1caff83be3b7ef960a8c4eaaacc9d58697d5502b4bff60c39fcb6304c28f612a
context_sha256: 1f0c0aaa01a9def03b14d5d77d096f459fb7cd9f7dd0cbd87ea9f270461f6255
generated_at: 2026-12-14T10:11:34.949837+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-countdown.ts

## Purpose
Provides a reactive "seconds left" countdown driven by a server-supplied deadline, plus helpers for ISO-timestamp deadlines and for screen-reader announcements. The number always derives from the server's deadline rather than a client-guessed duration, and the `setInterval` only exists while a deadline is set and unexpired. It is shared by the login challenge, an enrollment's delivered code, and the store-owned resend cooldown.

## Key elements
- `useCountdown(deadline: Ref<number | undefined>)` — takes an epoch-ms deadline and returns `{ secondsLeft }`. A sync, immediate watcher on `deadline` stops any running interval, then (if the deadline is defined) refreshes `now` immediately and starts a 1s interval. `secondsLeft` is a computed `Math.ceil` of the remaining seconds. It is `0` when there is no deadline or the deadline has passed. A scope-disposal hook (`onScopeDispose`) stops the interval.
- `useExpiryCountdown(expiresAt: Ref<string | undefined>)` — wraps `useCountdown`, converting an ISO string (e.g. a challenge's or code's `expiresAt`) with `Date.parse`. Returns the same `{ secondsLeft }`.
- `useCountdownAnnouncement(secondsLeft, message, expiredMessage)` — returns `{ announcement }`, a ref of text for a separate `role="status"` live region. It updates only when `secondsLeft` enters a new threshold band (60, 30, 10, or 0 for expired). `message(threshold)` is called with the threshold, not the exact second. `expiredMessage()` is a getter, so the locale is read when it fires.
- `ANNOUNCEMENT_THRESHOLDS` (module-private) — `[0, 10, 30, 60]`, ascending.

## Relationships
The listed neighbors are the file's consumers and its test. The file itself imports only `vue`.
- `src/modules/account/components/TwoFactorEnroll.vue`, `src/modules/account/views/TwoFactorChallenge.vue`, `src/modules/account/views/Profile.vue` and `src/modules/account/stores/two-factor.ts` sit in the dependency graph as consumers. The header names the login challenge, an enrollment's delivered code, and the store-owned resend cooldown as the three uses.
- `src/modules/account/index.ts` is a graph neighbor; the file content doesn't show how it is involved.
- `src/modules/account/tests/use-countdown.spec.ts` is the spec for this file.

## Notes
- `flush: 'sync'` on both watchers is deliberate. It makes `now` refresh at the instant a deadline is set, which avoids drift for long-lived scopes such as stores. It also keeps the announcement in step with `secondsLeft`.
- `ANNOUNCEMENT_THRESHOLDS` must stay ascending. The lookup uses `Array#find` to get the tightest mark `>= seconds`, and a descending list would match 60 for every value down to 31.
- Announcements use bands, not exact hits. If `secondsLeft` jumps from 65 to 25, the 30 mark is still announced once. The last announced threshold is remembered, so a threshold is not repeated while `secondsLeft` stays in its band.
- `announcement` is never cleared, because an emptied live region announces nothing. The last text stays until the next threshold, or indefinitely once expired.
- The visible ticking number should stay outside any live region, so a screen reader does not read every second.
- The `secondsLeft` computed calls `stop()` when it reaches zero. This is a side effect inside a computed, which is safe only because `stop` is idempotent.
- `onScopeDispose` only works within an active effect scope. Calling a composable outside one gets no automatic cleanup.
