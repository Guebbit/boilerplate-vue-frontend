---
source: src/modules/account/tests/oauth-buttons.spec.ts
source_sha256: df5e75d65c9a6bd5e00afbca6bf8b7d9c83a709eaddf8c6a2d1ec6e80e40d822
context_sha256: 29ca290eed2344e3eb447962b215049defd10365bbd9559333b3f7e3b0be3b30
generated_at: 2026-12-14T10:22:32.174666+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth-buttons.spec.ts

## Purpose
Vitest unit spec for the `OAuthButtons` component's sign-in-wrap notice. A first sign-in with a provider creates the account, so the terms and privacy notice must be shown beside the provider buttons. The spec checks that the notice and both links render when providers are enabled, and that nothing renders when none are.

## Key elements
- `providers`: module-level `string[]` that each test sets to control which providers the mocked `GET /config` returns.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a mock that resolves `parseOrvalFixture(method, url, configAnswer({ oauthProviders: providers }))`.
- `vi.mock('vue-router')`: stubs `RouterLink` (renders a plain `<a>` with its slot), `useRoute` and `useRouter`.
- `mountBlock()`: mounts `OAuthButtons` with Pinia, Vuetify and i18n, then awaits `flushPromises()` so the provider fetch settles.
- `beforeEach`: calls `resetConfig()`, loads the `en` locale and sets it as the active locale.
- Tests:
  - With `['google']`: `[data-test=oauth-terms-notice]` exists, its text contains "agree to the" and "have read the", and it holds exactly two `<a>` elements.
  - With `[]`: neither `[data-test=oauth-terms-notice]` nor `[data-test=oauth-google]` exists.

## Relationships
- `src/modules/account/components/OAuthButtons.vue`: the component under test.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to set up module wiring.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` builds the mocked HTTP response for the given method and URL.
- `tests/support/unit/config-answer.ts`: `configAnswer` produces the config payload, including `oauthProviders`.

## Notes
- Assertions on notice text depend on the English locale being loaded, which is why `beforeEach` loads `en`.
- `providers` is mutable shared state read lazily by the mock. Each test must set it before calling `mountBlock()`.
- Tests return promises instead of using `async`/`await`.
