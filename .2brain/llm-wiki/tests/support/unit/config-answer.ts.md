---
source: tests/support/unit/config-answer.ts
source_sha256: e47800eb3154fc9a6c5eb59eda1eeebeac2c8c26729bf0d822630d25404f7772
context_sha256: a6082774320f61dd53ca649e495de89696e656644d0134a82bc0e88546a5ebf4
generated_at: 2026-12-24T23:48:11.767956+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/config-answer.ts

## Purpose
A unit-test fixture that builds a `GET /config` response body. It covers the public config: session mode, OAuth providers, human-check (antibot) config, support address, site operator, and Terms version. The result stays within the contract's shape, and each part can be overridden per test case.

## Key elements
- `ConfigParts` — optional overrides, one per top-level key: `session`, `oauthProviders`, `antibot`, `supportEmail`, `operator`, `termsVersion`.
- `configAnswer(parts = {})` — returns the config object. Any part not supplied falls back to its default.

Defaults:
- `session`: `jwt` mode with lifetimes of 86,400 s (short), 604,800 s (medium) and 2,592,000 s (long).
- `oauthProviders`: `[]`.
- `antibot`: provider `none`, empty `parameters`, and `rungs` of `identityBudgets: true` and `emailPolicy: 'off'`.
- `supportEmail`: `support@example.com`.
- `operator`: Example S.r.l., Via Roma 1, Milano 20100, IT, with an email and a phone number.
- `termsVersion`: `'1'`.

## Relationships
The account specs (auth session/signup, credential, development-block, OAuth buttons/continue/oauth, password-breach-hint, session-refresh, signup-antibot, signup-continue, terms-page), the antibot development-block spec, and the site specs (footer-operator, legal-page) are the neighbors. They use this fixture to stub the config answer with only the parts a case needs. Examples are OAuth providers for the OAuth specs, an antibot config for the antibot specs, and operator or Terms version for the legal and footer specs.

## Notes
- Overrides replace a whole part and are not deep-merged. Passing `session` or `antibot` means supplying the full object.
- The `session`, `antibot` and `operator` overrides are typed `Record<string, unknown>`, so the compiler does not check their shapes against the contract.
- The defaults describe a plain setup: JWT sessions, no OAuth, no challenge.
