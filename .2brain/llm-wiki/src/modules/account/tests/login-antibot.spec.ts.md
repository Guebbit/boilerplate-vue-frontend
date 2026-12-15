---
source: src/modules/account/tests/login-antibot.spec.ts
source_sha256: dea36b3ffbd2721e19ea3c74d949f74ec4af0ee9bff06d1981c4d6f5ba345dbc
context_sha256: cf8aa51895e4fda703ee52ad02a5af998ffe036159a3d3145375b63de69d5bf7
generated_at: 2026-12-14T10:22:09.096353+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/login-antibot.spec.ts

## Purpose
Unit test that mounts the real `Login.vue` page and verifies how it handles the human-check (antibot) token. The token is shown only after the backend refuses a login for lacking one, and it is sent only on the retry that follows. The widget itself is stubbed. Its own branching is covered by `src/modules/antibot/tests/human-check.spec.ts`.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire modules into the core before the tests run.
- `vi.mock('vue-router', …)`: stubs `RouterLink`, `useRoute` and `useRouter`.
- `vi.mock('@api', …)`: keeps the original exports but makes `getConfig` reject with `offline`, so the OAuth block (which reads `GET /config` on mount) offers nothing.
- `SOLVED_TOKEN`: the token (`'login-token'`) the stubbed widget emits once solved.
- `refusal()`: builds a 403 problem with code `ANTIBOT_VERIFICATION_FAILED`, via `aProblem`.
- `mountLogin(humanChecks)`: spies on `useAccountAuthStore().login`. The first call rejects with `refusal()` and later calls reject with `Error('stop here')`. It mounts `Login` with the vuetify and i18n plugins and provides the given human checks. It defaults to one solved check, and an empty array simulates a build without `antibot`. It returns `{ login, wrapper }`.
- `submitTwice(wrapper)`: fills the email and password, then submits the form twice. The first submit is refused and the second is the retry.
- `beforeEach`: sets a fresh active Pinia and loads the `en` locale.
- Tests in `describe('Login — the antibot header')`:
  - With a human check contributed, the first `login` call has no 4th argument (`toBeUndefined`). The retry's 4th argument has `headers` containing `'antibot-challenge-token': SOLVED_TOKEN`.
  - With no human check contributed, `login` is still called twice, but the retry's 4th argument is asserted `toBeUndefined`, so no header is sent.

## Relationships
- `src/modules/account/views/Login.vue`: the component under test, mounted in full.
- `src/modules/account/stores/auth.ts`: `useAccountAuthStore().login` is spied on. Its call arguments are asserted, and the 4th argument carries the request options with headers.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/human-check-stub.ts`: provides `provideHumanChecks` (the injection map) and `solvedHumanCheck` (a stub widget that emits a given token).
- `tests/support/unit/fixtures.ts`: provides `aProblem`, used to build the 403 refusal.

## Notes
- The tests use promise chains rather than `async`/`await`.
- The store's `login` is fully mocked, so no network request is made. The assertions check only the arguments the page passes to it.
- The mocked `login` rejects the retry with `Error('stop here')` so the flow ends after the second attempt.
