---
source: src/modules/account/tests/signup-antibot.spec.ts
source_sha256: d1b7ad7b4d205f600ff2b7488a246e9241e08a560a578da41f68fcacfe8c9d6e
context_sha256: f6d35a827ddcf945e14d30b81159cff69ae3431f95a45386d6555fa22b127f8a
generated_at: 2026-12-14T10:29:54.176643+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/signup-antibot.spec.ts

## Purpose
A Vitest spec that mounts the real `Signup.vue` page and checks that the token emitted as `solved` by a `human-check` slot contribution is sent as the `antibot-challenge-token` header on `POST /account/signup`. It tests only the view wiring. The widget's own branching (`none`/`altcha`/`turnstile`) is covered in `src/modules/antibot/tests/human-check.spec.ts`. That the store forwards `options` unchanged is covered in `auth-signup.spec.ts`.

## Key elements
- `SOLVED_TOKEN` / `HumanCheckStub`: a fixed token (`'solved-token-xyz'`) and a stub widget, built with `solvedHumanCheck`, that emits it as already solved.
- `responses`: a per-test map of canned responses keyed `${METHOD} ${url}`. It is reset in `beforeEach` with `GET /config` (from `configAnswer()`) and `POST /account/signup` (a minimal user object).
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a mock that returns `parseOrvalFixture(method, url, responses[...])`.
- `vi.mock('vue-router')`: stubs `RouterLink`, `useRoute` and `useRouter`.
- `calls()`: reads `orvalMutator` mock calls and merges `options.headers` with `config.headers` the way the real mutator does, so headers attached via `options` are visible.
- `signupRequest()`: the last recorded call to `/account/signup`, or `undefined`.
- `mountSignup(humanChecks)`: mounts `Signup` with Vuetify, i18n and `provideHumanChecks(humanChecks)`. It defaults to `[HumanCheckStub]`.
- `fillAndSubmit(wrapper)`: fills the email, both password fields and the terms checkbox, submits the form, and awaits `flushPromises`.
- Tests:
  - The solved token appears as the `antibot-challenge-token` header.
  - No header is sent when no human-check is contributed (the signup request is still made).

## Relationships
- `src/modules/account/views/Signup.vue`: the component under test.
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked, and the mock's calls are inspected to see what was sent.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to wire modules into the core.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates the canned responses.
- `tests/support/unit/config-answer.ts`: `configAnswer()` supplies the `GET /config` response.
- `tests/support/unit/human-check-stub.ts`: `provideHumanChecks` and `solvedHumanCheck` supply the `human-check` slot and stub widget.

## Notes
- The `orvalMutator` mock only reads `config` to choose a response. The header assertions rely on `calls()` merging `options.headers`, because `withAntibotToken` attaches the token through `options`.
- `beforeEach` sets a fresh Pinia, calls `resetConfig()`, clears mocks and loads the `en` locale.
- The `POST /account/signup` fixture must be a real object, not the bodyless `undefined` a 204 resolves to, because `SignupResponse` needs one.
