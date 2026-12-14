---
source: tests/support/unit/config-answer.ts
source_sha256: e47800eb3154fc9a6c5eb59eda1eeebeac2c8c26729bf0d822630d25404f7772
context_sha256: 4901d23b301191534c3cecb83b8fcd263cd5a68d61a60d363fe0ae444658c4e6
generated_at: 2026-12-14T08:51:21.741356+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/config-answer.ts

## Purpose
A test fixture that builds a `GET /config` response body. It returns a complete, contract-shaped answer with sensible defaults, so each test overrides only the parts it cares about.

## Key elements
- `ConfigParts` (interface): optional overrides for each part of the answer.
  - `session`: session mode and lifetimes.
  - `oauthProviders`: OAuth provider names.
  - `antibot`: human-challenge config.
  - `supportEmail`: the address the contact page shows.
  - `operator`: who runs the site. The Terms, Legal and Privacy pages and the footer print it.
  - `termsVersion`: which text of the Terms is in force.
- `configAnswer(parts = {})`: returns an object with `session`, `oauthProviders`, `antibot`, `supportEmail`, `operator` and `termsVersion`. Each field is the supplied part or a default (`??`).
  - Defaults:
    - `session`: `jwt` mode, with lifetimes of 86,400 s (short), 604,800 s (medium) and 2,592,000 s (long).
    - `oauthProviders`: `[]`.
    - `antibot`: provider `none`, empty parameters, rungs `identityBudgets: true` and `emailPolicy: 'off'`.
    - `supportEmail`: `support@example.com`.
    - `operator`: Example S.r.l., Via Roma 1, Milano 20100, IT, with an email and a phone number.
    - `termsVersion`: `'1'`.

## Relationships
Used as a shared fixture by the specs that exercise config-driven UI:
- `footer-operator.spec.ts`, `legal-page.spec.ts`, `operator-identity-block.spec.ts` and `privacy-page.spec.ts` (under `src/modules/site/tests/`) cover operator and legal content. They can override `operator`, `supportEmail` or `termsVersion`.
- `tests/unit/app/app-without-modules.spec.ts` and `tests/unit/app/development-panel.spec.ts` are app-level specs that need a valid config answer.

## Notes
- Overrides replace a whole part. They are not deep-merged. Passing `session` or `operator` supplies the entire object, so omitted keys are not filled from the defaults.
- The `session`, `antibot` and `operator` overrides are typed `Record<string, unknown>`, so the shape is not enforced by the type. The module doc says the fixture stays inside the contract's shape.
