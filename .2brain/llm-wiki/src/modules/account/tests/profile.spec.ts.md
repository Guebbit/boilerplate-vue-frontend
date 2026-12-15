---
source: src/modules/account/tests/profile.spec.ts
source_sha256: dad4ea1fe5b1be840044665b7f441389cf0edf7edb0ce01976f2a2f30256e60a
context_sha256: da716328789f8c04c9fda7d362e6940436e1fe6b597d2c4b28f68ecad66fa3c5
generated_at: 2026-12-14T10:27:41.813820+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile.spec.ts

## Purpose
Vitest unit tests for the account profile store (`useAccountProfileStore`). They cover fetching and updating the profile record, the role-view widget, live password change, email verification, and account deletion. Only the HTTP transport (`orvalMutator`) is mocked, and answers are keyed by request URL. The generated client, `session.ts`, the observability store and `useStructureRestApi` all run for real.

## Key elements
- `EXPORT`, `USER`, `EXPORT_DOCUMENT` — shared fixtures: an account export record, a representative user, and the export file's document. `EXPORT_DOCUMENT` is built with `contractBody(schemas.DownloadAccountExportResponse, …)`.
- `responses` — per-test map keyed by `METHOD /path`. It is rebuilt in `beforeEach` with defaults for login, `GET/PATCH/DELETE /account`, restore, password, email-verification, email-change (request, confirm, undo) and export endpoints. A test overrides one entry instead of re-mocking.
- `held` — per-test map of pending promises by `METHOD /path`. It keeps a request "on the wire" so a case can change who is signed in before the answer lands.
- `vi.mock('@/infrastructure/http', …)` — replaces `orvalMutator`. It looks up `responses[key]`, returns `File` answers as-is, and passes everything else through `parseOrvalFixture`.
- `requestedUrls()` — helper returning every URL passed to the transport, in order.
- `beforeEach` — sets a fresh Pinia, clears mocks, and resets `held` and `responses`.
- `describe` blocks:
  - `fetchProfile` — selects the profile `id`, and publishes the viewer to the session store without a login.
  - Idle clock — the `activity` block from `GET /account` reaches `useCredentialStore().idle` (1800 s becomes 1,800,000 ms) and the session viewer.
  - `updateProfile` — rejects with `'invalid user'` when no profile is loaded. It sends only user-owned fields via `PATCH /account`, and a passed `role` is dropped.
  - `requestEmailChange` — issues a single `POST /account/email-change` write, then refetches.
  - Locale preference — `updateProfile({ locale })` persists through `PATCH /account`.
  - Account deletion flow — starts with a real `useAccountAuthStore().login`. The file's visible content ends partway through this block.

## Relationships
- `src/infrastructure/http/index.ts` — its `orvalMutator` is mocked, and the tests assert on its calls.
- `src/modules/account/stores/profile.ts` — the store under test.
- `src/modules/account/stores/auth.ts` — `useAccountAuthStore().login` is used to establish a real session before the deletion and role cases.
- `src/modules/account/stores/credential.ts` — `useCredentialStore().idle` is asserted for the idle-clock case.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called once at module load.
- `tests/support/unit/orval-fixture-schema.ts` — provides `contractBody`, `contractRequest` and `parseOrvalFixture`, which check fixtures and request bodies against the generated `@api/schemas`.
- `tests/support/unit/account-view.ts` — `accountView()` builds the `GET /account` response.

## Notes
- Because only the transport is mocked, fixtures must satisfy the generated Orval schemas. A fixture that does not parse fails.
- `updateProfile` refetches after the write, so tests find the `PATCH` call by method rather than taking the last call.
- The `updateProfile` test asserts the exact set of PATCH body keys (`username`, `locale`, `phone`, `website`, `analyticsConsent`). A self-service edit must not send `role`, and `imageUrl` is only sent by the avatar component.
- `PATCH /account` is used for self-service edits. The admin `/users/{id}` route would answer 403 for non-admins.
