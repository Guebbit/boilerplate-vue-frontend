---
source: tests/support/e2e/fixtures.ts
source_sha256: 7c98553a0c314cd7f279cc0a58fad2ee1e9a054e0fe959e16d3fe3423b2f3b31
context_sha256: b9ad46888c32a6a5b2b5ddc64d90dde4060a94ebcb231261bdc67eacd4a735b5
generated_at: 2026-12-14T11:57:10.179775+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/fixtures.ts

## Purpose
Registers Cypress custom commands that give end-to-end specs demo-dataset access by *property* rather than by hard-coded record id or title. Ids are backend-private and format-free in the shared contract, so specs either ask the backend for a subject, find a seeded account, or create the row they need. This file covers the last two: finding an account and creating rows.

## Key elements
- `cy.accountInRole(role)`: calls `GET /account` with the role's own credentials and yields `{ id, email }`. It throws if the API returns no body.
- `cy.apiAs(role, method, path, body?)`: one authenticated API call as a seeded account, made from Node. It yields the envelope's `data`, or `null` for a body-less answer.
- `cy.createWebhookSubscription(overrides?)`: admin `POST /webhooks/subscriptions`. The URL is a unique path on the seeded sink's origin and the default event type is `user.updated`.
- `cy.mintApiKey(overrides?)`: admin `POST /api-keys`. The name is unique per test, the default permission is `display:Locale`, and the key expires 30 days out. The yielded key includes its secret.
- `cy.createNote(overrides?)`: admin `POST /notes` with a per-test-unique title and a default body.
- `cy.seedNoteTranslations(id, titles)`: admin `PATCH /locales/translations/note/{id}`. It writes each locale's `title` with `origin: 'human'`.
- Local helpers: `apiAs` and `adminApi` wrap the `adminApi` Cypress task.
- Structural types `WebhookSubscriptionLike`, `NoteLike`, `ApiKeyLike` and `CypressWithRunnableState`.
- A `declare global` block adds all the commands to `Cypress.Chainable`.

## Relationships
- `tests/support/e2e/scenario.ts`: supplies `seedAccount(role)`, whose credentials are spread into every `adminApi` task call.
- `tests/support/e2e/integrator.ts`: supplies `sinkEndpoint(path)`, used to build the webhook subscription URL.
- `tests/support/scenario-description.ts`: supplies the `E2ERole` type.
- `tests/support/stub.ts`: supplies `asStub`, used to reach Cypress's internal `state('runnable')` for the per-test id.
- `tests/support/e2e/e2e.ts`: no import appears in this file, so no interaction is visible here.

## Notes
- Writes go through the Node-side `adminApi` task rather than `cy.request`. The app keeps its access token in a Pinia store, so a browser-side admin call would have to log in again and leave a refresh cookie behind. The sessions and analytics specs would then count or attribute that cookie.
- The `apiUrl` comes from `cy.env(['apiUrl'])`.
- Unique per-test names and ids come from the undocumented `Cypress.state('runnable').id`.
- The types are declared structurally instead of imported from `@api`, because `tsconfig.cypress.json` is a composite project that doesn't claim `contracts/`.
- Specs asserting a *rule* should prefer the `create*` commands. Creating the row exercises the transition, while a pre-made fixture only tests a fixed state.
- `GET /notes` lists only the caller's own rows, so a seeded note can't be looked up and one has to be created.
