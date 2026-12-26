---
source: tests/support/e2e/fixtures.ts
source_sha256: d53b7deed1b7170f27010d20af2d43c46869d4224e388d452482a9a2daecf779
context_sha256: b9ad46888c32a6a5b2b5ddc64d90dde4060a94ebcb231261bdc67eacd4a735b5
generated_at: 2026-12-24T23:47:18.035690+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/fixtures.ts

## Purpose
Registers Cypress custom commands that let end-to-end specs get demo data by *property* rather than by hard-coded id or title. Backend ids are deliberately format-free in the shared contract, so specs ask the API who or what fills a role, or create the needed row, instead of naming a record. Creating a row suits specs that assert a rule. Asking the backend suits specs that need a named guarantee.

## Key elements
- `cy.accountInRole(role)` calls `GET /account` as the seeded account for `role`. It yields `{ id, email }` and throws if the response has no body.
- `cy.apiAs(role, method, path, body?)` makes one authenticated API call from Node as the given role. It yields the envelope's `data`, or `null` for a body-less answer.
- `cy.createWebhookSubscription(overrides?)` creates a subscription as admin. Its URL is a per-test-unique path on the seeded sink origin, with `eventTypes: ['user.updated']`.
- `cy.mintApiKey(overrides?)` creates an API key as admin. It uses a unique name, `permissions: ['readAll:Locale']`, and an expiry 30 days ahead. The yielded object includes the secret.
- `cy.createNote(overrides?)` creates a `note` as admin with a title unique to the test.
- `cy.seedNoteTranslations(id, titles)` sends a `PATCH` to `/locales/translations/note/{id}`. It writes one `{ fields: { title }, origin: 'human' }` entry per locale tag.
- Internal `apiAs` and `adminApi` helpers wrap the `adminApi` Cypress task. They read `apiUrl` with `cy.env` and spread in `seedAccount(role)`. `adminApi` fixes the role to `'admin'`.
- Structural types `WebhookSubscriptionLike`, `NoteLike`, `ApiKeyLike` and `CypressWithRunnableState`.
- A `declare global` block adds the commands to `Cypress.Chainable`.

## Relationships
- `tests/support/e2e/scenario.ts`: `seedAccount(role)` supplies the credentials passed to the `adminApi` task.
- `tests/support/e2e/integrator.ts`: `sinkEndpoint(path)` builds the webhook subscription URL.
- `tests/support/scenario-description.ts`: provides the `E2ERole` type.
- `tests/support/stub.ts`: `asStub` casts `Cypress` to `CypressWithRunnableState` to read the current test's id.
- `tests/support/e2e/e2e.ts`: no direct use is visible in this file.

## Notes
- Writes go through the Node-side `adminApi` task rather than `cy.request`. The app keeps its access token in a Pinia store, so a browser-side admin call would have to log in again and leave a refresh cookie behind. The sessions and analytics specs would see that cookie.
- Uniqueness comes from `Cypress.state('runnable').id`, an undocumented internal API. It is reached through `asStub`.
- The `apiAs` command takes `(role, method, path)`, but the internal helper takes `(role, path, method)`.
- The response types are declared structurally, not imported from `@api`, because `tsconfig.cypress.json` is a composite project that does not include `contracts/`.
- `GET /notes` lists only the caller's own rows, so a seeded note cannot be looked up. Specs create one instead.
- `readAll:Locale` must be a real declared tenant key. An invented string, or a rule the minter lacks, gets a 422.
