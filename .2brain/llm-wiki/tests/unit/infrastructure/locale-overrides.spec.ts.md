---
source: tests/unit/infrastructure/locale-overrides.spec.ts
source_sha256: 5d9630555f9424dd55e50ffc31f34b3793f56cab23c3d3b148885990f93507b4
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-19T06:39:20.865958+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/locale-overrides.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/locale-overrides.ts`, the runtime locale discovery and override tier. The tests defend two properties. First, none of this may be load-bearing: the bundled `src/locales/*.json` is the floor, so every function must resolve (never reject) and the app must work when all of them return nothing. Second, overrides win per key and the merge is deep, so one edited string can't wipe its siblings. The file is tagged `// requires-module: locales`.

## Key elements
- **`getLocalesMock` / `getLocaleMessagesMock`**: untyped `vi.fn()` stubs for the network boundary: the locale list call and the per-locale messages call.
- **Dynamic imports** (after the mocks are set up): `fetchRemoteLocales`, `fetchLocaleOverrides`, `mergeRemoteLocales`, `isDraftLanguage`, `withLocaleOverrides`, `refreshRunningLocale` and `registerLocaleOverrides` from `src/infrastructure/locale-overrides.ts` (imported via the `@/` alias). It also imports `i18n` and `supportedLanguages` from `@/i18n`, and `logger` from `src/infrastructure/utils/logger.ts` (also via the alias).
- **`capability(tag, apps, {active, source})`**: builds a `GET /locales` capability row. The default `apps` is `['demo-be', 'demo-fe']`, and the default state is `active: true, source: 'both'`.
- **`manifest(withDraft)`**: builds a `ListLocalesResponse` containing `en`, plus the draft language `es` when `withDraft` is true.
- **`registerFakeSource()`**: calls `registerLocaleOverrides` with a fake source. `listLocales(timeoutMs)` forwards to `getLocalesMock({ timeout })`. `getLocaleMessages(locale, app)` forwards to `getLocaleMessagesMock` and unwraps `.messages`.
- **`answeredWith(status)`**: builds the rejection shape `{ status, errors: [] }` for API errors.
- **`beforeEach` / `afterEach`**: `beforeEach` clears the mocks, spies on `logger.warn` (as `warned`), registers the fake source, snapshots `supportedLanguages`, and defaults the mocks to `en`+`it` and `{ greeting: 'Ciao' }`. `afterEach` restores `supportedLanguages` from the snapshot.
- **`describe('fetchRemoteLocales')`** checks that it:
  - returns the reported tags
  - keeps a language that is downloadable-only, answerable-only, or both
  - omits a deployed language the deployment switched off (`active: false`, `source: 'static'`)
  - keeps a switched-off language when `source` is `both`, since staff can preview a draft
  - drops a language with no apps
  - returns `[]` and warns on every failure
  - stays silent on a 404
  - passes a boot-specific timeout of at most 2000 ms
  - returns `[]` when the endpoint is unimplemented (the mock resolves `undefined`)
- **`describe('with no registered source')`**: after `registerLocaleOverrides(undefined)`, `fetchRemoteLocales` returns `[]` and `fetchLocaleOverrides` returns `{}`. Neither calls the API.
- **`describe('fetchLocaleOverrides')`**: checks that it:
  - returns the edited messages and requests them with `app: 'demo-fe'`
  - resolves `{}` and warns (with the locale tag and the error) on failure
  - stays quiet on a 404

The visible portion of the file ends partway through the `fetchLocaleOverrides` tests. The other imported functions (`mergeRemoteLocales`, `isDraftLanguage`, `withLocaleOverrides`, `refreshRunningLocale`) and the `manifest` and `i18n` helpers are imported or defined here, but this excerpt doesn't show them being exercised.

## Relationships
- **`tests/support/unit/orval-fixture-schema.ts`**: supplies `contractResponse`. The tests use it to build `ListLocalesResponse` and `GetLocaleMessagesResponse` fixtures from the generated `@api/schemas`, so the fixtures follow the API contract. One test skips it on purpose and returns an off-contract `apps: []` row.

## Notes
- The mocks stand in for the network boundary only. The real `i18n`, `supportedLanguages` and `logger` are used.
- `supportedLanguages` is shared module state, so the tests snapshot it and restore it after each test.
- Warning behavior is deliberate. A persistent outage warns on every call, while a 404 is treated as "older API with no such route" and stays quiet.
- The test comments explain why the code doesn't reconcile the API and frontend sides of a language. A language with only one of them is a state a person chose, not something to filter out.
