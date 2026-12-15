---
source: src/modules/account/tests/profile-avatar.spec.ts
source_sha256: da1de7c274eae20211d47891769accbfaa9cf865e5d92f17beb22c014dbba3b7
context_sha256: 07e4b1d70726685874f840025be0aed89d1abed8ada99321aaaaf32e016ac9b3
generated_at: 2026-12-14T10:25:49.363872+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-avatar.spec.ts

## Purpose
Unit tests for the avatar branches of `updateProfile` in `src/modules/account/stores/profile.ts`. They cover the multipart upload used when `imageUpload` is passed, forwarding of upload progress to the transport, the plain-JSON `imageUrl: null` removal path, and the separate loading flags each avatar button uses. `profile.spec.ts` covers all other fields of `updateProfile`, so this file is split out to deal only with the picture.

## Key elements
- **`USER`**: the signed-in user fixture the store starts from.
- **`responses`**: canned responses keyed by `METHOD /url`. `beforeEach` resets it with `GET /account` (built by `accountView(USER)`) and `PATCH /account`.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator`. It looks up the canned response and passes it through `parseOrvalFixture`.
- **`calls()`**: returns the config of every `orvalMutator` call (url, method, headers, data).
- **`gateNextCall()`**: holds the next transport call open and returns a `release` function. This lets tests read loading flags while a request is in flight.
- **`describe('an imageUpload switches the call to multipart')`**:
  - The PATCH uses `Content-Type: multipart/form-data` and a `FormData` body. The body holds `imageUpload` (the file) and has no `imageUrl`.
  - `imageUpload` together with `phone: null` sends two PATCHes. The multipart one has no `phone`, and the second is JSON that must validate against `schemas.UpdateAccountBody` as `{ phone: null }`.
  - `onUploadProgress` reaches `orvalMutator` in the per-call options (its second argument).
  - A `GET /account` happens after the last PATCH.
- **`describe('removing the picture')`**: `updateProfile({ imageUrl: null })` sends a non-multipart PATCH whose body, checked against `UpdateAccountBody`, contains `imageUrl: null`.
- **`describe('each avatar path owns its loading key')`**:
  - An upload sets `uploadingAvatar` only.
  - A removal sets `removingAvatar` only.
  - An ordinary save (`username`) sets only `loading`.
  - Each flag is read mid-flight and then checked again after release.

## Relationships
- **`src/modules/account/stores/profile.ts`**: the subject under test. The file uses `useAccountProfileStore`, `fetchProfile`, `updateProfile`, `uploadingAvatar`, `removingAvatar` and `loading`.
- **`src/infrastructure/http/index.ts`**: `orvalMutator` is mocked here. Its calls and options are inspected.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time, before the mock and tests.
- **`tests/support/unit/orval-fixture-schema.ts`**: `parseOrvalFixture` validates the canned responses. `contractRequest` checks request bodies against the generated `@api/schemas`.
- **`tests/support/unit/account-view.ts`**: `accountView(USER)` builds the `GET /account` fixture.

## Notes
- The tests use promise chains and return the promise rather than using `async`/`await`.
- The removal test comments that the contract's `minLength: 1` rejects `''` with a 422, so `null` is the only value that means "remove".
- The in-flight flag tests use `vi.waitFor`. The comments say the composable cancels in-flight queries before raising the flag, so the flag is not set synchronously with the call.
- The refetch test only asserts that a `GET /account` follows the last PATCH. Its comment says an idle-clock read may land after the re-read. The comment also says "GET, PUT, GET", although the requests are PATCHes.
- Because the `PATCH /account` fixture is `{ ...USER, imageUrl: undefined }`, it passes the orval fixture schema check on the mocked response.
