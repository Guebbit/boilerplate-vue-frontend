---
source: tests/support/e2e/envelope.ts
source_sha256: c940c68acb47800d5153dacc34873fb84f4464bfbfde9cd07582bcfca206f2aa
context_sha256: 4b5d85793258c7e280ee5d75919c011836858b67d5589668c212f8913e14066f
generated_at: 2026-12-14T08:47:25.848897+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/envelope.ts

## Purpose
Cypress e2e helper for tests that stub error responses. It guards against stubbing a status the API contract (`openapi.yaml`) doesn't declare for an operation, and re-exports the error-envelope building blocks so specs can import them from one place.

## Key elements
- `expectDeclaredStatus(method, pathTemplate, status)` — calls the Cypress task `declaredStatuses` (with `log: false`) to get the statuses `openapi.yaml` declares for the operation. It asserts that the list includes `status`, with a message naming the upper-cased method and path template. It yields the declared status array as a `Cypress.Chainable<number[]>`. `pathTemplate` must be spelled as in the spec, e.g. `/orders/{id}/cancel`.
- `ERROR_CODES`, `ErrorCode` — re-exported from `contracts/rest.generated/error-codes`.
- `PROBLEM_MEDIA_TYPE`, `rejectEnvelope`, `RejectResponse` — re-exported from `../problem-stub`.

## Relationships
- `tests/support/problem-stub.ts` is the source of the re-exported `PROBLEM_MEDIA_TYPE`, `rejectEnvelope` and `RejectResponse`. This file only forwards them and adds the contract check.
- `tests/support/e2e/action-table.ts` is a graph neighbor, but this file does not reference it, so no interaction is visible here.
- It depends on a `declaredStatuses` Cypress task being registered elsewhere (not defined in this file).

## Notes
- The check exists so a stub never exercises a branch the real server cannot produce.
- It uses a `/// <reference types="cypress" />` directive for the `cy` and `Cypress` globals, and relies on the global `expect`.
