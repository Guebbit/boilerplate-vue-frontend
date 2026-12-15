---
source: src/app/dev/core-functions.ts
source_sha256: 27b901183023765af5a81021a6a7c5106d399da75bcb376869b9289dc45661e7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:50:49.499351+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/dev/core-functions.ts

## Purpose
Declares, as plain data, the "kernel and infrastructure" block shown in the development panel (`DevelopmentPanel.vue`). The panel renders one block per enabled module (each module declares its own via `devBlocks` in its `module.ts`), plus this one last. It covers functionality that belongs to no module and is identical on every tier. Text is in English on purpose, since the panel has no locale key.

## Key elements
- `CORE_BLOCK` (exported, typed `AppDevelopmentBlock`): the block, titled "Kernel and infrastructure", always shown under the heading `core`. Each entry in `lines` has a `text` and, optionally, other fields:
  - Images (stored, stripped, thumbnails): links to route `NotesList` with `routeOf: 'notes'`.
  - Mails: points to the sink below; no route.
  - Outbox (events written with the data, delivered later): `serverOnly: true`.
  - Config, liveness, readiness: points to links below; no route.
  - Usage statistics and crash reports, only after consent: links to the `privacy` static page route (built with `staticPageRouteName`), with `routeOf: 'site'`.
  - Upload limits, request budgets, idempotent retries, cache, security headers: `serverOnly: true`.

## Relationships
This file has no graph neighbors: it is not linked to any other file in the dependency graph.

## Notes
- A line says what is given and, when a screen shows it, which route. `route` is paired with `routeOf`, which appears to name the module or area the route belongs to (`notes`, `site`).
- `serverOnly` marks lines with no screen to link to.
- Lines that refer to "the sink below" or "the links below" rely on the panel's layout rather than on data in this file.
