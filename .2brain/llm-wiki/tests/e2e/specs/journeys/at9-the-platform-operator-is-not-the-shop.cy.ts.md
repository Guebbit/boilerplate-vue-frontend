---
source: tests/e2e/specs/journeys/at9-the-platform-operator-is-not-the-shop.cy.ts
source_sha256: 0f5b1b011346fa47ee3917ba9deaba44d81c5828e4caab2bd0de87384295bebb
context_sha256: 8962b51e2f00a5513a690aa856a94325c399e1e75638f9b8eabc05b559409f7c
generated_at: 2026-12-14T11:49:21.530345+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at9-the-platform-operator-is-not-the-shop.cy.ts

## Purpose
Cypress end-to-end journey "AT9 · The platform operator is not the shop". It checks that the operator role (a platform role with no shop membership) sees and can use only the platform pages: admin overview, audit tab and realtime stream. It must see nothing of the shop's customers, and shop pages must turn it back. The seeded `root` account is both administrator and operator, so it sees both halves. The operator's behavior inside the shop (basket, orders, inventory) is covered by a separate `at9b-…` spec. The file declares `// requires-module: account, observability, users`.

## Key elements
- `AuditRowLike` is a local interface for the audit rows the story reads: `action`, `actorRole` and optional `metadata.reason`.
- `IPV4` is a regex for a dotted-quad address. The incident trail must not show one to the operator.
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.
- Test 1, "the operator gets the platform pages and none of the shop, and root gets both":
  - Logs in as `operator`. The admin menu must include `/en/admin` and `/en/playground/realtime`, and must exclude `/en/users`, `/en/audit`, `/en/inventory`, `/en/products` and `/en/locales`.
  - Opens `/en/admin` and checks that `#admin-page` and the overview tab exist.
  - Checks that `/en/users` and `/en/audit` turn the operator back.
  - Switches to `admin` (root). The menu then includes admin, users and audit, and both `/en/admin` and `/en/users` (`#users-list-page`) open.
- Test 2, "the operator reads the incident trail with no addresses and no protected-role rows":
  - Creates two incidents: a refused login, and a `support` device `PATCH /users/{managerId}` that is refused with 403 `ROLE_MANAGEMENT_REQUIRED`.
  - As the operator, filters the admin audit tab by `auth.login`. Rows must exist and none may contain an IPv4 address.
  - Filtering by `security.forbidden` must return no rows.
  - Connects the realtime stream and expects status `open` and a feed summary containing `snapshot`.
  - Switches to `admin` and uses `eventually` to poll `GET /audit?target=<managerId>&pageSize=100` until a `security.forbidden` row appears with `actorRole` `support` and `metadata.reason` `role_protected`.

## Relationships
- `tests/support/e2e/steps.ts` supplies the story helpers: `adminMenuLinks`, `eventually`, `isTurnedBack`, `refuseALogin` and `refusedWith`.
- `tests/support/e2e/harness.ts` supplies `loginDevice`, which gives a device session for the `support` role so the test can send the refused request.

## Notes
- The test depends on seeded roles (`operator`, `admin`/root, `manager`, `support`).
- The file also calls custom Cypress commands (`cy.step`, `cy.restore`, `cy.loginAs`, `cy.switchUser`, `cy.accountInRole`, `cy.apiAs`). They are not imported here, and the file does not show where they are defined.
- The "no addresses" check reads the address cell text of each `list-row`. The test's wording says the address is replaced by a digest.
- Test 2 asserts that the operator does not see the protected-role refusal while the administrator does, so the audit view is filtered by role.
