---
source: src/kernel/history-link.ts
source_sha256: 262af84d83650cf7649faabdbc90b9236ffd5e5f827169ec9e62dfa92181bf4f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:04:35.907019+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/history-link.ts

## Purpose
Provides the link for the "History" button on a staff record page. That link points to the audit log filtered on the record (`GET /audit?target=<id>`). The link is only produced when the audit route exists in the build and the current visitor is allowed to access it. Otherwise the button stays hidden.

## Key elements
- `useHistoryLink(target)`: composable, called from `setup`.
  - `target` is a `MaybeRefOrGetter<string | undefined>`: a record id, or a tag for records keyed by one.
  - It returns a `computed` that yields a locale-prefixed route location for the button's `:to`, or `undefined` when the button must be hidden.
  - An empty `target` gives `undefined`.
  - Otherwise it builds the link with `linkIfRouted(router, 'AuditLog', undefined, { target: id })`.
  - It then checks `canAccess(router.resolve(link).meta, session)`.
  - If both pass, it wraps the result in `routerLinkI18n(link)`.

## Relationships
The dependency graph lists no neighbors for this file. It relies on helpers imported from other modules (`linkIfRouted`, `canAccess`, `useSessionStore`, `routerLinkI18n`) and on `vue` and `vue-router` (`useRouter`, `computed`, `toValue`), but none of these are tracked as graph neighbors.

## Notes
- The `AuditLog` route belongs to a sibling module and is referenced by name only. It may be absent from a build.
- There are two separate checks. `linkIfRouted` answers whether an audit log exists. `canAccess` answers whether this visitor may see it. Both must pass.
- `useRouter` and `useSessionStore` are called once in the composable body, so `useHistoryLink` must be called during `setup`.
