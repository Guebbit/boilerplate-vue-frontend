---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
source_sha256: 25d36df856fff705c12eeaf540b62de01a38ac1367ea5d1ee016c6b872e06e84
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:11.996051+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
A Vue composable that stops a store holding one person's data (e.g. a cart or wishlist) from outliving that person's session. Pinia stores live as long as the tab does, so without this the next visitor on the same tab could see the previous person's data until a refetch lands. The hook watches the signed-in viewer and calls the store's own reset function when the person changes or leaves.

## Key elements
- `useResetOnViewerChange(reset: () => void): void`: the only export. It takes a `reset` callback that empties the store's per-person state. It reads the session store and sets up a Vue `watch`.
  - The watch source is a getter, `session.viewer?.id`. It fires on the viewer's id only, not on other fields of the viewer.
  - The callback calls `reset()` only when the previous id is not `undefined`.

## Relationships
- No graph neighbors are listed for this file.
- It imports `useSessionStore` from `@/infrastructure/session.ts` and reads `viewer?.id` from it.
- Stores that hold per-person state are meant to call this hook with their own reset function. No such callers are visible in this file.

## Notes
- `reset` does not run on the first sign-in, because there was no previous viewer. It also does not run when the same person's record is refreshed with the same id.
- `reset` does run on:
  - logout, including a logout in another tab that clears the viewer the same way;
  - a different account taking over.
- The check is `previous !== undefined`. Going from a signed-in id to `undefined` (logout) therefore resets the store.
- The `watch` is created in the calling context, so call the hook from a Pinia store setup or another context where Vue can scope the watcher.
