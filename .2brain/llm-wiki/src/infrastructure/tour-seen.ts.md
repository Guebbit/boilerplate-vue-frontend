---
source: src/infrastructure/tour-seen.ts
source_sha256: bba560972e474d11a45445e86ba2982f53d16545e1bb045fa496ea3e712a8820
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:01:13.753117+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/tour-seen.ts

## Purpose
Remembers which guided tours this browser has already shown, so a tour isn't repeated. State lives in `localStorage` as a single JSON record `{ savedAt, keys }`. It is treated as a remembered interface choice, so no consent is needed. The record is per browser (a new device sees the tour again) and expires six months after its last change. See `docs/understand/tours.md`.

## Key elements
- `tourSeenKey(accountId, tourId, version)` — builds the stored key `account:tour:version`. An `undefined` account becomes `guest`. A new account, tour or version gives a new key, which is how a changed tour is shown once more.
- `hasSeenTour(key, now = Date.now())` — returns `true` if the key is in the current, unexpired record.
- `markTourSeen(key, now = Date.now())` — adds the key (moving it to the end if already present), keeps only the last 40, and rewrites the record with `savedAt = now`. This restarts the six-month window. Finishing and skipping a tour both count as seen.
- `readKeys(now)` (internal) — reads and validates the record. It returns `[]` when the record is missing, expired, damaged or the wrong shape, and drops any non-string entries.
- Constants (internal):
  - `STORAGE_KEY` is `BROWSER_STORAGE_NAME.toursSeen`.
  - `MAX_AGE_MS` is `SIX_MONTHS_DAYS` converted to milliseconds.
  - `MAX_KEYS` is 40.
  - `GUEST` is `'guest'`.

## Relationships
No graph neighbors are listed. The file takes `BROWSER_STORAGE_NAME` and `SIX_MONTHS_DAYS` from the browser-storage module, and `readJson` and `writeJson` from the safe-storage utility module. It uses the two helpers with the `'local'` storage area.

## Notes
- Failure is cheap: any unreadable or invalid record is treated as empty, so the worst outcome is that a tour shows again.
- Because the record is capped at 40 keys, the oldest keys drop first. A tour seen long ago on a browser shared by many accounts may be shown again.
- Expiry is measured from the last write, not from when each tour was seen. Marking any tour refreshes `savedAt` for the whole record.
- The `now` parameter can be passed in, which makes the functions deterministic to test.
