---
source: src/modules/account/tests/auth-signup.spec.ts
source_sha256: a7bf157bd545f5e1d2a3e64f7fdd8501f66d5280d4a19595a0a8943a46dd210a
context_sha256: c2fcc331bfa8494a75d15381d1317ea59140ac24cda05868a015661ac9836fb3
generated_at: 2026-12-14T10:18:03.894920+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-signup.spec.ts

## Purpose
Unit tests for the account auth store's `signup` action and its avatar follow-up (`setAvatarAfterSignup`), pinning the HTTP request each produces. `@api` is deliberately not mocked, because the multipart encoding under test lives in the generated client. Instead the transport (`orvalMutator`) is mocked, so assertions are about the request that actually goes out.

## Key elements
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a function that returns `parseOrvalFixture(method, url, answerOf(config))`.
- **`answerOf(config)`**: builds a contract-shaped response per URL. `/config` returns `configAnswer()`. `/account/refresh` returns a token plus abilities. `GET /account` returns `accountView(record)`. Anything else returns the raw account record.
- **`lastRequest()`**: the axios config from the latest `orvalMutator` call.
- **`lastAccountPatch()`**: the most recent `PATCH /account` call. Needed because the avatar PATCH is followed by refetches.
- **`avatarFormData()`**: the body of that PATCH, asserted to be `FormData`.
- **`IMAGE()`**: creates a fresh `File` on each call.
- **`CREDENTIALS`**: a fully specified signup payload.
- **Test cases** (`describe('useAccountAuthStore.signup')`):
  - Signup posts JSON, not `FormData`, to `POST /account/signup` when no image is attached. The body is validated with `contractRequest(schemas.SignupBody, ...)`.
  - Every scalar field is carried in the JSON body.
  - The username defaults to the email.
  - Caller-supplied headers are kept alongside a generated `Idempotency-Key`, and the result of `signup` is asserted with `toBeUndefined`.
  - `keyedWriteCases(...)` is run against `signup`.
  - A picked avatar is stored as a multipart `PATCH /account` with an `imageUpload` file.
  - The `onUploadProgress` callback is forwarded in the second argument of the avatar request.
  - The store `$id` is `'account-auth'`.

## Relationships
- **`src/modules/account/stores/auth.ts`**: provides `useAccountAuthStore`, the code under test.
- **`src/infrastructure/http/index.ts`**: provides `orvalMutator`, which is mocked and inspected.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at module load.
- **`tests/support/unit/orval-fixture-schema.ts`**: `parseOrvalFixture` validates mocked responses. `contractRequest` validates request bodies against the generated schemas.
- **`tests/support/unit/fixtures-account.ts`**: `anAccount` builds the account record.
- **`tests/support/unit/account-view.ts`**: `accountView` builds the `GET /account` response and its abilities.
- **`tests/support/unit/config-answer.ts`**: `configAnswer` builds the `/config` response.
- **`tests/support/unit/keyed-write-cases.ts`**: `keyedWriteCases` supplies the shared idempotency-key test cases.
- **`@api/schemas`** (not a listed neighbor): provides `SignupBody` for contract checks.

## Notes
- Signup is JSON-only because the API accepts no file from a stranger. A multipart signup would be refused by a route with no multer. An avatar goes through the follow-up `PATCH /account` after a token is minted and the profile loaded.
- `Signup.vue` passes `onUploadProgress` through `orvalMutator`'s second argument to drive the avatar upload progress bar.
- The `$id` test guards against a silent rename, since Pinia, devtools and persistence plugins key on that string.
- `beforeEach` creates a fresh Pinia and calls `vi.clearAllMocks()`.
