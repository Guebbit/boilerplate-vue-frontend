---
source: src/modules/locales/tests/languages-list-actions.spec.ts
source_sha256: 4ee397d46e24a1bfecba81947741b91ae36d4fd8b2940568af49f4f9fde7786f
context_sha256: f83066e522a7502416928c71f1b3cf367129be7cb7b8894b60628425ef463029
generated_at: 2026-12-14T10:47:25.038746+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/languages-list-actions.spec.ts

## Purpose
Vitest component spec for the languages board (`LocalesList.vue`). It verifies that each row control is rendered exactly when the server's `actions` flag for it is true, that activate/deactivate is a separate call from delete, and that load-failure and edit-conflict states behave as expected.

## Key elements
- `language(tag, active, actions)` — builds a `Language` fixture. All action flags default to `false` and are overridden by the partial passed in.
- `router` — a memory-history router. It mounts `collectModuleRoutes(enabledModules)` under `/:locale`, so links in the board resolve.
- `mountBoard(rows)` — sets `store.capabilities = rows`, stubs `fetchLanguages` and `fetchApps`, mounts `LocalesList` with router, vuetify and i18n, and returns `{ wrapper, store }`.
- `mountFailing()` — mounts with an empty store. The first `fetchLanguages` call rejects. Later calls populate `capabilities` with an `it` row.
- `control(wrapper, tag, hook)` — finds `[data-language=<tag>] [data-test=<hook>]`.
- `beforeEach` — sets a fresh Pinia and calls `loadLocale('en')`.
- Test groups:
  - **Flags:** the `row-edit`, `row-activate`, `row-deactivate` and `row-delete` controls appear only for true flags. Includes a row with no flags (`en`).
  - **Switching:** clicking deactivate calls `deactivateLanguage('es')` once and never calls `removeLanguage`. Delete goes through the dialog store's `confirm` and then calls `removeLanguage('fr')`.
  - **Deleting a live language:** an active row with `delete: true` shows Delete. The confirm message contains "is live" and the confirm label is "Delete language".
  - **Editing:** opening edit calls `fetchLanguage('es')`. A 412 from `editLanguage` surfaces `language-reload-latest`, and clicking it triggers a second `fetchLanguage`.
  - **Failed load:** `locales-load-failed` is shown when the first read fails with no rows. `locales-load-retry` re-calls both `fetchLanguages` and `fetchApps`. If the store already holds rows, a failed languages read shows no panel. A failed apps read alone shows no panel.

## Relationships
- `src/modules/locales/views/LocalesList.vue` — the component under test.
- `src/modules/locales/store.ts` — `useLocalesStore` is spied on: `fetchLanguages`, `fetchApps`, `fetchLanguage`, `editLanguage`, `deactivateLanguage`, `removeLanguage`. `capabilities` is set directly.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` runs at import time, before any other setup.
- `tests/support/unit/fixtures.ts` — `aProblem(412, …)` builds the rejection for the edit-conflict test.
- `src/modules/locales/composables/use-dictionary-cell-editor.ts`, `src/infrastructure/locale-overrides.ts` and `tests/support/e2e/design-capture.ts` are graph neighbors but are not imported or referenced here.

## Notes
- The edit-form assertions query `document` (`[data-test=language-form] form`, `[data-test=language-reload-latest]`), not the wrapper. That suggests the form renders outside the mounted component, for example in a teleported dialog.
- Tests find elements by `data-test` and `data-language` attributes rather than by text or classes.
- The spec also relies on other modules (the dialog store, i18n, the kernel route registry, enabled modules and the Vuetify plugin) imported through `@/` aliases.
