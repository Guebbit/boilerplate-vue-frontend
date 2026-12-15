---
source: src/modules/webhooks/tests/store.spec.ts
source_sha256: d52d5f4e58105cde1ef838ca5c2333ca6e5fa07280d6221505e5fc05783b24e5
context_sha256: d64c760a9292f8f4151a4ec66642091bfa72cd44482ac18b0320c39b16f3ba7d
generated_at: 2026-12-14T11:22:38.884072+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/store.spec.ts

## Purpose
Unit tests for the webhooks Pinia store (`useWebhooksStore`). They mock `orvalMutator` directly and inspect the raw requests the store's actions send, following the same shape as the users and products store tests. Their distinctive job is checking that the one-time plaintext secrets returned by `createSubscription` and `createSecret` reach the caller but are never left in the store's cached state.

## Key elements
- **`SUBSCRIPTION`**: fixture record the mocked API returns by default.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator`. Every call goes through `parseOrvalFixture`. DELETE calls answer empty (204) and all other calls answer `SUBSCRIPTION`.
- **`lastRequest()`**: the config of the most recent `orvalMutator` call. It throws if there were no calls.
- **`subscriptionReads()`**: counts GETs of `/webhooks/subscriptions/sub1`.
- **`lastBody(schema)`**: validates the last request body against a zod schema using `contractRequest`.
- **`lastParameters()`**: the last request's `params`.
- **`respondWithItems(items)`**: makes the transport return a paginated `{ items, meta }` envelope.
- **`respondOnceWith(data)`**: answers one call with verbatim data. It is used for secret-carrying `secret`/`newSecret` responses, which the plain record fixture schema can't express.
- **`flush()`**: runs `flushPromises()` then `nextTick()`. It is for fire-and-forget fetches such as `watchSubscription`'s backfill.
- **Test groups in `describe('useWebhooksStore')`** (visible portion):
  - `createSubscription` checks the POST to `/webhooks/subscriptions`, the request body, that the secret is returned, that it is not cached, and that the subscription itself is still cached.
  - `createSecret` checks the POST to `.../secrets`, that `newSecret` is returned, that it is not cached, and that concurrent calls from different viewers are not joined.
  - `removeSecret` checks the DELETE on `.../secrets/sec1` and the follow-up GET, since the delete returns no body.
  - `updateSubscription` checks the PATCH body.
  - Further groups (starting with `enableSubscription…`) follow in the file.

## Relationships
- **`../store`** (`src/modules/webhooks/store.ts`): the system under test (`useWebhooksStore`).
- **`src/infrastructure/http/index.ts`**: `orvalMutator` is mocked here and every assertion reads its recorded calls.
- **`tests/support/stub.ts`**: provides `asStub`, which casts partial objects such as `SessionViewer` and the request config.
- **`tests/support/unit/orval-fixture-schema.ts`**: provides `parseOrvalFixture`, which builds mocked responses, and `contractRequest`, which validates request bodies.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at load time to wire modules into the core.

## Notes
- Each `it` returns its promise chain instead of awaiting it. Vitest fails a test whose returned promise rejects, so the assertions inside `.then` still count.
- `beforeEach` sets a fresh Pinia and calls `vi.clearAllMocks()`.
- The concurrent `createSecret` test uses `Promise.withResolvers` to hold user A's request open. It sets different viewers through the session store, then runs B's call and asserts that two POSTs were sent and that each caller got its own secret. After that it resolves A's request and asserts that `writingSubscription` ends `false`.
- In the `removeSecret` test, the DELETE is read as `calls.at(-2)`, because the follow-up GET is the last call.
