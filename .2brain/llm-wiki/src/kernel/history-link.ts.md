---
source: src/kernel/history-link.ts
source_sha256: 262af84d83650cf7649faabdbc90b9236ffd5e5f827169ec9e62dfa92181bf4f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:16:26.353594+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/history-link.ts

## Purpose
Provides the composable that builds the target of a staff record page's "History" button: the audit log filtered to that record (`GET /audit?target=<id>`). The link is shown only when the build actually ships the audit route and the current visitor is permitted to open it.

## Key elements
- `useHistoryLink(target)`: a composable to call from `setup`.
  - `target` is a `MaybeRefOrGetter<string | undefined>`: a record id, or its tag for records keyed by one. An empty value hides the button.
  - It returns a `computed` that is a locale-prefixed route location for the button's `:to`, or `undefined` while the button must stay hidden.
  - Internally it gets the router (`useRouter`) and the session store (`useSessionStore`), then on each evaluation:
    1. Resolves `target` with `toValue` and returns `undefined` if it is empty.
    2. Calls `linkIfRouted(router, 'AuditLog', undefined, { target: id })` to build the link, which gives nothing if the route isn't registered.
    3. Checks `canAccess(router.resolve(link).meta, session)`.
    4. Wraps the link with `routerLinkI18n` when both checks pass.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are documented here. For reference, the file's imports (`linkIfRouted`, `canAccess`, `useSessionStore`, `routerLinkI18n`, plus `vue` and `vue-router`) are described under Key elements.

## Notes
- The two checks are separate. `linkIfRouted` answers "is there an audit log in this build", and `canAccess` answers "may this visitor see it".
- The `AuditLog` route belongs to a sibling module and is referenced by name only, so this file has no hard dependency on it.
- Because the result is a `computed`, it re-evaluates when `target` or the session changes.
