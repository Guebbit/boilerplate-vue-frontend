---
source: src/modules/api-keys/tests/store.spec.ts
source_sha256: 153f50a52932e966e0c3e6b82705d4caba4fff302941ff1429c910d2cb4e6310
context_sha256: 1df1772bb897fa6e75c6db51438b540cb28848ed7526296640d5365d6b604828
generated_at: 2026-12-14T10:41:04.638930+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/store.spec.ts

## Purpose
Unit tests for the api-keys Pinia store (`useApiKeysStore`). They mock `orvalMutator` directly and inspect the raw request config the store's actions send. The file covers behavior unique to this store: the one-time plaintext secret returned by minting must not be kept in cached state, and revoking patches the cached row by hand because the revoke response carries no updated record. It follows the same shape as `src/modules/webhooks/tests/store.spec.ts`.

## Key elements
- **`API_KEY`**: fixture for a list-row record (public prefix only, `status: 'active'`, `actions.revoke: true`).
- **`MINTED`**: fixture for a mint response. It has the key's fields plus `secret`, and no `status` or `actions`.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a default implementation. It answers DELETE with no body and any other method (in practice POST/mint) with `MINTED`. Each response is passed through `parseOrvalFixture`.
- **`lastRequest()`**: returns the config from the most recent `orvalMutator` call. It throws if there has been none.
- **`lastBody(schema)`**: runs the last request's `data` through `contractRequest` against a Zod schema.
- **`respondOnceWith(data)`**: makes the next call return `data` verbatim. It is used for mint responses carrying a custom `secret`.
- **`answerWithEmptyPage()`**: answers every request with an empty list page.
- **Test groups**:
  - `mintCredential`:
    - Posts to `/api-keys`, and the body is checked against `schemas.CreateApiKeyBody`.
    - Returns the secret to the caller.
    - Never leaves the secret in `store.apiKeys`, neither in the JSON nor as a property.
    - Still caches the credential without the secret.
  - `revokeCredential`:
    - Sends DELETE `/api-keys/:id`.
    - Patches a seeded cached row with `revokedAt`, `status: 'revoked'` and `actions.revoke: false`.
    - Does not create a record for an id that was never cached.
  - `search`:
    - `watchApiKeysSearch().search()` issues GET `/api-keys` and fills `apiKeysList` and `maxExpiresAt`.
    - A chosen sort is sent as `['-lastUsedAt']`.
    - An unknown sort token (`'price'`) is dropped from the params.

## Relationships
- **`../store` (`src/modules/api-keys/store.ts`)**: the unit under test. The tests use `useApiKeysStore`, `mintCredential`, `revokeCredential`, `addApiKeyRecord`, `watchApiKeysSearch`, `apiKeys`, `apiKeysList` and `maxExpiresAt`, and they set the store's sort filter.
- **`src/infrastructure/http/index.ts`**: the module whose `orvalMutator` export is mocked. The tests assert on the calls the store makes to it.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at module load, before the tests run.
- **`tests/support/unit/orval-fixture-schema.ts`**: provides `parseOrvalFixture` (validates the mocked responses against the contract) and `contractRequest` (validates request bodies).
- **`@api/schemas`**: the generated schemas, imported as `schemas` and used here for `CreateApiKeyBody`.

## Notes
- Each `it` returns its promise chain instead of awaiting it. Vitest fails a test whose returned promise rejects, so the assertions inside `.then` are binding.
- `beforeEach` installs a fresh Pinia and calls `vi.clearAllMocks()`. `clearAllMocks` does not reset implementations. Tests that call `answerWithEmptyPage()` or `mockImplementation` therefore replace the default mock for later tests, and the file relies on each GET/search test installing its own list-shaped mock.
- The default mock is only appropriate for POST (mint, which requires `secret`) and DELETE (revoke). Search tests must install their own mock.
