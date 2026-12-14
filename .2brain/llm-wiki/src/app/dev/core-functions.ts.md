---
source: src/app/dev/core-functions.ts
source_sha256: 27b901183023765af5a81021a6a7c5106d399da75bcb376869b9289dc45661e7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:02:54.123570+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/dev/core-functions.ts

## Purpose
Declares, as plain data, the development panel block for the part of the app that belongs to no module: the kernel and infrastructure. The panel draws one block per enabled module (each declared in that module's `module.ts` via `devBlocks`), then this one last. It is the same on every tier. Text is English on purpose, since the panel carries no locale key.

## Key elements
- `CORE_BLOCK` (`AppDevelopmentBlock`): always shown, under the heading `core`, titled "Kernel and infrastructure". Its `lines` each say what is given and, when a screen shows it, which route:
  - Images (stored, stripped, thumbnails), linked to route `NotesList` with `routeOf: 'notes'`.
  - Mails (the sink below).
  - Outbox (events written with the data and delivered later), marked `serverOnly`.
  - Config, liveness, readiness (the links below).
  - Usage statistics and crash reports only after a yes, linked to the `privacy` static page route with `routeOf: 'site'`.
  - Upload limits, request budgets, idempotent retries, cache, security headers, marked `serverOnly`.

## Relationships
None: this file has no graph neighbors. It is plain data that imports `staticPageRouteName` and the `AppDevelopmentBlock` type, and it is meant to be read by the development panel.

## Notes
- Lines with `serverOnly: true` describe server-side behavior with no screen.
- `route` plus `routeOf` link a line to a screen. `routeOf` is the owner label (`'notes'`, `'site'`) of that route.
