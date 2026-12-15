---
source: tests/support/unit/config-answer.ts
source_sha256: e47800eb3154fc9a6c5eb59eda1eeebeac2c8c26729bf0d822630d25404f7772
context_sha256: b72f76a30cbd45457ff25b47b30ceee9402556965bcfe5eacbd172cb75a0e106
generated_at: 2026-12-14T12:03:01.544119+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/config-answer.ts

## Purpose
A test fixture that builds a `GET /config` response body. It mirrors the public config contract (session mode, OAuth providers, human-check config, support address, operator, Terms version). Each part has a default and can be overridden, so a test only specifies what it cares about.

## Key elements
- `ConfigParts` — optional overrides for each part of the answer:
  - `session`
  - `oauthProviders`
  - `antibot`
  - `supportEmail`
  - `operator`
  - `termsVersion`
- `configAnswer(parts = {})` — returns the full config object. Each field uses the override if given, or else a default:
  - `session`: `jwt` mode with lifetimes of 86,400 s (short), 604,800 s (medium) and 2,592,000 s (long).
  - `oauthProviders`: `[]`.
  - `antibot`: `provider: 'none'`, empty `parameters`, and `rungs` with `identityBudgets: true` and `emailPolicy: 'off'`.
  - `supportEmail`: `support@example.com`.
  - `operator`: an example Italian company, "Example S.r.l." (Milano, IT), with an email and a phone number.
  - `termsVersion`: `'1'`.

## Relationships
The listed neighbors are specs under `src/modules/account/tests/`, `src/modules/antibot/tests/` and `src/modules/site/tests/`. They use this fixture to stub the config answer, so each spec can set only the area it tests:
- **Account specs** (auth session, signup, credential, OAuth, terms page and others) vary `session`, `oauthProviders`, `antibot` and `termsVersion`.
- **Antibot spec** (`development-block`) varies `antibot`.
- **Site specs** (footer operator, legal page, operator identity block) vary `operator` and `supportEmail`.

## Notes
- Overrides replace a part wholesale. They are not deep-merged, so an override of `operator` or `antibot` must supply every field it needs.
- The `??` fallback applies only to `undefined` and `null`. Falsy values such as `[]` or `''` are kept.
- The defaults are a deliberately minimal setup: JWT sessions, no OAuth, no challenge.
- Values are typed loosely (`Record<string, unknown>`), so the fixture does not check that overrides match the real contract.
