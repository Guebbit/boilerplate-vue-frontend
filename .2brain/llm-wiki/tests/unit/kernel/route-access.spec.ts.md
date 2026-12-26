---
source: tests/unit/kernel/route-access.spec.ts
source_sha256: 7c0539dc99234c29dbf049e3cc73970d55a8cea405579ba67e59f968050c800e
context_sha256: 866d7286efa718ad207d4b0d35034f77550ec161045ef36bf5da57d9bd981ffc
generated_at: 2026-12-24T23:58:22.233212+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/route-access.spec.ts

## Purpose
Unit test for `canAccess` from `@/kernel/route-access`, the single access rule shared by the router guard, the nav and the History link. Because `canAccess` is a pure function of a visitor's standing and a route's requirement, the spec checks the full truth table instead of sampling cases.

## Key elements
- **Visitor fixtures** built by a local `visitor(isAuth, ...rules)` helper. It returns `{ isAuth, can(action, subject) }`, and `can` matches against a list of `"action subject"` strings.
  - `guest`: signed out.
  - `customer`: signed in, no rules.
  - `editor`: `update Note` and `read Translation`.
  - `rowReader`: `read Note`.
  - `rowStaff`: `read Note` and `readAll Note`.
  - `owner`: `update Note`, `read Translation` and `updateAll Note`.
- **`describe('canAccess')` with one `it.each` table.** Each row is `[label, meta, visitor, expected]`. The test calls `canAccess(meta, who)` and asserts the boolean result.

## Behavior covered
- **No requirement:** every visitor passes.
- **`access: 'guest'`:** only signed-out visitors pass.
- **`access: 'auth'`:** only signed-in visitors pass.
- **`can: [action, subject]`:**
  - A guest is always refused, because a rule implies a session.
  - Holding a different action (`update` instead of `updateAll`) does not count.
  - Holding the same action on a different subject does not count.
  - A rule with no `access` field is still refused for a guest.
- **`access: 'open'`:**
  - A guest passes.
  - A signed-in visitor must satisfy the rule if one is given.
  - Without a rule, signed-in visitors pass.
- **Staff `readAll`:** a plain `read` does not satisfy a `readAll` rule. Staff hold both actions and satisfy either.

## Relationships
- Imports `canAccess` from `@/kernel/route-access` (the unit under test) and the `PermissionAction` type from `@/infrastructure/session`.
- The graph lists `src/app/forget-viewer-queries.ts` as a neighbor. This file shows no direct import of it or call into it.

## Notes
- The `// requires-module: notes` header comment is a marker. The file does not say what consumes it.
- The test rows use `as const`, so the `meta` objects are checked as literal route requirement shapes.
- Rows for a signed-in visitor on a guest-only page are called out in the comments as the kind of case that is easy to miss.
