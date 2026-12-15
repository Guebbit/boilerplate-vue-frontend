---
source: tests/support/unit/account-view.ts
source_sha256: 5415bf0e18a44520cb1d1dfe92b3cb21d7f16805ea5bdf1949fcd92cc523d024
context_sha256: ec436ec8af5b975cd924c484638c62d8cbfac5bcd7267e83ee8c3c26d44be330
generated_at: 2026-12-14T12:02:42.518549+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/account-view.ts

## Purpose
Test-support fixture that builds the "account view" the server returns for `GET /account` and on sign-in. The view is the account record plus its packed CASL rules and an idle-activity clock. Fixtures must be packed because the session store unpacks them with CASL's own reader, so an unpacked fixture would be unusable by a real client.

## Key elements
- `CUSTOMER_RULES` — default packed tenant rules for a signed-in customer. It allows reading `Product` where `active: true` and `deletedAt: null`. It also allows reading `Order` where `userId: 'u1'` and `deletedAt: null`.
- `accountView(user, tenant = CUSTOMER_RULES)` — generic helper that spreads the given record and adds two fields:
  - `abilities`: `{ platform: [], tenant, version: 36, grantableRoles: [], secondFactorRequired: false }`
  - `activity`: `{ lastActiveAt: '2026-01-01T00:00:00.000Z' }`

## Relationships
- It is imported by the account module's unit specs under `src/modules/account/tests/`. These cover auth login (MFA and restore), session, signup, credential, OAuth links store, password breach hint, profile (account consent, avatar, guest consent sync, page, stale record), and two-factor (enroll countdown and store).
- Those specs use it to build server-shaped account responses. Pass a custom `tenant` array to override the default customer rules.

## Notes
- `CUSTOMER_RULES` hardcodes `userId: 'u1'`, so specs that use the default rules assume a user with that id.
- `abilities.version` (36), `platform: []`, `grantableRoles: []`, `secondFactorRequired: false` and `lastActiveAt` are fixed. Only the tenant rules can be overridden. Any other values must be set by the spec after calling the helper.
- Only `tenant` is parameterized, so specs that need a second factor required can't get it from this helper without overriding the result.
