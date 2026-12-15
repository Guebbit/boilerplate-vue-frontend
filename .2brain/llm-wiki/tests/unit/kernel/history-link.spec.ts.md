---
source: tests/unit/kernel/history-link.spec.ts
source_sha256: b7054b73992429cf2be88c1515e4aa1238929356b5b46409e87a7058bbff1454
context_sha256: f3aee53747232d7c18eceecf33421717fe382c64e130385a84bab846c6f174f4
generated_at: 2026-12-14T12:27:28.138575+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/history-link.spec.ts

## Purpose
Unit tests for the `useHistoryLink` composable (`src/kernel/history-link.ts`). The composable produces the audit-log link shown on a staff record page. The tests check that the link only appears when the record is known, the build ships an `AuditLog` route, and the caller has `read:AuditLog`. The file carries a `// requires-module: observability` marker.

## Key elements
- `routerWith(withAuditLog)` builds a memory-history router. It always has a `Home` route. When `withAuditLog` is true it also has an `/audit` route named `AuditLog`, with `meta: { access: 'auth', can: ['read', 'AuditLog'] }` (mirroring `src/modules/observability/routes.ts`).
- `signIn(canReadAuditLog)` signs in via `signInForTest()`, sets a viewer (admin role) on the session store, and calls `setAbilities`. The tenant abilities include `['read', 'AuditLog']` only when the flag is true. Platform abilities are empty.
- `linkFor(target, router)` mounts a probe component with the router installed. Inside `setup()` it calls `useHistoryLink(target)` and returns the computed link.
- `beforeEach` installs a fresh Pinia.
- Test cases:
  - A permitted caller gets a link with `name: 'AuditLog'` and `query: { target: 'p1' }`.
  - The link follows a reactive record. It is `undefined` while there is no record, and it becomes `{ name: 'AuditLog', query: { target: 'p2' } }` once the record is set.
  - The link is `undefined` without `read:AuditLog`.
  - The link is `undefined` when the router has no `AuditLog` route, even if the caller holds the ability.

## Relationships
- `tests/support/unit/fake-session.ts` provides `signInForTest()`. It sets up the signed-in session state, and this spec then fills in the viewer and abilities on the session store.

## Notes
- The `linkFor` result is read through `.value`, so `useHistoryLink` returns a ref or computed.
- The access rule on the test route (`access: 'auth'`, `can`) is what the link's permission check is based on, per the inline comment. Changing the real route's rule would need a matching change in `routerWith`.
