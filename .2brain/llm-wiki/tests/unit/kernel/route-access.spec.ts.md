---
source: tests/unit/kernel/route-access.spec.ts
source_sha256: 8d2914721de3be77bf10d966a20309f24f9b2e36fb343e5ff3de1151320a68cb
context_sha256: 866d7286efa718ad207d4b0d35034f77550ec161045ef36bf5da57d9bd981ffc
generated_at: 2026-12-14T12:28:17.308186+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/kernel/route-access.spec.ts

## Purpose
Unit tests for `canAccess` from `@/kernel/route-access`, the single access rule shared by the router guard, the nav and the History link. Since `canAccess` is a pure function of a visitor's standing and a route's requirement, the spec checks the whole truth table rather than a sample.

## Key elements
- `visitor(isAuth, ...rules)`: builds a fake standing with `isAuth` and a `can(action, subject)` that matches against a list of `"action subject"` strings.
- Fixtures:
  - `guest`: signed out.
  - `customer`: signed in, no rules.
  - `editor`: signed in; `update Note`, `read Translation`.
  - `rowReader`: signed in; `read Note` only.
  - `rowStaff`: signed in; `read Note` and `display Note`.
  - `owner`: signed in; `update Note`, `read Translation`, `admin Note`.
- A single `it.each` table of `[label, meta, who, expected]` rows, run as `'%s route -> %s'` and asserting `canAccess(meta, who)` equals `expected`.

Cases covered:
- `public`, `guest-only` (`access: 'guest'`) and `auth-only` (`access: 'auth'`).
- Permission rules (`can: [action, subject]`) always require a session, so a guest is refused before the ability is consulted.
- A different rule is no partial answer: an editor is refused on an `admin` route. A different subject counts as a different rule too.
- A rule with no `access` still refuses a guest.
- `access: 'open'` lets a guest through. The rule is asked only of signed-in visitors, so a signed-in visitor without it is refused.
- The staff action `display`: `read` opens the plain route but not the `display` route. Staff, who hold both, open either.

## Relationships
The only listed graph neighbor is `src/app/forget-viewer-queries.ts`. The spec does not import it or reference it. It imports `canAccess` from `@/kernel/route-access` and the `PermissionAction` type from `@/infrastructure/session`.

## Notes
- The header comment `// requires-module: notes` marks the spec as depending on the `notes` module.
- The table is exhaustive on purpose. The comment says the untested rows, such as a signed-in visitor on a guest-only page, are where access rules tend to go wrong.
- The table is declared `as const`, so `meta` and the visitor values keep literal types.
