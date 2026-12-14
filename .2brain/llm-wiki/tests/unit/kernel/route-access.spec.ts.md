---
source: tests/unit/kernel/route-access.spec.ts
source_sha256: 8d2914721de3be77bf10d966a20309f24f9b2e36fb343e5ff3de1151320a68cb
context_sha256: 866d7286efa718ad207d4b0d35034f77550ec161045ef36bf5da57d9bd981ffc
generated_at: 2026-12-14T09:12:47.915131+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/route-access.spec.ts

## Purpose
Unit test for `canAccess` from `@/kernel/route-access`, the single access rule shared by the router guard, the nav and the History link. Because `canAccess` is a pure function of a visitor's standing and a route's requirement, the spec checks the full truth table instead of sampling it.

## Key elements
- **`visitor(isAuth, ...rules)`**: builds a fake standing with `isAuth` and a `can(action, subject)` that matches against a list of `"action subject"` strings.
- **Fixtures**:
  - `guest`: signed out.
  - `customer`: signed in, no rules.
  - `editor`: `update Note`, `read Translation`.
  - `rowReader`: `read Note` (a customer who reads only their own rows).
  - `rowStaff`: `read Note` and `display Note`.
  - `owner`: `update Note`, `read Translation`, `admin Note`.
- **`describe('canAccess')` with one `it.each` table**: each row is `[label, meta, who, expected]` and asserts `canAccess(meta, who)` equals `expected`.

## Rules covered by the table
- **No requirement:** the route is public.
- **`access: 'guest'`:** only signed-out visitors pass.
- **`access: 'auth'`:** only signed-in visitors pass.
- **`can: [action, subject]`:** the rule implies a session, so a guest is refused before the ability is consulted. This holds even when there is no `access` field.
- **A different rule is not a partial answer:** holding `update Note` does not open an `admin Note` route. A different subject also counts as a different rule (`read Note` does not open `read Translation`).
- **`access: 'open'`:** a guest always passes. A signed-in visitor passes only if there is no rule, or if they hold the rule.
- **Staff action `display`:** `read Note` opens the plain route but not the `display Note` one. Staff, who hold both, open either.

## Relationships
The only graph neighbor is `src/app/forget-viewer-queries.ts`. This file does not import it, and nothing in the spec shows a direct interaction. The spec imports `canAccess` from `@/kernel/route-access` and the `PermissionAction` type from `@/infrastructure/session`.

## Notes
- The `// requires-module: notes` header marks the spec as depending on the `notes` module.
- The table is declared `as const`, so the meta objects are typed as literals.
- The visitor fake implements only `isAuth` and `can`, which is all `canAccess` is given here.
