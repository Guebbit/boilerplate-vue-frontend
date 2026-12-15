---
source: src/modules/account/tests/oauth-continue.spec.ts
source_sha256: 8f09da83b10f6d74d147b602e1691c2e64265fee61444ef787bd57c9ebe37869
context_sha256: 5983de0a0ea1ab194ca20654fadee3a232e80adb576e52bdb280f984f983508f
generated_at: 2026-12-14T10:23:00.146809+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/oauth-continue.spec.ts

## Purpose
Vitest suite checking that `Login.vue` and `Signup.vue` forward the page's `?continue=` query onto each OAuth button's `href`, via the real `oauthStartUrl`. The provider list is also real, fed by a mocked `GET /config`, so the `google` button actually renders. The suite does not re-test `oauthStartUrl`'s own encoding, which `oauth.spec.ts` covers.

## Key elements
- `RESPONSES`: canned `METHOD /url` → body map. Its only entry is `GET /config`, built with `configAnswer({ oauthProviders: ['google'] })`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator` with a function that looks up `RESPONSES` by `METHOD url` and returns the result through `parseOrvalFixture`.
- `vi.mock('vue-router')`: stubs `RouterLink`, `useRoute` and `useRouter`. `useRoute().query` returns the mutable `currentQuery`, which each test sets.
- `mountView(View)`: mounts the view with `createPinia()`, `vuetify` and `i18n`, then awaits `flushPromises()` so the on-mount provider fetch finishes.
- `beforeEach`: calls `resetConfig()`, clears `currentQuery`, clears the `orvalMutator` mock, sets `instance.defaults.baseURL = ''`, and loads and sets the `en` locale.
- `describe.each` over `Login` and `Signup`, reading `[data-test=oauth-google]`'s `href`. The cases are:
  - `?continue=/cart` becomes `/account/oauth/google?continue=%2Fcart&locale=en`.
  - Locale `it` gives `?locale=it` with no continue target.
  - No `continue` gives `?locale=en` only.
  - A protocol-relative `//evil.example` is dropped (open-redirect guard).
  - An array `continue` (repeated param) is dropped.

## Relationships
- `src/modules/account/views/Login.vue` and `src/modules/account/views/Signup.vue`: the components under test, both run through the same shared cases.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module top level, before the mocks and tests.
- `tests/support/unit/config-answer.ts`: `configAnswer` builds the mocked `/config` payload with the OAuth providers.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` is applied to each mocked response.

## Notes
- The `orvalMutator` mock only answers `GET /config`. Any other request key gets `undefined` as its fixture.
- The `href` always includes `locale=<active language>`. `continue` is added only when the query value is a same-origin string.
