---
source: src/infrastructure/utils/use-reset-on-viewer-change.ts
source_sha256: 763e096c785380c4934b4dd82421c116337e93e5435b5f63881eec42a98b9dfd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:09:48.431598+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/use-reset-on-viewer-change.ts

## Purpose
A Vue composable that stops a Pinia store holding one person's data (for example a cart or wishlist) from outliving that person's session. Pinia stores last as long as the page, so without this the next visitor to sign in could see the previous person's data until a refetch finished. The hook calls the store's own reset function when the viewer changes or leaves.

## Key elements
- `useResetOnViewerChange(reset: () => void): void`: the only export. It takes a callback that empties the store's per-person state and registers a Vue `watch` on the session's viewer id.
  - The watch source is a getter, `session.viewer?.id`. It fires only when the id changes, not when other fields of the viewer change.
  - The callback runs only when the previous id was not `undefined`. This skips the first sign-in, because no one was there before. It also skips a refresh of the same person's record.
  - A change from one person to another, or a sign-out, does trigger `reset`.

## Relationships
- It reads `useSessionStore()` from `@/infrastructure/session.ts` and watches `viewer?.id`.
- The module doc says the end of a session also loads a new page (`app/router/fresh-page.ts`). This hook covers the cases that page load does not: a sign-in in another tab, and a load that could not be made.
- Stores that hold per-person data pass their own reset function to it.

## Notes
- Call it inside a setup context, such as a store's setup function or a component. The hook calls `watch` directly and keeps no handle to stop it.
- The `reset` callback must clear the store's per-person state. The hook does not clear anything itself.
