---
source: tests/unit/infrastructure/locale-overrides.spec.ts
source_sha256: 03d6c81235f73745cdf0f2bfa06fcbb8907551ca5a243f0e5c1fc25d26b20abb
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-24T23:55:20.519648+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/locale-overrides.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/locale-overrides.ts`, which handles runtime locale discovery and an override tier on top of the bundled `src/locales/*.json`. The tests defend one property: none of this may be load-bearing. Every function must resolve and never reject, and the app must work when they all return nothing. The file also defends the merge rule that overrides win per key and the merge is deep. A shallow merge would let one edited string delete its siblings.

## Key elements
- **`getLocalesMock` / `getLocaleMessagesMock`**: untyped `vi.fn()` stubs for the `GET /locales` and locale-messages API calls. The looseness is deliberate, because they return partial fixtures.
- **Dynamic imports** (after the mocks are set up) of `fetchRemoteLocales`, `fetchLocaleOverrides`, `mergeRemoteLocales`, `isDraftLanguage`, `withLocaleOverrides`, `refreshRunningLocale` and `registerLocaleOverrides` from `src/infrastructure/locale-overrides.ts`. Also imports `i18n` and `supportedLanguages` from `@/i18n`, and `logger` from `src/infrastructure/utils/logger.ts`.
- **`capability(tag, apps, {active, source})`**: builds a capability row as `GET /locales` publishes it. It defaults to apps `demo-be` and `demo-fe`, `active: true` and `source: 'both'`.
- **`manifest(withDraft)`**: builds a list-locales response with `en`, plus the draft language `es` if `withDraft` is true.
- **`registerFakeSource()`**: calls `registerLocaleOverrides` with a fake source that answers from the mocks. `listLocales` passes `{ timeout }`, and `getLocaleMessages` passes `{ app }` and unwraps `.messages`.
- **`answeredWith(status)`**: builds a rejection shaped `{ status, errors: [] }`.
- **`warned`**: a spy on `logger.warn`, used to tell quiet outcomes from reported ones.
- **`beforeEach` / `afterEach`**: reset the mocks, register the fake source, snapshot `supportedLanguages` and restore it afterwards. The default mocks serve `en` and `it`, and the messages `{ greeting: 'Ciao' }`.
- **`describe('fetchRemoteLocales')`**, covering:
  - It returns tags from the API.
  - It keeps languages that are downloadable only, answerable only, or both.
  - It drops a deployed language the deployment switched off (`static`, inactive).
  - It keeps a switched-off language when the row is `both`, which is the staff draft preview.
  - It drops a language with empty `apps`.
  - It returns `[]` and warns once when the API is unreachable.
  - It warns on every call during a persistent outage (503).
  - It stays quiet on 404.
  - It asks with a short timeout, at most 2000 ms.
  - It returns `[]` when the endpoint is not implemented (the mock resolves `undefined`).
- **`describe('with no registered source')`**: with `registerLocaleOverrides(undefined)`, `fetchRemoteLocales` returns `[]` and `fetchLocaleOverrides` returns `{}`. Neither calls the API.
- **`describe('fetchLocaleOverrides')`**: returns edited messages, requesting the `demo-fe` app. It returns `{}` and warns when the fetch fails. It stays quiet on 404. Further cases fall beyond the visible portion.

## Relationships
- Imports `contractResponse` from `tests/support/unit/orval-fixture-schema.ts`. Mock responses for the list-locales and locale-messages calls are built through it, using generated schemas imported from `@api/schemas`. This keeps mock responses consistent with the API contract.
- Tests the `locales` module's registration hook (`registerLocaleOverrides`) with a fake source. The file is marked `// requires-module: locales`.

## Notes
- The off-contract case (`apps: []`) deliberately bypasses the schema fixture helper to test defence against a misbehaving counterpart.
- `fetchRemoteLocales` is a boot-blocking read: `main.ts` awaits `mergeRemoteLocales`, which runs the same read. That is why it uses a short timeout.
- The 404 case is treated as a supported configuration, not a fault. The API may be older or a different one, since the boilerplates are meant to be recombined.
- The tests do not reconcile the frontend (`app`) and API (`api`) sides of a language. A language offered on only one side is kept.
- `supportedLanguages` is shared module state, so tests snapshot and restore it.
