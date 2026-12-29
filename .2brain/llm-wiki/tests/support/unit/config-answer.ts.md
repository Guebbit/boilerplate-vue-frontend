---
source: tests/support/unit/config-answer.ts
source_sha256: e47800eb3154fc9a6c5eb59eda1eeebeac2c8c26729bf0d822630d25404f7772
context_sha256: 4512392c815d3f08f63f7409bf08f2011c06fa005448e1afe7807cbb6045aaba
generated_at: 2026-12-29T06:19:02.125570+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/config-answer.ts

## Purpose
A unit-test fixture that builds a `GET /config` response body. It covers session mode, OAuth providers, the human-check (antibot) config, the support address, the site operator and the Terms version. The defaults follow the contract's shape, and any part can be overridden per test case.

## Key elements
- `ConfigParts`: an interface with optional overrides for `session`, `oauthProviders`, `antibot`, `supportEmail`, `operator` and `termsVersion`.
- `configAnswer(parts = {})`: returns the full config object. Each field uses the override if one is given (via `??`) and falls back to a default otherwise.
  - `session`: `jwt` mode with lifetimes of 86,400 s (short), 604,800 s (medium) and 2,592,000 s (long).
  - `oauthProviders`: `[]`.
  - `antibot`: provider `none`, empty `parameters`, and `rungs` of `{ identityBudgets: true, emailPolicy: 'off' }`.
  - `supportEmail`: `support@example.com`.
  - `operator`: a sample Italian company ("Example S.r.l.", Milano, with street, zip, country, email and phone).
  - `termsVersion`: `'1'`.

## Relationships
Spec files import this fixture to stub the config response:
- **Account specs**: auth-session, auth-signup, credential, development-block, oauth-buttons, oauth-continue, oauth, password-breach-hint, profile-account-consent, session-refresh, signup-antibot, signup-continue and terms-page.
- **Antibot spec**: `development-block`.
- **Site spec**: `footer-operator`.

The fields line up with what those specs exercise:
- `oauthProviders` for the OAuth button specs.
- `antibot` for the signup-antibot and development-block specs.
- `operator` for the footer-operator spec.
- `termsVersion` for terms-page and consent.
- `session` for the session specs.

## Notes
- Each override replaces its whole part. `session`, `antibot` and `operator` are not merged with their defaults, so a partial object drops the other default keys.
- `ConfigParts` types `session`, `antibot` and `operator` as `Record<string, unknown>`, so the compiler does not check their contents against the real contract.
- The defaults describe a neutral setup: JWT sessions, no OAuth and no challenge. Tests only override the parts they care about.
