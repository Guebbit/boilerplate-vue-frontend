---
source: tests/unit/infrastructure/locale-overrides.spec.ts
source_sha256: d9bd04c422f42d058a95cce6407117dcc32a2c9eefcff14a9a92f973e762cbcc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:02.874559+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/locale-overrides.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/locale-overrides.ts`, the runtime locale discovery and override tier. The tests defend two properties. First, none of this tier may be load-bearing: every function must resolve and never reject, and the bundled `src/locales/*.json` is the floor the app falls back to. Second, overrides win per key and the merge is deep, so one edited string can't delete its siblings.

## Key elements
- `contractResponse(_schema, body)`: an identity helper. Fixtures are plain objects here rather than being parsed against a generated schema.
- `schemas`: the names of the two answers the fixtures stand for, `ListLocalesResponse` and `GetLocaleMessagesResponse`.
- `getLocalesMock` / `getLocaleMessagesMock`: untyped `vi.fn()` stubs for the two API calls.
- `capability(tag, apps, {active, source})`: builds a `GET /locales` capability row. It defaults to apps `['demo-be','demo-fe']`, `active: true` and `source: 'both'`.
- `manifest(withDraft)`: builds a manifest response, with or without the draft language `es`.
- `registerFakeSource()`: calls `registerLocaleOverrides` with a fake source that forwards `listLocales(timeoutMs)` and `getLocaleMessages(locale, app)` to the mocks.
- Dynamic imports, made after the mocks are set up: `fetchRemoteLocales`, `fetchLocaleOverrides`, `mergeRemoteLocales`, `isDraftLanguage`, `withLocaleOverrides`, `refreshRunningLocale` and `registerLocaleOverrides` from `src/infrastructure/locale-overrides.ts`. Also `i18n` and `supportedLanguages` from `@/i18n`, and `logger` from `src/infrastructure/utils/logger.ts`.
- Setup and teardown:
  - `beforeEach` clears the mocks, spies on `logger.warn`, registers the fake source, snapshots `supportedLanguages`, and defaults the API to `en` and `it` with `{ greeting: 'Ciao' }` as the `it` messages.
  - `afterEach` restores `supportedLanguages` from the snapshot.
- `describe('fetchRemoteLocales')` covers:
  - It returns the tags the API reports.
  - It keeps languages that are downloadable only, answerable only, or both.
  - It drops a deployed language that is switched off (`active: false`, `source: 'static'`).
  - It keeps a switched-off language when `source` is `both`, which is a draft staff can preview.
  - It drops a row with an empty `apps` list.
  - It returns `[]` and warns once when the API is unreachable.
  - It warns again on every call, so a persistent outage stays visible.
  - It stays quiet on a 404.
  - It passes a short timeout of at most 2000 ms.
  - It returns `[]` when the endpoint answers `undefined`.
- `describe('with no registered source')`: after `registerLocaleOverrides(undefined)`, `fetchRemoteLocales` returns `[]` and `fetchLocaleOverrides` returns `{}`. Neither calls the mocks.
- `describe('fetchLocaleOverrides')`: it returns the edited messages and requests them with app `demo-fe`. It resolves empty and warns when the fetch fails. The visible part of the file ends partway through this block.

## Relationships
This file has no graph neighbors. It imports the modules below directly:
- It tests `src/infrastructure/locale-overrides.ts`, which exposes `registerLocaleOverrides` as its injection point. The fake source replaces what the `locales` module registers, so only the network boundary is faked.
- It uses the real `i18n` and `supportedLanguages` from `@/i18n`. `supportedLanguages` is shared module state, so it is snapshotted and restored.
- It spies on the real `logger` from `src/infrastructure/utils/logger.ts` to check whether the fetchers warn.

## Notes
- The API is mocked at the module boundary, not with HTTP. Rejections are simulated with `{ status, errors: [] }` via `answeredWith`.
- The `apps: []` case is deliberately off-contract, since the contract says `minItems: 1`. It checks that the code defends against a counterpart that breaks the rule.
- The `await import(...)` calls are placed after the mocks on purpose, so the code under test and the test share one module registry.
- A missing endpoint is treated as a supported configuration rather than a fault, because these boilerplates are meant to be recombined with other counterparts.
- The short timeout exists because `main.ts` awaits `mergeRemoteLocales` at boot, so the first paint waits on that read.
