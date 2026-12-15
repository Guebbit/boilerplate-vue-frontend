---
source: src/modules/site/tests/e2e/operator.cy.ts
source_sha256: 3f0f66ca11e44d1f1884a8d0dfa5aad9ea81efcd88a8491a20e6f32ba0fd6f5c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:10:21.061846+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/e2e/operator.cy.ts

## Purpose
A Cypress end-to-end spec that checks the site shows who operates it: the footer line on every page, and the identity block on the Legal notice and Privacy pages. The operator is configured per deployment (`NODE_LEGAL_*`), so the spec doesn't hardcode expected text. It reads the expected values from the backend's `GET /config`.

## Key elements
- `Operator` (interface): the slice of `GET /config`'s `operator` that the spec reads. Fields are `legalName`, optional `vatNumber`, `street`, `city` and `email`.
- `operatorFromConfig()`: gets `apiUrl` from `cy.env`, requests `${apiUrl}/config`, and yields `response.body.operator` as a Cypress chain.
- `describe('Site · the operator')`: its `beforeEach` visits `/en` and then calls `cy.restore()`. It contains two tests:
  - Footer test: visits `/en` and asserts `[data-test=footer-operator]` contains `legalName`. It also asserts the VAT number, but only if the operator has one.
  - Identity test: visits `/en/legal` and `/en/privacy`. On each, it asserts `[data-test=operator-identity]` contains the operator's `legalName`, `street`, `city` and `email`.

## Relationships
No graph neighbors. The spec has no dependencies on other files in the graph. At runtime it relies only on:
- The backend's public `GET /config` endpoint, reached via the `apiUrl` Cypress env value.
- The `footer-operator` and `operator-identity` `data-test` hooks, plus the `/en`, `/en/legal` and `/en/privacy` routes in the site's UI.

## Notes
- Expected values come from the backend, not from fixtures, so the spec follows whatever operator the deployment is configured with.
- `vatNumber` is optional, and the VAT assertion is skipped when it is absent.
- Only the English locale (`/en`) is covered.
