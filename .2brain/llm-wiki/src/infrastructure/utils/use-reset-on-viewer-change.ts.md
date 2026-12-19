---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
source_sha256: 25d36df856fff705c12eeaf540b62de01a38ac1367ea5d1ee016c6b872e06e84
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:31:59.219476+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
A Vue composable that clears a store holding one person's data when the signed-in viewer changes or leaves. Pinia stores last as long as the tab, so without this a cart or wishlist loaded for one visitor could still show for the next one on the same tab until a refetch lands. The cases it covers are logout, logout in another tab (which clears the viewer the same way), and a different account taking over.

## Key elements
- `useResetOnViewerChange(reset: () => void): void`: the only export. `reset` is the store's own function that empties its per-person state. The hook gets the session store, then watches the viewer's id and calls `reset` when the id changes from a previous, defined value.

## Relationships
- The dependency graph lists no neighbors for this file.

## Notes
- The watch source is a getter on the viewer's id. It fires only when the id changes, not when other fields of the viewer change. A refresh of the same person's record does not trigger `reset`.
- `reset` is skipped when the previous id is `undefined`, so the first sign-in (no one was there before) does nothing.
- The condition is `previous !== undefined`. A change from an id to `undefined` (logout) does call `reset`.
- It uses Vue's `watch`, which is created in the calling context. Call the hook during setup, such as inside a store or component setup, so the watcher is tied to that scope.
