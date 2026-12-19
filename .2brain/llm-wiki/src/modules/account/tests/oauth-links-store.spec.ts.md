---
source: src/modules/account/tests/oauth-links-store.spec.ts
generated_at: 2026-12-19T06:14:57.155605+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth-links-store.spec.ts

## Purpose
Unit tests for the account module's connected-providers (OAuth links) store. They cover listing links, unlinking a provider, starting a provider link, and how the store behaves when the signed-in person changes or requests resolve out of order. Only the HTTP transport is mocked, keyed by request URL, following the same pattern as `sessions.spec.ts`.

## Key elements
- `responses`: a per-test map of `"METHOD url"` to a canned response. `beforeEach` resets it with fixtures for `GET /account`, `GET /account/oauth/links`, `DELETE /account/oauth/links/google` and `POST /account/oauth/links/google`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator`. It looks up `responses[key]` and passes it through `parseOrvalFixture`.
- `requests()`: returns the recorded transport calls as ordered `METHOD url` strings.
- `person(id)`: a stubbed `SessionViewer` with the given id.
- `linksOf(provider)`: a parsed `GET /account/oauth/links` answer holding one provider.
- `describe('useAccountOAuthLinksStore')`:
  - `fetchLinks` keeps each provider and its `connectedAt`.
  - `unlinkProvider` sends `DELETE`, keeps the links from the answer, and re-reads `GET /account`. It does not re-read the list.
- `describe('startProviderLink')`:
  - It POSTs to the provider and returns the `authorizeUrl`. The `continue` and `locale` params are sent as `params`.
  - It rejects with "no consent URL" when the server returns no URL.
- `describe('the connected providers of the person who left')`:
  - Links are cleared when the viewer id changes, but kept when the same id is set again with a changed email.
  - When two overlapping `fetchLinks` calls resolve in reverse order, the newer read wins.
  - An unlink answer that arrives after the viewer has changed does not populate the next person's list.

## Relationships
- `src/modules/account/stores/oauth-links.ts`: the module under test. It supplies `useAccountOAuthLinksStore` and `startProviderLink`.
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked, and the tests assert on its calls.
- `tests/support/stub.ts`: `asStub` builds partial `SessionViewer` objects.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` checks fixtures against the schema for the given method and URL.

## Notes
- A fresh Pinia is created and mocks are cleared in each `beforeEach`.
- The viewer changes in the tests go through `useSessionStore().setViewer`, imported from `@/infrastructure/session.ts`.
- Race tests use `Promise.withResolvers` with `mockImplementationOnce` to control the order in which responses land.
- The "no consent URL" test overrides the transport with `mockImplementationOnce(() => Promise.resolve({}))`, which bypasses fixture parsing.
