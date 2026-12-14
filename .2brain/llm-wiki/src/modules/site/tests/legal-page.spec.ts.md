---
source: src/modules/site/tests/legal-page.spec.ts
source_sha256: 3551a49a91d80ceaff5b3abd46af02e72cd2e0dc3e505ba8044ddc03b8d26c8f
context_sha256: 2b4ca822961c256e299cb9d2fbb49d879c3c4f5a3dcfb8e93c3723c05f536410
generated_at: 2026-12-14T08:28:18.836336+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/legal-page.spec.ts

## Purpose
Vitest unit tests for the `LegalPage` view. They check the three states of the Legal notice: the operator's identity once the backend config supplies an operator, a red missing-text placeholder box when it has none, and neither element before the config has loaded.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces the config module with `publicConfig` as a plain `ref()`, plus `loadConfig` (resolves immediately) and `resetConfig` stubs.
- **`mountPage(answer)`**: sets `publicConfig.value` to the given answer (`undefined` means not loaded yet) and mounts `LegalPage` with the Vuetify and i18n plugins. `StaticPageLinks` is stubbed. It awaits `flushPromises()` and returns the wrapper. A single cast to `Ref<unknown>` bridges the readonly type.
- **`beforeEach`**: calls `loadLocale('en')` so rendered text is English.
- **Test cases** (all in `describe('LegalPage')`):
  - No operator: `[data-test="legal-placeholder"]` exists and `[data-test="operator-identity"]` does not.
  - Operator with `legalName: 'Example S.r.l.'`: the identity block's text contains the name and the placeholder is absent.
  - Config `undefined`: neither element is rendered.

## Relationships
- **`src/modules/site/views/LegalPage.vue`**: the component under test. The tests rely on its `data-test` hooks `legal-placeholder` and `operator-identity`.
- **`tests/support/unit/config-answer.ts`**: provides `configAnswer(overrides?)`, which builds a config answer for `publicConfig`. It supplies a default `operator`, and the tests read `configAnswer().operator` as the base for the override.

## Notes
- `configAnswer` fills in a default operator when none is given. The "no operator" test therefore spreads the result and sets `operator: undefined` explicitly to remove it.
- The config module is mocked, so `publicConfig` is a plain ref that the tests set directly; no real config loading happens.
