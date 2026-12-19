---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
generated_at: 2026-12-19T06:10:32.083144+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
A Vue composable that clears a Pinia store holding one person's data (for example a cart or wishlist) when the signed-in viewer changes or leaves. Pinia stores last as long as the tab, so without this the previous visitor's data would still be shown to the next person until a refetch completes.

## Key elements
- `useResetOnViewerChange(reset: () => void): void` is the only export. It gets the session store with `useSessionStore()` and sets up a Vue `watch` on `session.viewer?.id`. The `reset` callback is supplied by the calling store and should empty its per-person state.

## Relationships
- The dependency graph lists no neighbors for this file.
- It reads `viewer?.id` from the session store, which it gets through `useSessionStore` imported from `@/infrastructure/session.ts`.

## Notes
- The watch source is a getter on the id alone. A refresh of the same person's record with the same id doesn't fire it.
- `reset` runs only when the previous id was not `undefined`. The first sign-in (no previous viewer) does nothing.
- `reset` runs when the id changes from one defined value to another (a different account) or from a defined value to `undefined` (logout). A logout in another tab triggers it too, because that clears the viewer the same way.
- The hook calls `watch` directly and registers no cleanup of its own. It should be called where a normal Vue `watch` setup is valid, such as a store's setup function.
