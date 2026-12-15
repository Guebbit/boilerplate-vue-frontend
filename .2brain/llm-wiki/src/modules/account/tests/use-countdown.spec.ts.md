---
source: src/modules/account/tests/use-countdown.spec.ts
source_sha256: 2cd2d75832349e5b32dcf29f9a32871f45abe85617e12a34300be0967b85756a
context_sha256: d93dc4d930f52bc4da785e49f4b5f319eccfa40dd83bcc2eae365f0117d7ebde
generated_at: 2026-12-14T10:31:49.092199+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/use-countdown.spec.ts

## Purpose
Vitest spec for `useCountdownAnnouncement` from the countdown composable. It checks that a screen reader is told only at the 60s, 30s and 10s marks and at expiry, rather than on every one of the ~300 ticks of a five-minute challenge. The countdown's own ticking is not tested here. The file header says that is covered through the store, in `two-factor-store.spec.ts`.

## Key elements
- `message(seconds)`: test stand-in for a caller's i18n callback. It returns `expires in ${seconds}s`.
- `expiredMessage()`: test stand-in for the translated "expired" text. It returns `'expired'`.
- `scope` with `beforeEach`/`afterEach`: each test runs the composable inside a fresh Vue `effectScope()`, which is stopped afterwards.
- Test cases, all calling `useCountdownAnnouncement(secondsLeft, message, expiredMessage)` and reading `announcement`:
  - Nothing is announced (`undefined`) above the highest threshold.
  - The 60s message appears when `secondsLeft` drops to 60. It is not shown at 61 and is not repeated for ticks inside the band (e.g. 45).
  - Walking 65, 60, 45, 30, 15, 10, 5 yields `undefined`, then 60, 60, 30, 30, 10, 10.
  - Reaching 0 gives `'expired'`, and it stays that way when 0 is set again.
  - Jumping from 65 straight to 25 announces the 30s message. This covers a skipped tick from a stalled tab or GC pause.
  - A countdown that starts at 30 announces the 30s message immediately.

## Relationships
- Imports `useCountdownAnnouncement` from `src/modules/account/composables/use-countdown.ts`, the only unit under test. A plain `ref` stands in for the countdown's remaining seconds.

## Notes
- Each case sets `secondsLeft.value` and reads `announcement.value` synchronously, with no `await`/`nextTick`. The tests therefore assume the announcement updates synchronously.
- The thresholds are band-based: the announcement is the nearest threshold already crossed, not an exact match on the value.
