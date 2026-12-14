---
source: tests/support/e2e/fixtures.ts
source_sha256: f4c251cabcf1552db2da54fcd348ad028245103e787050caf9cdbb08776ddc1e
context_sha256: ba0bbee090c5af09415e94c9cb351b97e7e11fbb5146a120445a7a5a89edf9a9
generated_at: 2026-12-14T08:47:38.766697+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/fixtures.ts

## Purpose
Registers Cypress custom commands that let end-to-end specs reach demo data by property rather than by a specific record id or title. Ids are deliberately format-free in the shared contract, so specs shouldn't hard-code a backend's private choices. This file covers the "make one" route: arrange state through the API before the page opens. The "ask the backend" route is a separate lookup command, described in the file's header comment.

## Key elements
- `cy.apiAs(role, method, path, body?)`: makes one authenticated API call with the admin key from Node. It yields the envelope's `data`, or `null` for a body-less answer. Use it to set up state without touching the browser's session.
- `cy.createNote(overrides?)`: POSTs to `/notes` as admin and yields the created note as the API serialised it. The default title is `e2e <runnable id>`, which is unique per test, and the default body is a fixed string. `overrides` are spread over the defaults.
- Internal `apiAs` helper: reads `apiUrl` through `cy.env`, then runs the `adminApi` Cypress task with `{ apiUrl, path, method, body, adminKey }`. The key comes from `adminKeyFor(role)`.
- `declare global` augmentation: adds `apiAs` and `createNote` to `Cypress.Chainable`.
- `CypressWithRunnableState`: a minimal type for Cypress' undocumented `state('runnable')`, used to get the current Mocha test id.
- `NoteLike`: a structural `{ id: string }` type for the created note.

## Relationships
- `tests/support/scenario-description.ts`: supplies the `E2ERole` type used in the `apiAs` signature.
- `tests/support/stub.ts`: supplies `asStub`, used to cast `Cypress` to `CypressWithRunnableState`.
- `tests/support/e2e/scenario.ts`: supplies `adminKeyFor`, which resolves the credentials for a role. The header comment also points to it for the lookup-based alternative to these commands.
- `tests/support/e2e/e2e.ts`: a graph neighbour, but this file shows no direct interaction with it.

## Notes
- Calls run through the Node-side `adminApi` task rather than `cy.request`, because the app keeps its key in the tab's `sessionStorage` and a browser-side call would have to read it back out of the page. The task itself is defined elsewhere, outside this file.
- The public `apiAs` command takes `(role, method, path, body)`, but the internal helper takes `(role, path, method, body)`. The wrapper swaps the order.
- `admin` is the only role this tier has.
- `NoteLike` is declared locally instead of imported from `@api`, because `tsconfig.cypress.json` is a composite project that doesn't claim `contracts/`.
- `createNote` uses the `note` module because every tier ships it.
- Prefer `createNote` for specs asserting a rule (it exercises the transition) and the lookup-based command for specs that need a pre-existing guaranteed row.
