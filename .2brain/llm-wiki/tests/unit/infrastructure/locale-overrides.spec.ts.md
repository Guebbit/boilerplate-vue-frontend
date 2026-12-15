---
source: tests/unit/infrastructure/locale-overrides.spec.ts
generated_at: 2026-12-14T12:21:54.860294+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/locale-overrides.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/locale-overrides.ts`, which handles runtime locale discovery and an override tier layered on the bundled `src/locales/*.json`. The tests defend two properties. First, none of this is load-bearing: every function must resolve and never reject, and the app must work when they all return nothing. Second, overrides win per key and the merge is deep, so one edited string can't wipe its siblings.

## Key elements
- **Mocks**: `getLocalesMock` and `getLocaleMessagesMock` are untyped `vi.fn()`s that stand in for the network calls. A fake source built with `registerFakeSource()` wraps them and is registered through `registerLocaleOverrides`. Calls to `listLocales` receive `{ timeout }`, and `getLocaleMessages(locale, app)` unwraps `response.messages`.
- **Dynamic imports (after the mocks are set up)**:
  - `fetchRemoteLocales`, `fetchLocaleOverrides`, `mergeRemoteLocales`, `isDraftLanguage`, `withLocaleOverrides`, `refreshRunningLocale` and `registerLocaleOverrides` come from `src/infrastructure/locale-overrides.ts` (imported as `@/infrastructure/locale-overrides.ts`).
  - `i18n` and `supportedLanguages` come from `@/i18n`.
  - `logger` comes from `src/infrastructure/utils/logger.ts` (imported as `@/infrastructure/utils/logger.ts`).
- **`capability(tag, apps, {active, source})`**: builds a `GET /locales` capability row. The defaults are apps `['demo-be','demo-fe']`, `active: true` and `source: 'both'`.
- **`manifest(withDraft)`**: builds a `ListLocalesResponse` that contains `en`, plus the draft language `es` when `withDraft` is true.
- **`answeredWith(status)`**: builds a rejection shaped `{ status, errors: [] }`.
- **`beforeEach`/`afterEach`**:
  - `beforeEach` clears the mocks, spies on `logger.warn` (the spy is `warned`), registers the fake source, and snapshots `supportedLanguages`. It defaults the manifest to `en` and `it`, and the messages to `{ greeting: 'Ciao' }`.
  - `afterEach` restores `supportedLanguages` from the snapshot.
- **`describe('fetchRemoteLocales')`**:
  - It returns the tags the API reports.
  - It keeps a language that is downloadable only, answerable only, or both.
  - It drops a deployed language the deployment switched off (`static`, inactive).
  - It keeps a switched-off language that staff can preview (`both`).
  - It drops a language with an empty `apps` list.
  - On an unreachable API it returns `[]` and warns on every call.
  - On a 404 it returns `[]` quietly.
  - It uses a boot-specific timeout of at most 2000ms.
  - It returns `[]` when the endpoint isn't implemented (the mock resolves `undefined`).
- **`describe('with no registered source')`**: after `registerLocaleOverrides(undefined)`, `fetchRemoteLocales` returns `[]` and `fetchLocaleOverrides` returns `{}`. Neither makes any API call.
- **`describe('fetchLocaleOverrides')`**: the visible cases check these behaviors.
  - It returns the edited messages and requests them for app `demo-fe`.
  - On failure it returns `{}` and warns with the language tag and the error.
  - On a 404 it returns `{}` quietly.
  - The rest of the file isn't shown in the prompt.

## Relationships
- Imports `contractResponse` from `tests/support/unit/orval-fixture-schema.ts`. It uses it with the generated `@api/schemas` (`ListLocalesResponse`, `GetLocaleMessagesResponse`) to build fixtures that match the API contract.
- Fixtures that deliberately break the contract, such as `apps: []` and the `undefined` response, bypass `contractResponse`.

## Notes
- The `// requires-module: locales` header ties the spec to the optional `locales` module. That module registers the real source, and this file replaces it with a fake at the network boundary.
- The mocks are imported before the code under test because the helpers are loaded with top-level `await import(...)`.
- `supportedLanguages` is shared app-wide module state, so each test restores it.
- A 404 is treated as "not supported or nothing edited" and logs nothing. Other failures log a warning each time, so a persistent outage stays visible.
