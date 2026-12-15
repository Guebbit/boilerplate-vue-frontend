---
source: src/modules/site/tests/privacy-page.spec.ts
source_sha256: f598b57f1d49ead28e9adaba4a4121be1c8addb8795c2d277987378f8ca0cd8b
context_sha256: 37ce13af2d4246f29aef6c0401a35149ef19d7f0caea6a87bda0018a957539d1
generated_at: 2026-12-14T11:11:10.846513+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/privacy-page.spec.ts

## Purpose
Vitest + Vue Test Utils spec for the `PrivacyPage` view. It checks that the page opens with the "missing text" box and its checklist of legal text still to be written, then shows the operator's identity (the controller named by GDPR Art. 13(1)(a)), and that module-contributed checklist items and Italian localisation work.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces `publicConfig` with a plain `ref()` and stubs `loadConfig` and `resetConfig`. Tests set `publicConfig.value` directly, using a `Ref<unknown>` cast to get past the readonly type.
- **`beforeEach` / `afterEach`**: reset `publicConfig` to `undefined` and load the `en` locale. After each test, the i18n locale goes back to `'en'`.
- **`describe('PrivacyPage')`**: three tests:
  - The controller's `legalName` (`'Example S.r.l.'`) appears in `[data-test="operator-identity"]` once the config has loaded.
  - `[data-test="legal-placeholder"]` comes before `[data-test="operator-identity"]` in the HTML. Both must be present, since `indexOf` returns -1 for a missing element. There is no `[data-test="privacy-scope"]` line.
  - With `operator: undefined`, the placeholder box stays and the operator block is absent.
- **`mountPage(slots = {})`**: helper that sets a default `configAnswer()`. It mounts `PrivacyPage` with vuetify and i18n, provides `slots` under `SLOTS_KEY`, and stubs `StaticPageLinks` and `BrowserStorageTable`.
- **`describe('PrivacyPage checklist')`**: three tests:
  - With no module present, `[data-test="legal-missing"]` holds three `legal-checklist-item`s: the right to complain to the data-protection authority, the usage statistics the consent banner asks about, and the crash reports sent from the browser. Each contains "[Legal text needed] Describe" and "Lorem ipsum".
  - Components contributed to the `privacy-sections` slot are added to `[data-test="privacy-checklist"]` after the three base items, giving 5 `li`s. Without modules there are 3.
  - After `loadLocale('it')`, the checklist contains "Testo legale necessario".

## Relationships
- **`src/modules/site/views/PrivacyPage.vue`**: the component under test. The spec relies on its `data-test` hooks, on the `StaticPageLinks` and `BrowserStorageTable` child components it stubs, and on the slots provided to it under `SLOTS_KEY`.
- **`tests/support/unit/config-answer.ts`**: supplies `configAnswer()`, which builds a full config response. It accepts overrides such as `operator` and fills in a default operator when none is given.

## Notes
- Because `configAnswer` fills in a default operator, the "no operator" test spreads the result and sets `operator: undefined`.
- The first `describe` block mounts without providing `SLOTS_KEY`, while the checklist block always provides it.
- The Italian test sets `i18n.global.locale.value = 'it'` itself, and `afterEach` restores `'en'`.
