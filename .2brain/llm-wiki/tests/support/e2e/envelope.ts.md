---
source: tests/support/e2e/envelope.ts
source_sha256: c940c68acb47800d5153dacc34873fb84f4464bfbfde9cd07582bcfca206f2aa
context_sha256: f6df862a9a9254574badc6df98a9d8acde69a056f73d29f41d51f7e58908dc55
generated_at: 2026-12-14T11:56:53.262301+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/envelope.ts

## Purpose
Cypress e2e support module for tests that stub error responses. It provides a guard that checks a stubbed HTTP status against the statuses the OpenAPI contract declares for an operation. It also re-exports the error-code and problem-stub helpers, so specs can import them from one place.

## Key elements
- `expectDeclaredStatus(method, pathTemplate, status)`: runs the `declaredStatuses` Cypress task with `{ method, pathTemplate }` (logging disabled). It asserts that the returned list of declared statuses includes `status`, and fails the test if it doesn't. The failure message reads `statuses openapi.yaml declares for METHOD path`. It returns a `Cypress.Chainable<number[]>` that wraps the declared statuses.
- `ERROR_CODES`, `ErrorCode` (type): re-exported from `contracts/rest.generated/error-codes`.
- `PROBLEM_MEDIA_TYPE`, `rejectEnvelope`, `RejectResponse` (type): re-exported from `../problem-stub`.

## Relationships
- `tests/support/problem-stub.ts` is the source of the re-exported `PROBLEM_MEDIA_TYPE`, `rejectEnvelope` and `RejectResponse`.
- `src/modules/account/tests/e2e/auth.cy.ts`, `tests/e2e/specs/journeys/fr6-too-many-attempts.cy.ts` and `tests/support/e2e/action-table.ts` are graph neighbors of this file. The file's content doesn't show how they use it.
- The `declaredStatuses` task is not defined here. It must be registered elsewhere in the Cypress configuration, and this file only invokes it.

## Notes
- `pathTemplate` must be written as `openapi.yaml` spells it, with placeholders such as `/orders/{id}/cancel`, not a concrete URL.
- The point of the check is to stop a stub from exercising a branch the real server cannot produce.
- `method` is upper-cased only in the failure message. It is passed to the task as given.
