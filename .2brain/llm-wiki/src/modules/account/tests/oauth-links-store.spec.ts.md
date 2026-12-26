---
source: src/modules/account/tests/oauth-links-store.spec.ts
source_sha256: fb23918ae46a79becde4a5a4c3c90e02a758f9333ce33c66b6a627d35f2ff4d7
context_sha256: bc9abf4143167def0b9a75f6472458df83e5dedbcac083e9fc8435f1d570db28
generated_at: 2026-12-24T23:34:22.878424+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth-links-store.spec.ts

## Purpose
Unit tests for the connected-providers (OAuth links) store in the account module. They cover listing links, unlinking one, starting a provider link, and how the store behaves when the signed-in person changes. Only the HTTP transport is mocked, with responses keyed by request URL, the same pattern as `sessions.spec.ts`.

## Key elements
- `responses`: a per-test map of `"METHOD url"` to fixture payloads. `beforeEach` resets it with defaults for `GET /account`, `GET /account/oauth/links`, `DELETE /account/oauth/links/google` and `POST /account/oauth/links/google`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a function that looks up `responses[key]` and passes it through `parseOrvalFixture`.
- `requests()`: returns the requests the transport saw, in order, as `METHOD url` strings.
- `person(id)` and `linksOf(provider)`: helpers. `person` builds a stub `SessionViewer`. `linksOf` builds a parsed links answer with one provider.
- `describe('useAccountOAuthLinksStore')`:
  - `fetchLinks` keeps each provider and its `connectedAt`.
  - `unlinkProvider` sends a DELETE, keeps the links the answer carries, and re-reads `/account`. It does not re-read the links list.
- `describe('startProviderLink')`:
  - It POSTs to `/account/oauth/links/google` with params `{ continue, locale }` and returns the `authorizeUrl`.
  - It rejects with "no consent URL" when the server returns no URL.
- `describe('the connected providers of the person who left')`:
  - Links are cleared when the viewer's id changes. They are kept when the same id is set again with a changed email.
  - When two reads overlap, the newer one wins even if the older one resolves last.
  - An unlink answer that arrives after the viewer has changed does not populate the next person's list.

## Relationships
- `src/modules/account/stores/oauth-links.ts`: the unit under test (`useAccountOAuthLinksStore`, `startProviderLink`).
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked and its recorded calls are inspected.
- `tests/support/stub.ts`: `asStub` creates partial `SessionViewer` objects.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` checks fixtures against the endpoint's schema.

## Notes
- The tests use `.then` chains with `nextTick()` and `flushPromises()` to let the store's reactive session watcher run before asserting.
- Race tests control timing with `Promise.withResolvers` and `mockImplementationOnce`.
- The "no consent URL" test overrides the transport once with `{}`, which bypasses fixture parsing.
- `useSessionStore().setViewer` (from `@/infrastructure/session.ts`) is used to simulate sign-in and sign-out.
