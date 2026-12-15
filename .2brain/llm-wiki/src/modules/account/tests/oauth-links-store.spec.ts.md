---
source: src/modules/account/tests/oauth-links-store.spec.ts
generated_at: 2026-12-14T10:23:14.923410+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth-links-store.spec.ts

## Purpose
Unit tests for the account module's connected-providers (OAuth links) store. They cover listing links, unlinking a provider, starting a provider link, and how the store behaves when the signed-in person changes or when responses arrive out of order. Only the HTTP transport is mocked, keyed by request URL, following the same pattern as `sessions.spec.ts`.

## Key elements
- `responses`: a per-test map of `"METHOD url"` to canned payloads. It is reset in `beforeEach` with fixtures for `GET /account`, `GET /account/oauth/links`, `DELETE /account/oauth/links/google` and `POST /account/oauth/links/google`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a mock that looks up `responses` and passes the payload through `parseOrvalFixture`.
- `requests()`: returns the `METHOD url` strings the transport has seen, in order.
- `person(id)`: builds a stub `SessionViewer`.
- `linksOf(provider)`: builds a parsed links response containing one provider.
- `describe('useAccountOAuthLinksStore')`:
  - `fetchLinks` keeps each provider and its `connectedAt`.
  - `unlinkProvider` issues `GET links`, then `DELETE`, then `GET /account`. The list is not re-read; the store uses the links in the DELETE answer, and the profile is re-read.
- `describe('startProviderLink')`:
  - It POSTs to `/account/oauth/links/google` with `params` `{ continue, locale }` and returns the `authorizeUrl`.
  - It rejects with `'no consent URL'` when the server answers without a URL.
- `describe('the connected providers of the person who left')`:
  - Links are cleared when the viewer id changes, but kept when the same id is set again (a refresh).
  - When two `fetchLinks` calls overlap, the newer read wins even if the older one lands last.
  - An unlink answer that is still in flight for the previous person is not applied to the next person's list.

## Relationships
- `src/modules/account/stores/oauth-links.ts`: the subject under test. It supplies `useAccountOAuthLinksStore` and `startProviderLink`.
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked here and inspected for call config (`method`, `url`, `params`).
- `tests/support/stub.ts`: `asStub` builds partial `SessionViewer` objects.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates fixtures against the endpoint schema.

## Notes
- The file also imports `useSessionStore` from `@/infrastructure/session.ts`; `setViewer` drives the viewer-change scenarios.
- The `vi.mock` factory reads `responses` lazily, so it can be reassigned in `beforeEach`.
- Race tests use `Promise.withResolvers` with `mockImplementationOnce` to control the order in which responses settle.
- The "no consent URL" test sets `responses` and also overrides the mock once with `{}`. The override bypasses fixture parsing.
