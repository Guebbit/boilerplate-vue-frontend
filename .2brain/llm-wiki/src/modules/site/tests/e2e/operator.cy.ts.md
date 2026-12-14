---
source: src/modules/site/tests/e2e/operator.cy.ts
source_sha256: 3f0f66ca11e44d1f1884a8d0dfa5aad9ea81efcd88a8491a20e6f32ba0fd6f5c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:27:57.356464+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/e2e/operator.cy.ts

## Purpose
Cypress end-to-end spec that checks the site shows who operates it, as a visitor would read it. That means the footer line on every page and the identity block on the Legal notice and Privacy pages. The operator is configured per deployment (`NODE_LEGAL_*`). The spec therefore reads the expected text from the backend's `GET /config` response instead of hardcoding it.

## Key elements
- `Operator` (interface): the slice of `GET /config`'s `operator` object the spec uses. Its fields are `legalName`, optional `vatNumber`, `street`, `city` and `email`.
- `operatorFromConfig()`: reads `apiUrl` through `cy.env`, calls `GET {apiUrl}/config` with `cy.request`, and yields `response.body.operator`.
- `describe('Site · the operator')`: the test suite. Its `beforeEach` visits `/en` and then calls `cy.restore()`.
  - Footer test: visits `/en` and asserts `[data-test=footer-operator]` contains `legalName`. It also asserts the VAT number is present, but only if the operator has one.
  - Identity test: visits `/en/legal` and `/en/privacy`. On each it asserts `[data-test=operator-identity]` contains `legalName`, `street`, `city` and `email`.

## Relationships
No graph neighbors, so no file-level dependencies are tracked. At runtime the spec talks to the backend's public `GET /config` endpoint, reached via the `apiUrl` Cypress env value. It also relies on the `data-test` hooks `footer-operator` and `operator-identity` in the site's UI.

## Notes
- The operator data comes from the same source the frontend uses, so the spec checks that the page renders what the deployment configures, not any fixed values.
- The VAT check is conditional, so a deployment without `vatNumber` skips it.
- Only the English routes (`/en`, `/en/legal`, `/en/privacy`) are covered.
