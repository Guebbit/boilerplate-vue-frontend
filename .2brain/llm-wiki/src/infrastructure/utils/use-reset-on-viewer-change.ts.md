---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
generated_at: 2026-12-14T08:16:00.213632+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
A Vue composable that stops a Pinia store holding one person's data (e.g. a cart or wishlist) from leaking to the next person on the same tab. Pinia stores live as long as the tab, so without a reset the previous viewer's data would show until a refetch lands. The hook calls the store's own reset when the signed-in person changes or leaves. That covers a logout here, a logout in another tab (which clears the viewer the same way), and a different account taking over.

## Key elements
- `useResetOnViewerChange(reset: () => void): void` is the only export.
  - `reset` is a callback that empties the store's per-person state.
  - It reads `useSessionStore()` and sets up a Vue `watch` on the getter `session.viewer?.id`.
  - The watcher calls `reset()` only when the previous id was not `undefined`.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports `useSessionStore` from `@/infrastructure/session.ts` and reads only `viewer?.id` from it. This is visible in the file's imports, not in the graph.
- The file doesn't say which stores call it.

## Notes
- It does not reset on the first sign-in, because no previous id exists.
- It does not reset when the same person's viewer record is refreshed. The getter source fires on id changes only, not on other viewer fields.
- A transition from a signed-in id to `undefined` (logout) or to a different id triggers `reset()`.
- Call it from a setup context, such as inside a store definition. The `watch` is created at call time, and the file does not stop it explicitly.
- The hook only triggers the reset. Each store decides what `reset` clears.
