---
source: src/modules/locales/composables/use-cell-saves.ts
source_sha256: 55ac0b3c99a20de0ea39978ecfa29262f8622ea47aa67f2f2092f6d6c701300c
context_sha256: b14f7c76e1fea8b24bc5186dff02a680cabbb65a13f7cd9c09521a6a23431bdc
generated_at: 2026-12-14T10:42:48.394937+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/composables/use-cell-saves.ts

## Purpose
A Vue composable that serializes saves per cell: only one write per cell id is in flight at a time. A save requested while one is running is queued and re-run afterwards, reading the cell's current content then. It is shared by the dictionary board and the entries page, which both save a text field on blur or Enter.

## Key elements
- **`CellSave`** (interface): what a caller hands to `save`:
  - `write`: the request, sent when the cell is free. The caller's "anything to save?" checks happen before calling `save`.
  - `again`: the same save asked again. It runs after the earlier one settles, reads the cell afresh, and does nothing if nothing is left to save.
  - `onFailure`: shows the cell's message and reports the error when `write` fails.
- **`useCellSaves()`**: creates one editor's queue and returns `{ running, save, forgetFailure, isSettling, isGone }`.
- **`running`**: reactive `Set` of cell ids whose write is in flight.
- **`save(id, cellSave)`**: if the cell is free, it marks the cell running and calls `write()`. The returned promise resolves to `true` on success and `false` on failure, and `running` is cleared in `finally`. If the cell is busy, it stores a single waiting repeat for that id (a later request replaces an earlier one) and returns `undefined`.
- **`forgetFailure(id)`**: clears the cell's failed flag, for when its text changes, so the next write is a fresh attempt.
- **`isSettling(id)`**: true when a write is running and the cell is not marked failed.
- **`isGone()`**: true once the owning scope has been disposed.

## Relationships
- Used by the dictionary board (`src/modules/locales/composables/use-dictionary-cell-editor.ts`) and the entries page (`src/modules/locales/views/LocaleEntries.vue`), the two editors the module doc names as sharing it.
- Tested in `src/modules/locales/tests/use-cell-saves.spec.ts`.
- `src/modules/locales/index.ts` and `src/infrastructure/utils/logger.ts` are graph neighbors, but this file contains no direct interaction with either.

## Notes
- **Viewer binding:** a queued repeat captures the signed-in viewer's id (from the session store) at request time. When it fires, it calls `again()` only if the current viewer is the same, so a waiting save is never sent as the next person who signs in.
- **Failure drops the queue:** when a write fails, the id is added to `failed` and its waiting repeat is discarded. The message stays on the cell and the text is kept, so no second request carries the same text.
- **`gone` scope:** `gone` is set by Vue's `onScopeDispose` and read only by failure handlers via `isGone()`. A save already waiting still runs after the screen is left, provided the viewer is the same.
- **`onScopeDispose(..., true)`:** the `true` argument suppresses the warning when the queue is created outside a scope, such as in a test or script.
- **Caller contract:** `save` returns `undefined` when queued, so callers cannot await the queued save's outcome.
