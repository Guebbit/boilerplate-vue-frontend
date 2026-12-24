---
source: tests/unit/kernel/route-access.spec.ts
source_sha256: 7c0539dc99234c29dbf049e3cc73970d55a8cea405579ba67e59f968050c800e
context_sha256: 866d7286efa718ad207d4b0d35034f77550ec161045ef36bf5da57d9bd981ffc
generated_at: 2026-12-24T04:27:25.668155+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/route-access.spec.ts

## Purpose
Unit tests for `canAccess` from `@/kernel/route-access`, the single access rule shared by the router guard, the navigation and the History link. Because `canAccess` is a pure function of a visitor's standing and a route's requirement, the spec checks the whole truth table rather than a sample of cases.

## Key elements
- **`visitor(isAuth, ...rules)`**: builds a stub standing with `isAuth` and a `can(action, subject)` method that matches against a list of `"action subject"` strings. It uses the `PermissionAction` type from `@/infrastructure/session`.
- **Fixtures**:
  - `guest`: signed out.
  - `customer`: signed in, no rules.
  - `editor`: `update Note` and `read Translation`.
  - `rowReader`: `read Note` (own rows only).
  - `rowStaff`: `read Note` and `readAll Note`.
  - `owner`: `update Note`, `read Translation` and `updateAll Note`.
- **`describe('canAccess')` with one `it.each` table**: each row is `[label, meta, who, expected]`, run as `canAccess(meta, who)` and compared with `toBe(expected)`.

## Behaviours covered
- **Public route (`{}`)**: everyone is allowed.
- **`access: 'guest'`**: only signed-out visitors pass.
- **`access: 'auth'`**: only signed-in visitors pass.
- **`can: [action, subject]`**:
  - A guest is always refused, because the session is checked before the ability.
  - The rule is the whole requirement. Holding a different action (`update` vs `updateAll`) or a different subject (`Note` vs `Translation`) does not count.
  - A rule with no `access` still refuses a guest.
- **`access: 'open'`**: a guest passes. The rule is asked only of signed-in visitors, so a signed-in visitor lacking the rule is refused.
- **Staff action `readAll`**: `read` opens a plain route but not a `readAll` one. `rowStaff` holds both and opens either.

## Relationships
The graph lists `src/app/forget-viewer-queries.ts` as a neighbor, but this spec does not reference it. Its direct dependencies are `@/kernel/route-access` (the code under test) and the `PermissionAction` type from `@/infrastructure/session`.

## Notes
- The file starts with a `// requires-module: notes` marker comment.
- The table is `as const`, so the `meta` objects are typed as literal readonly values.
- The spec says its coverage is deliberately exhaustive. It names the signed-in visitor on a guest-only page as the kind of row that is easy to overlook.
