---
source: tests/support/e2e/envelope.ts
source_sha256: c940c68acb47800d5153dacc34873fb84f4464bfbfde9cd07582bcfca206f2aa
context_sha256: 8bc85a83fcaf4edce7956382762eebe71289846aec31acbdad58067740279e9c
generated_at: 2026-12-29T06:16:49.411364+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/envelope.ts

## Purpose
Cypress E2E helper that guards stubbed error responses against the API contract. It provides an assertion that `openapi.yaml` actually declares a given status for an operation, so a stub never simulates a response the server cannot produce. It also works as a single import point for error-envelope helpers.

## Key elements
- `expectDeclaredStatus(method, pathTemplate, status)`: calls the Cypress task `declaredStatuses` (with `{ method, pathTemplate }`, logging off). It asserts that the returned list of declared statuses includes `status`, and fails the test with a message naming `METHOD pathTemplate` if it doesn't. It returns a `Cypress.Chainable<number[]>` wrapping the declared statuses. `pathTemplate` must be spelled as in `openapi.yaml`, e.g. `/orders/{id}/cancel`.
- Re-exports `ERROR_CODES` and the `ErrorCode` type from `contracts/rest.generated/error-codes`.
- Re-exports `PROBLEM_MEDIA_TYPE`, `rejectEnvelope` and the `RejectResponse` type from `../problem-stub`.

## Relationships
- `tests/support/problem-stub.ts`: the source of the re-exported `PROBLEM_MEDIA_TYPE`, `rejectEnvelope` and `RejectResponse`.
- `src/modules/account/tests/e2e/auth.cy.ts`, `tests/e2e/specs/journeys/ac4-my-laptop-was-stolen.cy.ts` and `tests/e2e/specs/journeys/fr6-too-many-attempts.cy.ts`: neighbors in the dependency graph, so presumably consumers of this module's helpers. The file content doesn't show how they use it.
- `tests/support/e2e/action-table.ts`: a neighbor in the graph. The file content shows no direct interaction.

## Notes
- `expectDeclaredStatus` depends on a `declaredStatuses` Cypress task being registered elsewhere, in the Node-side config. That task isn't defined in this file.
- `method` is upper-cased only for the failure message. It is passed to the task as given.
