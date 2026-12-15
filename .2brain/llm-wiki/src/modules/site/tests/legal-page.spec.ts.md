---
source: src/modules/site/tests/legal-page.spec.ts
source_sha256: 3551a49a91d80ceaff5b3abd46af02e72cd2e0dc3e505ba8044ddc03b8d26c8f
context_sha256: 2b4ca822961c256e299cb9d2fbb49d879c3c4f5a3dcfb8e93c3723c05f536410
generated_at: 2026-12-14T11:10:43.591829+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/legal-page.spec.ts

## Purpose
Vitest component spec for `LegalPage`, the Legal notice page. It checks the page's three states: the operator's identity once the backend config provides an operator, the red missing-text box when it doesn't, and neither element before the config has loaded.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces the config module with a stub. `publicConfig` becomes a plain Vue `ref()`, `loadConfig` is a `vi.fn` that resolves, and `resetConfig` is a `vi.fn`.
- **`mountPage(answer)`**: sets `publicConfig.value` to the given answer (`undefined` means not loaded yet) and mounts `LegalPage` with the Vuetify and i18n plugins. `StaticPageLinks` is stubbed. It then awaits `flushPromises()` and returns the wrapper. One cast to `Ref<unknown>` gets around the readonly type of `publicConfig`.
- **`beforeEach`**: calls `loadLocale('en')`, so the rendered text is in English.
- **Tests** (`describe('LegalPage')`):
  1. With `operator: undefined`, `[data-test="legal-placeholder"]` exists and `[data-test="operator-identity"]` does not.
  2. With `operator.legalName` set to `'Example S.r.l.'`, the operator block's text contains that name and the placeholder is absent.
  3. With config `undefined`, neither element is rendered.

## Relationships
- **`src/modules/site/views/LegalPage.vue`**: the component under test. The spec relies on its `data-test` hooks `legal-placeholder` and `operator-identity`.
- **`tests/support/unit/config-answer.ts`**: supplies `configAnswer(overrides?)`, which builds a full config answer to use as the mocked `publicConfig` value. The spec also reads `configAnswer().operator` to build an operator override.

## Notes
- `configAnswer` fills in a default operator when none is given. The "no operator" test therefore spreads the result and sets `operator: undefined` explicitly, rather than passing an override.
- The mock factory dynamically imports `vue` for `ref`, because `vi.mock` is hoisted above the file's imports.
