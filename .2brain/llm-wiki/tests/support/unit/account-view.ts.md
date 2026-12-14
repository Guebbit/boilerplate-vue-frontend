---
source: tests/support/unit/account-view.ts
source_sha256: 5415bf0e18a44520cb1d1dfe92b3cb21d7f16805ea5bdf1949fcd92cc523d024
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:51:02.435718+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/account-view.ts

## Purpose

A unit-test fixture that builds the "account view" the server returns for `GET /account` and after sign-in: the account record, its packed permission rules, and an idle-activity timestamp. Fixtures are kept in packed form because the session store unpacks them with CASL's own reader, so an unpacked fixture would be unusable by a real client.

## Key elements

- **`CUSTOMER_RULES`** (`unknown[]`): default packed rules for a signed-in customer.
  - `['read', 'Product', { active: true, deletedAt: null }]`
  - `['read', 'Order', { userId: 'u1', deletedAt: null }]`
- **`accountView(user, tenant = CUSTOMER_RULES)`**: generic over any object type. It spreads `user` and adds:
  - `abilities`: `{ platform: [], tenant, version: 36, grantableRoles: [], secondFactorRequired: false }`
  - `activity`: `{ lastActiveAt: '2026-01-01T00:00:00.000Z' }`

## Relationships

No graph neighbors. The file has no imports. Its doc comment says the session store consumes this shape, but that dependency is not visible here.

## Notes

- Only the tenant rules can be overridden. `platform` and `grantableRoles` are always empty, `secondFactorRequired` is always `false`, and `version` is fixed at `36`.
- `lastActiveAt` is a fixed past timestamp, so it is deterministic but not "now".
- The `Order` rule hardcodes `userId: 'u1'`. Specs that use a different user id must pass their own `tenant` rules.
- Rule arrays are typed `unknown[]`, so nothing checks their shape.
