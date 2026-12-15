---
source: src/modules/users/tests/store.spec.ts
source_sha256: 65aab68e8efc8c639b82db3f80b2d37747f6cc6cc8e9968f1d3706cf1fa36f69
context_sha256: e405a5746abe93536d8d9fdacf79870a7c0670a0fa9001a768f54b028b1d038a
generated_at: 2026-12-14T11:15:28.646997+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/store.spec.ts

## Purpose
Unit tests for the users Pinia store (`useUsersStore`). They mock the HTTP transport (`orvalMutator`) rather than `@api`, because the multipart encoding lives in the generated client. The tests inspect the raw requests the store's actions send. The file follows the same shape as the products store spec. It adds one assertion with no products equivalent: a password passed to `updateUser` must not end up in client-side store state.

## Key elements
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a `vi.fn`. By default it resolves a fixture envelope built by `parseOrvalFixture`. The envelope holds `aUser({ id: 'u1' })`, or `undefined` data for `DELETE`.
- **`lastRequest()`**: returns the axios config of the most recent `orvalMutator` call. It throws if there was no call.
- **`lastFormData()`**: returns `lastRequest().data` and asserts it is `FormData`.
- **`respondWithItems(items)`**: makes the transport return a paginated envelope with a realistic `PaginationMeta` (`page`, `pageSize`, `totalItems`, `totalPages`). The store's `search` reads `meta.totalPages` for `pageTotal`.
- **`lastBody()`**: returns the JSON body of the latest request, which is what `POST /users/search` reads.
- **`describe('createUser')`**: covers these cases:
  - JSON `POST /users` when there is no avatar.
  - Multipart when `imageUpload` is attached.
  - A plain `Blob` avatar is sent, not only a `File`.
  - Unset optional fields are omitted, not sent as the string `"undefined"`.
- **`describe('applyAccessChange')`**: covers these cases:
  - A role posts to `/users/:id/assign-role`.
  - `role: null` posts to `/revoke-role`.
  - A status-only change calls `/deactivate` and no role endpoint.
- **`describe('updateUser')`**: covers these cases:
  - It uses `PATCH`, not `PUT`.
  - It sends JSON without an avatar and multipart with one.
  - A `null` clear that shares a save with an avatar goes as a second JSON `PATCH` after the upload.
  - Only one call is made when nothing is being cleared.
  - The uploaded Blob is never stored on `store.users`.
  - A cached `imageUrl` is left alone while a clearing update is in flight. This test uses `mockImplementationOnce` with a manually released promise.
- The file continues past what is shown here, so later tests, including the password assertion, are not documented on this page.

## Relationships
- `src/modules/users/store.ts`: the system under test, `useUsersStore`.
- `src/infrastructure/http/index.ts`: the source of `orvalMutator`, mocked in this file.
- `tests/support/unit/fixtures-users.ts`: provides `aUser` for building user records.
- `tests/support/unit/orval-fixture-schema.ts`: provides `parseOrvalFixture`, which builds response envelopes. It also provides `contractRequest`, which validates request bodies against the generated `@api/schemas` (`CreateUserBody`, `AssignUserRoleBody`, `UpdateUserByIdBody`).
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time before the mocks are set up.
- `tests/support/stub.ts`: `asStub` is used to cast the request in `lastBody`.

## Notes
- Each `it` returns its promise chain instead of awaiting it. Vitest fails a test whose returned promise rejects, so the assertions inside `.then` are binding.
- `beforeEach` installs a fresh Pinia and calls `vi.clearAllMocks()`. That clears recorded calls but not implementations set with `mockReturnValue`. Per-test overrides therefore use `mockImplementationOnce`, so they don't leak into later tests.
- `lastBody` has a duplicated, orphaned doc comment above it ("The query parameters of the most recent request").
