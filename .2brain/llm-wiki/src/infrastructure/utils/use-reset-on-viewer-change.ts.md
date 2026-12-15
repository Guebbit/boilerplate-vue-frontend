---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
generated_at: 2026-12-14T10:04:09.138392+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
Provides a composable that stops one person's store data from surviving into the next person's session. Pinia stores last as long as the browser tab, so data such as a cart or wishlist could otherwise still show after a different user signs in, until a refetch replaces it. The hook watches the signed-in viewer and calls a store-supplied reset when the viewer changes or leaves.

## Key elements
- `useResetOnViewerChange(reset: () => void): void`: the only export.
  - It reads `useSessionStore()` and sets up a Vue `watch` on `session.viewer?.id`.
  - The callback calls `reset()` only when the previous id was not `undefined`.
  - `reset` is the store's own function for emptying its per-person state.

## Relationships
- No graph neighbors are listed for this file.
- It imports `useSessionStore` from `@/infrastructure/session.ts` and reads `viewer?.id` from it, and imports `watch` from `vue`.

## Notes
- The watch source is a getter on the id alone. Updates to other fields of the viewer record do not trigger it.
- `reset` runs on these transitions:
  - one account to another
  - logout (id becomes `undefined`)
  - a logout in another tab, which the file's comment says clears the viewer the same way
- `reset` does not run for the first sign-in, because no previous id exists.
- Because the check is `previous !== undefined`, a change from signed-out to signed-in never resets.
- The watch is created when the hook is called, so call it during setup of a component or store, where Vue can scope the watcher to its owner.
