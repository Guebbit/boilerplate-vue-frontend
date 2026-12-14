---
source: src/infrastructure/tour-seen.ts
source_sha256: bba560972e474d11a45445e86ba2982f53d16545e1bb045fa496ea3e712a8820
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:13:12.413702+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/tour-seen.ts

## Purpose
Remembers which guided tours this browser has already shown, so a tour is not repeated. State lives in `localStorage` as one JSON record, `{ savedAt, keys }`. It is treated as a remembered interface choice, so it needs no consent. The record is per browser, so a new device shows the tour again. See `docs/understand/tours.md`.

## Key elements
- `tourSeenKey(accountId, tourId, version)` builds the stored key `account:tour:version`. A missing `accountId` becomes `guest`. A new account, tour, or version produces a new key, which is how a changed tour is shown once more.
- `hasSeenTour(key, now = Date.now())` returns `true` if the key is in the current, unexpired record.
- `markTourSeen(key, now = Date.now())` stores the key and sets `savedAt` to `now`. It de-duplicates the key and moves it to the end of the list. Finishing a tour and skipping it both count as seen.
- `readKeys` (private) loads and validates the record.
- Constants:
  - `STORAGE_KEY` is `BROWSER_STORAGE_NAME.toursSeen`.
  - `MAX_AGE_MS` is six months, derived from `SIX_MONTHS_DAYS`.
  - `MAX_KEYS` is 40.
  - `GUEST` is `'guest'`.

## Relationships
No graph neighbors are listed for this file. It depends on the following helpers, which are not recorded as graph neighbors:
- `BROWSER_STORAGE_NAME` and `SIX_MONTHS_DAYS`, imported from the browser-storage module.
- `readJson` and `writeJson`, imported from the safe-storage utility module. Both are used with the `'local'` storage area.

## Notes
- **Expiry:** a record is dropped six months after its last change, because every `markTourSeen` refreshes `savedAt`. Reads never refresh it.
- **Size cap:** only the latest 40 keys are kept, and the oldest are dropped first. This keeps the record small when many accounts share a browser.
- **Failure mode:** `readKeys` returns an empty list for a missing, expired, damaged, or wrongly shaped record, and it ignores non-string entries in `keys`. The only cost is that a tour shows again.
- **Writes:** `markTourSeen` rewrites the whole record. It rebuilds the key list from `readKeys`, so an expired or invalid record is replaced by a fresh one containing just the new key.
