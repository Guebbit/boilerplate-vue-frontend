---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
generated_at: 2026-12-15T05:20:32.539097+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose

A small Vue composable that stops a store holding one person's data (for example a cart or wishlist) from leaking to the next person on the same tab. Pinia stores live as long as the tab, so without a reset the previous visitor's data would show until a refetch lands. The hook watches who the viewer is and calls the store's own reset when the person changes or leaves.

## Key elements

- `useResetOnViewerChange(reset: () => void): void` is the only export.
  - It gets the session store with `useSessionStore()`.
  - It sets up a Vue `watch` on `session.viewer?.id`.
  - The callback calls `reset` only when the previous id is not `undefined`.

## Relationships

- The dependency graph lists no neighbors for this file. In the code, it calls `useSessionStore()` (imported from `@/infrastructure/session.ts`) and reads `viewer?.id` from it.
- It doesn't reference its callers.

## Notes

- **When `reset` fires:** on logout, on logout in another tab (which clears the viewer the same way), and when a different account takes over.
- **When it doesn't fire:**
  - The first sign-in, because there was no previous id.
  - A refresh of the same person's record, because the watch source is a getter on the id alone. Changes to other viewer fields don't trigger it.
- **Where to call it:** `watch` is created inside the function, so call it during a component's or store's setup, where Vue can bind the watcher to the active scope.
- **Reset ownership:** the caller passes its own `reset`. This hook doesn't know what state is cleared.
