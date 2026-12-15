---
source: src/modules/webhooks/tests/e2e/actions.cy.ts
source_sha256: 20f76e4c8fa553df1f57c3a8aa98e5c2089c6cf1e22c0d903bb419d2f6dd9c07
context_sha256: 85ca370da5d8e238ace299012d3845130d4478c030fa3dca3ce81c25a063b53b
generated_at: 2026-12-14T11:21:22.072933+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/e2e/actions.cy.ts

## Purpose
Cypress e2e spec that declares the webhooks module's failure scenarios as rows and hands them to the shared `actionTable` runner. Each row has a request answered with a server fault. The row must show the alert, keep what the user typed (or keep the row listed), and work again once the stub is removed.

## Key elements
- `unique()`: builds a per-run name (`Date.now()` plus a random number) so two specs on one backend don't collide. It is used for sink endpoint paths (`/hook-...`).
- `actionTable('webhooks', [...])`: registers four rows, all with the `admin` persona:
  - **Failed create** (`kind: 'form'`): the route is `/en/webhooks/subscriptions/create`. `prepare` fills the URL (from `sinkEndpoint`), the description, and the `note.published` event type, then closes the picker. Intercepts `POST **/webhooks/subscriptions`. Expects the `webhook-create-error` alert with the message "The create failed".
  - **Failed edit** (`kind: 'form'`): `route` creates a subscription and returns its `/edit` URL. `prepare` waits for the URL field to be non-empty, then types a description. Intercepts `PATCH **/webhooks/subscriptions/*`. Expects the `webhook-edit-form-error` alert with the message "The save failed".
  - **Failed delete** (`kind: 'row'`): `route` creates a subscription and returns the list URL. `trigger` clicks the first `row-delete` and confirms the dialog. Intercepts `DELETE`. Expects the `webhooks-list-row-action-error` alert with the message "The delete failed", and `listed: '[data-test=list-row]'`.
  - **Slow record read** (`kind: 'slow'`): the edit page's `GET **/webhooks/subscriptions/*` is delayed. The form stays closed until the read lands, and a refetch keeps what was typed in the `webhook-description` field (`typed: 'typed before the switch'`).
- Each `intercept` pairs a `method` and `url` glob with an `operation` path template (`/webhooks/subscriptions` or `/webhooks/subscriptions/{id}`).

## Relationships
- `tests/support/e2e/action-table.ts`: provides `actionTable`, which runs each row (persona, route, prepare/trigger, intercept, kind, alert, message, etc.).
- `tests/support/e2e/integrator.ts`: provides `sinkEndpoint`, which supplies a receiving URL for the webhook subscriptions the rows create or fill in.

## Notes
- The `create` row's `prepare` waits for `[role=listbox]` to disappear after pressing Esc. The runner reads every input on the page as the form's typed values, so a slowly closing event picker (a checkbox per event) would be misread as typing.
- `route` can be a plain string or a function that creates its fixture data first. The edit, delete and slow rows use the function form.
- The spec also calls the custom Cypress commands `cy.pickOption` and `cy.createWebhookSubscription` without importing them, so they must be registered elsewhere in the support code.
