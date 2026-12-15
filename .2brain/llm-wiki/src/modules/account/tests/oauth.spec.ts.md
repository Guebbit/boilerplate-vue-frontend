---
source: src/modules/account/tests/oauth.spec.ts
source_sha256: f36810ba8ef6648e590f7f0bc7948a0f241d6cb951b645a2318f58ddc36ae459
context_sha256: 3133f76521bd52693ba1eb305d7eb32b8c4d8c5a816cf625df2c1be3f7efa12d
generated_at: 2026-12-14T10:23:28.211952+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth.spec.ts

## Purpose
Unit tests for the account OAuth provider Pinia store (`useAccountOAuthProvidersStore`) and its two pure helpers, `providerLabel` and `oauthStartUrl`. Only the HTTP transport is mocked, with answers keyed by request URL, the same pattern as `sessions.spec.ts`.

## Key elements
- **`responses`**: a per-test map of `"METHOD url"` to a response. It is reset in `beforeEach` with `GET /config` returning `configAnswer({ oauthProviders: ['google', 'github'] })`.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator`. It looks up `responses` by uppercase method plus URL. An `Error` value rejects. Anything else resolves through `parseOrvalFixture(method, url, response)`.
- **`providerLabel` tests**: `github` becomes `GitHub` (an override). Other names are capitalized (`google` becomes `Google`, `fake` becomes `Fake`).
- **`oauthStartUrl` tests**:
  - The URL is `<baseURL>/account/oauth/<provider>`.
  - It falls back to a same-origin path (`/account/oauth/github`) when the axios instance has no `baseURL`.
  - `continueTo` is added as `?continue=` (URL-encoded) and omitted when undefined.
  - `locale` is added as `?locale=`, placed after `continue` when both are present.
- **Store tests**:
  - `fetchProviders` loads the list and exposes it as `providers`.
  - A second call is a no-op served from cache (`orvalMutator` is called once).
  - A failed request resolves to `[]` and is not cached, so a retry succeeds (`['github']`, two calls in total).

## Relationships
- **`src/modules/account/stores/oauth-providers.ts`**: the module under test. It supplies `useAccountOAuthProvidersStore`, `oauthStartUrl` and `providerLabel`.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time, before the mock and tests.
- **`tests/support/unit/orval-fixture-schema.ts`**: `parseOrvalFixture` turns the mocked responses into the shape the transport would return.
- **`tests/support/unit/config-answer.ts`**: `configAnswer` builds the `GET /config` payload that carries `oauthProviders`.

## Notes
- The test sets the axios instance's `baseURL` to `https://api.example.test` instead of reading `VITE_API_URL`, so runners with no `.env` still pass. `afterEach` restores the original value.
- `resetConfig` is called in `beforeEach`.
- The no-op, caching and failure tests rely on `vi.clearAllMocks()` and a fresh Pinia in `beforeEach` to isolate call counts.
- The store tests return promise chains instead of using `async`/`await`.
