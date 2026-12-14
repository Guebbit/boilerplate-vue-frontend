---
source: tests/unit/infrastructure/locale-overrides.spec.ts
source_sha256: af0c78069589d2516c8b3bfb0ea79973cb3dcf9b7c950e4a44c2976008421c5d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:06:37.120470+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/locale-overrides.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/locale-overrides.ts`, the runtime locale discovery and override tier. The central property tested is that this tier is never load-bearing: bundled `src/locales/*.json` is the floor, and every function must resolve (never reject) and degrade to it. A second property is that overrides merge deeply and win per key, so one edited string cannot wipe its siblings.

## Key elements
- `contractResponse(_schema, body)` / `schemas`: identity helper and name constants that label fixtures as `ListLocalesResponse` / `GetLocaleMessagesResponse`. Fixtures are plain objects and are not schema-validated.
- `getLocalesMock`, `getLocaleMessagesMock`: untyped `vi.fn()` stubs for the two API calls.
- `capability(tag, apps, { active, source })`: builds a `GET /locales` capability row, with `apps` defaulting to `['demo-be', 'demo-fe']`.
- `manifest(withDraft)`: builds a manifest with or without the draft language `es`.
- `registerFakeSource()`: calls `registerLocaleOverrides` with a fake source that forwards to the mocks, at the network boundary. `listLocales` is called with a timeout and `getLocaleMessages` with `(locale, { app })`.
- `answeredWith(status)`: builds a rejection shaped `{ status, errors: [] }`.
- Dynamic imports (after mocks are set up): `fetchRemoteLocales`, `fetchLocaleOverrides`, `mergeRemoteLocales`, `isDraftLanguage`, `withLocaleOverrides`, `refreshRunningLocale`, `registerLocaleOverrides`, plus `i18n`, `supportedLanguages` and `logger`.
- `beforeEach` / `afterEach`: clear mocks, spy on `logger.warn`, register the fake source, snapshot and restore `supportedLanguages`, and default the mocks to `en`/`it` and `{ greeting: 'Ciao' }`.

Visible test groups:
- **`fetchRemoteLocales`**:
  - Returns the reported tags.
  - Keeps languages that are downloadable-only, answerable-only or both.
  - Omits a deployed language the deployment switched off (`active: false`, `source: 'static'`), but keeps one staff can preview (`source: 'both'`).
  - Drops a language with an empty `apps`.
  - Resolves `[]` and warns once when the API is unreachable, and warns again on every call.
  - Stays silent on a 404.
  - Uses a boot-specific timeout of at most 2000 ms.
  - Resolves `[]` when the endpoint returns `undefined`.
- **"with no registered source"**: after `registerLocaleOverrides(undefined)`, both fetchers return empty results and call nothing.
- **`fetchLocaleOverrides`**: returns the edited messages and requests them for `app: 'demo-fe'`. It resolves `{}` and warns when the fetch fails. Further cases are beyond the visible portion.

## Relationships
No graph neighbors are listed, so this file has no tracked dependency-graph links. It is a standalone spec: the modules it exercises are loaded by dynamic import, and the real `locales` module source is replaced by the fake registered through `registerLocaleOverrides`.

## Notes
- Mocks are declared before the `await import(...)` calls, which load the modules under test.
- `supportedLanguages` is shared module state, so the tests snapshot it in `beforeEach` and restore it in `afterEach`.
- The boot-time `fetchRemoteLocales` call (awaited by `main.ts`) is deliberately given a short timeout so first paint is not stuck behind the client's default 10s.
- A 404 is treated as a supported configuration, not a fault. An outage on other statuses is logged on every call.
- Some fixtures are intentionally off-contract, for example empty `apps`, to test defensive handling.
