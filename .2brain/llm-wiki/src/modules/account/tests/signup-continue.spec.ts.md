---
source: src/modules/account/tests/signup-continue.spec.ts
source_sha256: 35ffdb941eabf1b50340b7002c8a2f22d4ee7ba51eb019e2e02783d0e6c535b8
context_sha256: 2751e197b302c2d199edc7f9465a40e7530a0d85ad80e4d8a83ab8c6408f7193
generated_at: 2026-12-14T10:30:07.515040+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/signup-continue.spec.ts

## Purpose
A Vitest spec that mounts the real `Signup` page and verifies where a newly created account is sent after signup. It follows a `?continue=` query only when it is a single same-origin relative path. Otherwise, including when it is absent, it goes to the `Home` route. The aim is to ensure signup never redirects off-site.

## Key elements
- `currentQuery`: mutable query object returned by the mocked `useRoute()`. Each case sets it before mounting.
- `pushSpy`: shared `vi.fn()` recording every `router.push` call. The mocked `useRouter()` also exposes `hasRoute: () => true`.
- `vi.mock('vue-router', ...)`: replaces `RouterLink`, `useRoute` and `useRouter` with stubs.
- `responses`: canned replies keyed `${METHOD} ${url}`. The default is `GET /config` and `POST /account/signup` (returning `u1` / `ada` / `ada@example.com`).
- `vi.mock('@/infrastructure/http', ...)`: mocks `orvalMutator`, returning `responses[...]` run through `parseOrvalFixture`.
- `VALID_PASSWORD`: a password that satisfies the shared composition rule.
- `signUp()`: mounts `Signup` with the `vuetify` and `i18n` plugins. It fills the email, both password fields and the terms checkbox (`[data-test=signup-terms-accepted]`), submits the form, then calls `flushPromises`.
- `beforeEach`: sets a fresh Pinia, calls `resetConfig()`, clears mocks, empties the query, resets `responses`, and loads the `en` locale.
- Test cases:
  - A same-origin `?continue=/en/products/p1` pushes that path.
  - No `?continue=` pushes `{ name: 'Home' }` exactly once.
  - A protocol-relative URL (`//evil.example`), an absolute URL (`https://evil.example`) or a repeated param (an array) each push `Home` exactly once.

## Relationships
- `src/modules/account/views/Signup.vue`: the component under test, mounted in full.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to wire the modules into core.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates each canned response inside the mocked `orvalMutator`.
- `tests/support/unit/config-answer.ts`: `configAnswer()` supplies the `GET /config` response.

## Notes
- The transport is mocked at `orvalMutator` rather than at the HTTP level.
- The breach check queued by the password field is canceled by unmounting. The module doc points to `signup-antibot.spec.ts` for the explanation. This spec never explicitly unmounts the wrapper.
- The module doc says "Sign up" in the app bar carries the same `continue` value as "Log in". That behavior is not exercised in this file.
