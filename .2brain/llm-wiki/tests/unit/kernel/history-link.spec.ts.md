---
source: tests/unit/kernel/history-link.spec.ts
source_sha256: ebc232d18777aff38690c1f6c0b62227298314dcaa1acf85e68cb52213f91476
context_sha256: f3aee53747232d7c18eceecf33421717fe382c64e130385a84bab846c6f174f4
generated_at: 2026-12-14T09:12:01.915001+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/history-link.spec.ts

## Purpose
Unit tests for the `useHistoryLink` composable. The composable yields the audit-log link for a staff record page. The link appears only when the record is known, the build ships an `AuditLog` route, and the caller satisfies that route's access rule.

## Key elements
- `routerWith(withAuditLog)` builds a memory-history router with a `Home` route. When the flag is true it also adds an `/audit` route named `AuditLog`, with `meta: { access: 'auth', can: ['read', 'Note'] }`.
- `signIn(canReadAuditLog)` signs in through `signInForTest()`. It then sets a viewer (`admin` role) on the session store and calls `setAbilities`. The tenant abilities are `[['read', 'Note']]` when permitted and `[]` when not. Platform abilities are always empty.
- `linkFor(target, router)` mounts a probe component with the router installed. It calls `useHistoryLink(target)` inside `setup()` and returns the resulting link, which tests read through `.value`.
- `beforeEach` installs a fresh Pinia via `setActivePinia(createPinia())`.
- Test cases:
  - A permitted caller gets a link with `name: 'AuditLog'` and `query: { target: 'p1' }`.
  - The link is `undefined` while the record is `undefined`. It then follows the record when a `ref` changes to `'p2'`.
  - The link is `undefined` for a caller without the ability.
  - The link is `undefined` when the router has no `AuditLog` route, even for a caller who holds the ability.

## Relationships
- Imports `signInForTest` from `tests/support/unit/fake-session.ts` to put the session store into a signed-in state. `signIn` then overrides the viewer and abilities on the session store.

## Notes
- The test route's `meta.access` and `meta.can` mirror what the real audit route declares, so the tests assume the link checks the target route's own access rule, not a rule of its own.
- The composable takes a getter (`() => string | undefined`), so the tests cover reactivity by reading a `ref` inside it.
- The composable runs inside a mounted component, as a page would use it, because it needs the router and the active Pinia.
