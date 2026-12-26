---
source: src/modules/account/tests/profile.spec.ts
source_sha256: 47b387b7966c166aba5c61342e3b1a5f22e6b253dbbec6863f7a70838111363d
context_sha256: da716328789f8c04c9fda7d362e6940436e1fe6b597d2c4b28f68ecad66fa3c5
generated_at: 2026-12-24T23:35:52.819728+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile.spec.ts

## Purpose
Unit tests for the account profile store's flows: fetching and updating the profile record, email change, locale preference, the role-view widget, live password change, email verification, and account deletion. Only the HTTP transport is mocked, with answers keyed by request URL. The generated API client, `session.ts`, the observability store and `useStructureRestApi` all run for real.

## Key elements
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a stub. The stub builds a `METHOD /path` key, optionally waits on a `held` promise, then returns `responses[key]`. A `File` answer passes through unchanged. Anything else goes through `parseOrvalFixture`.
- **`responses`**: a per-test map of default answers, rebuilt in `beforeEach`. It covers login, account get/patch/delete/restore, password change, email verification and change, and account export (request, status, file download). A test overrides a single entry to change one answer.
- **`held`**: a per-test map of pending promises. It keeps a request "on the wire" so a test can change who is signed in before the answer lands.
- **`EXPORT`, `USER`, `EXPORT_DOCUMENT`**: fixtures. `EXPORT_DOCUMENT` is built with `contractBody` against `schemas.DownloadAccountExportResponse`.
- **`requestedUrls()`**: lists every URL passed to the transport, in order.
- **`beforeEach`**: sets a fresh Pinia, clears mocks, and resets `held` and `responses`.
- **Test groups visible here**:
  - `fetchProfile`: selects the id that updates address, and publishes the viewer to the session store without a login.
  - Idle clock: `activity` data in the profile answer reaches `useCredentialStore().idle` and the session viewer.
  - `updateProfile`: rejects with `'invalid user'` when no profile is loaded. It sends only user-owned fields (no `role`, no `imageUrl`) via `PATCH /account`.
  - `requestEmailChange`: makes a single `POST /account/email-change` write, then refetches.
  - Locale preference: `locale` is persisted via `PATCH /account`.
  - Account deletion flow: starts at the end of the visible content, where the file is cut off.

## Relationships
- **`src/infrastructure/http/index.ts`**: its `orvalMutator` is the mocked seam. Tests assert on its recorded calls.
- **`src/modules/account/stores/profile.ts`**: the store under test (`useAccountProfileStore`).
- **`src/modules/account/stores/auth.ts`**: `useAccountAuthStore().login` runs for real where a session is needed first, for example the deletion tests and the `updateOwnRole` refetch.
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore().idle` is checked for the idle timeout.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time to wire the modules into core.
- **`tests/support/unit/orval-fixture-schema.ts`**: `parseOrvalFixture`, `contractBody` and `contractRequest` validate fixtures and request bodies against the generated `@api/schemas`.
- **`tests/support/unit/account-view.ts`**: `accountView()` builds the packed-rules `GET /account` fixture.
- Also uses `useSessionStore`, `useAnalyticsConsentStore`, `useObservabilityStore`, `@guebbit/js-toolkit` cookie helpers, and `AccountView` from `@types`.

## Notes
- Fixtures are validated against the generated schemas, so a malformed fixture or request body fails the test instead of passing silently.
- The `updateProfile` test finds the `PATCH` call rather than the last call, because the store refetches with a `GET` after writing.
- It asserts that self-service edits go to `PATCH /account`, never `/users/{id}`. That admin route would return 403 for non-admins.
- It asserts that a caller-supplied `role: 'admin'` never reaches the wire. The store is the only thing enforcing this.
- `updateProfile` rejects with `'invalid user'` instead of throwing, because the caller is a form submit handler.
