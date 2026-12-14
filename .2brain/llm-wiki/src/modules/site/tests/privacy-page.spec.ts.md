---
source: src/modules/site/tests/privacy-page.spec.ts
source_sha256: f598b57f1d49ead28e9adaba4a4121be1c8addb8795c2d277987378f8ca0cd8b
context_sha256: 37ce13af2d4246f29aef6c0401a35149ef19d7f0caea6a87bda0018a957539d1
generated_at: 2026-12-14T08:28:45.443740+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/privacy-page.spec.ts

## Purpose
Vitest component tests for the `PrivacyPage` view. They check that the page opens with the missing-text box and its checklist of legal text still to be written. They also check that the operator's identity block (the GDPR Art. 13(1)(a) controller) renders when the public config provides an operator.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces `publicConfig` with a plain `ref()` and stubs `loadConfig` and `resetConfig`. Tests set `publicConfig` through a `Ref<unknown>` cast.
- **`beforeEach` / `afterEach`**: reset `publicConfig` to `undefined` and load the `en` locale before each test, then set the i18n locale back to `en` afterwards.
- **`mountPage(slots = {})`**: helper that sets `publicConfig` to `configAnswer()` and mounts `PrivacyPage` with the vuetify and i18n plugins. It provides the given slots under `SLOTS_KEY` and stubs `StaticPageLinks` and `BrowserStorageTable`.
- **`describe('PrivacyPage')`** (mounts directly, with no slots provided):
  - The operator block (`data-test="operator-identity"`) contains the configured `legalName` ("Example S.r.l.").
  - The `legal-placeholder` box appears before the operator block in the HTML, and there is no `privacy-scope` element.
  - With `operator: undefined`, the placeholder box stays and the operator block is absent.
- **`describe('PrivacyPage checklist')`**:
  - With no module present, `legal-missing` holds three `legal-checklist-item`s: the right to complain to the data-protection authority, the usage statistics the consent banner asks about, and crash reports sent from the browser. Each contains "[Legal text needed] Describe" and "Lorem ipsum".
  - Items contributed to the `privacy-sections` slot are appended after those three (5 in total with two contributions, 3 with none).
  - With the `it` locale, the checklist contains "Testo legale necessario".

## Relationships
- **`src/modules/site/views/PrivacyPage.vue`**: the component under test. The tests rely on its `data-test` hooks and on its `privacy-sections` slot contributions.
- **`tests/support/unit/config-answer.ts`**: supplies `configAnswer()`, which builds a full public-config answer, including a default `operator`. Tests pass overrides to it.

## Notes
- The `indexOf` ordering check first asserts both markers are found, because `-1` would otherwise sort "before".
- `configAnswer` fills in a default operator when it is missing, so the "no operator" test spreads the result and sets `operator: undefined` afterwards.
- `mountPage` is declared with `const` after the first `describe`. It is only called from the later `describe` block, so this causes no problem.
- Italian tests must call `loadLocale('it')` and set `i18n.global.locale.value`. The `afterEach` resets the locale to `en`.
