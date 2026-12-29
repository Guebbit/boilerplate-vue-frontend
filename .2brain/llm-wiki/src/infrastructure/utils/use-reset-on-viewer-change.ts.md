---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
source_sha256: 763e096c785380c4934b4dd82421c116337e93e5435b5f63881eec42a98b9dfd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:54:38.150662+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
A Vue composable that stops a Pinia store holding one person's data (for example a cart or wishlist) from outliving that person's session. Pinia stores last as long as the page does. Without a reset, the next visitor to sign in would see the previous visitor's data until a refetch landed. The hook calls the store's own reset function when the viewer changes or leaves.

## Key elements
- `useResetOnViewerChange(reset: () => void): void` is the only export. It gets the session store and sets up a Vue `watch` on `session.viewer?.id`. The `reset` callback should empty the store's per-person state.
  - The watch source is a getter, so it fires only when the id changes. Changes to other fields of the viewer don't trigger it.
  - The callback calls `reset()` only when the previous id is not `undefined`.

## Relationships
- It imports `useSessionStore` from `@/infrastructure/session.ts` and reads `viewer?.id` from it.
- The module comment says the end of a session also loads a new page (`app/router/fresh-page.ts`). This hook covers what that doesn't: a sign-in in another tab, and a page load that could not be made.
- It has no other dependency-graph neighbors.

## Notes
- Nothing runs for the first sign-in, because there is no previous id. A refresh of the same person's record doesn't run it either, because the id is unchanged.
- Because only a defined previous id triggers `reset`, going from signed in to signed out does reset. Going from signed out to signed in does not.
- Call it from a store setup function or component setup, where the `watch` can be tied to an active scope. The file doesn't enforce this.
