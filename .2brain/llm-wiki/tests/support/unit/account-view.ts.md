---
source: tests/support/unit/account-view.ts
source_sha256: 5415bf0e18a44520cb1d1dfe92b3cb21d7f16805ea5bdf1949fcd92cc523d024
context_sha256: bbfc94e183739870625fd4e904d6f1071d473f143ff227a1a537080d712839ce
generated_at: 2026-12-29T06:18:49.369298+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/account-view.ts

## Purpose
Test fixture helper that builds the account view the server returns from `GET /account` and on sign-in: the account record, its packed ability rules, and an activity timestamp. It exists so unit specs use fixtures in the packed shape that real clients receive, which the session store unpacks with CASL's own reader.

## Key elements
- `CUSTOMER_RULES` — default packed tenant rules for a signed-in customer. It allows `read` on `Product` where `active: true` and `deletedAt: null`. It also allows `read` on `Order` where `userId: 'u1'` and `deletedAt: null`.
- `accountView(user, tenant = CUSTOMER_RULES)` — generic helper that spreads the given record and adds:
  - `abilities`: `{ platform: [], tenant, version: 36, grantableRoles: [], secondFactorRequired: false }`
  - `activity`: `{ lastActiveAt: '2026-01-01T00:00:00.000Z' }`

## Relationships
The listed account-module specs are its neighbors in the dependency graph and consume it as a shared fixture. They cover auth (login MFA, login restore, session, signup, signup-continue), credentials, locale preference (including etag), OAuth links store, password breach hint, and profile (account consent, avatar, page, stale record). Nothing in this file imports from them.

## Notes
- `CUSTOMER_RULES` hard-codes `userId: 'u1'`, so specs using the default rules need a user with that id for the order rule to match.
- `version`, `lastActiveAt`, and the empty `platform` and `grantableRoles` are fixed values. A spec that needs different ones must override them after calling `accountView`, or build its own view.
- Pass a custom `tenant` array to give the user different permissions.
