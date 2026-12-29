---
source: src/modules/account/composables/use-countdown.ts
source_sha256: 29e86067ef2895443184a005382fe311cd9bd72cf3a7995294abdab2efec7a28
context_sha256: 1f0c0aaa01a9def03b14d5d77d096f459fb7cd9f7dd0cbd87ea9f270461f6255
generated_at: 2026-12-29T05:57:32.408167+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/composables/use-countdown.ts

## Purpose
Provides a ticking "seconds left" primitive for the account module. A `setInterval` refreshes a `now` ref only while a deadline is set. The countdown is derived from a server-supplied deadline, not a client-guessed duration. It serves the login challenge, an enrollment's delivered code, and the store-owned resend cooldown. These differ only in where the deadline comes from.

## Key elements
- **`useCountdown(deadline: Ref<number | undefined>)`** counts down to an epoch-ms deadline. It returns `{ secondsLeft }`, whole seconds from `Math.ceil`, which stops at `0`. `undefined` means nothing runs and the value is `0`. A new deadline restarts the tick.
- **`useExpiryCountdown(expiresAt: Ref<string | undefined>)`** wraps `useCountdown` for ISO timestamps from the API, such as a challenge's `expiresAt`. It parses them with `Date.parse` and returns the same `{ secondsLeft }`.
- **`useCountdownAnnouncement(secondsLeft, message, expiredMessage)`** returns `{ announcement }`, a ref of screen-reader text. It updates only at the 60, 30, 10 and 0 (expired) thresholds, not every tick. `message(threshold)` receives the threshold crossed, not the exact second. `expiredMessage()` is a getter, so a locale switch mid-countdown takes effect when it fires.
- **`ANNOUNCEMENT_THRESHOLDS`** is the module-private list `[0, 10, 30, 60]`.

## Relationships
The neighbors are the consumers named in the module header and its test:
- `TwoFactorEnroll.vue`, `TwoFactorChallenge.vue`, `Profile.vue` and `stores/two-factor.ts` are the likely callers. The header mentions the login challenge, an enrollment's delivered code, and the store-owned resend cooldown. I can't confirm from this file which neighbor uses which export.
- `tests/use-countdown.spec.ts` is the spec for this file.
- `index.ts` is the module entry. Nothing in this file shows how it is wired there.

## Notes
- **Immediate refresh:** the deadline watcher uses `flush: 'sync'` and sets `now = Date.now()` as soon as a deadline is set. The first read therefore isn't stale, which matters for long-lived stores where the scope may be minutes old.
- **Cleanup:** `stop()` is idempotent. It runs on a new deadline, when the deadline is `undefined`, when the countdown hits zero (inside the `secondsLeft` computed) and on scope disposal (`onScopeDispose`).
- **Ascending thresholds:** `ANNOUNCEMENT_THRESHOLDS` is deliberately ascending. `Array#find` then returns the tightest mark still `>=` the current seconds. A descending list would match 60 for every value down to 31.
- **Skipped ticks:** because the thresholds act as bands, a jump such as 65 to 25 still announces the 30s mark once. A threshold already announced is not repeated while `secondsLeft` stays in its band.
- **Clearing the announcement:** `announcement` is set to `undefined` when more than 60 seconds remain, for example after a new code. Otherwise it keeps the last threshold's text, including after expiry.
- **Separate live region:** the announcement is meant for a region separate from the visible ticking number. The visible number should stay outside any live region so a screen reader doesn't read every second.
- **Side effect in a computed:** `secondsLeft` calls `stop()` when it reaches zero.
