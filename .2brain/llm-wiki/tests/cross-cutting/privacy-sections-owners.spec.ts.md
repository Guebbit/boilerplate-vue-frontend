---
source: tests/cross-cutting/privacy-sections-owners.spec.ts
generated_at: 2026-12-14T11:40:19.053921+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/privacy-sections-owners.spec.ts

## Purpose
A Vitest spec, which requires the `site` module (`// requires-module: site`). It checks the privacy page's checklist (the "red box"). The page should list its own item, plus one item for each module that processes data of its own, and only for modules present in the current build. One file covers every build tier.

## Key elements
- **`vi.mock('@/infrastructure/config.ts', …)`**: replaces the config module with a `publicConfig` ref and stubbed `loadConfig` and `resetConfig`. This lets the test set the config directly.
- **`OWNERS`**: maps each contributing module name to a phrase from the English description it adds:
  - `account`: "what happens when someone deletes their account"
  - `orders`: "when an order is held for review"
  - `tasks`: "the copies kept of contact-form messages"
- **The single test, `lists the site item and one per owner module the build has, and none of the others`**:
  - It loads the `en` locale and sets `publicConfig.value = configAnswer()`.
  - It mounts `PrivacyPage` with the Vuetify and i18n plugins. It provides `SLOTS_KEY` with `collectModuleSlots(enabledModules)`, so the page receives what every enabled module contributes to `privacy-sections`. `StaticPageLinks` and `BrowserStorageTable` are stubbed.
  - `present` is the subset of `OWNERS` whose module appears in `enabledModules`.
  - The `items()` helper returns the text of every `[data-test="legal-checklist-item"]`. The `saying(phrase)` helper counts the items containing a phrase.
  - It uses `vi.waitFor` until each present owner's phrase appears exactly once. The contributions are lazy components, so their chunks must render first. It then calls `flushPromises()`.
  - It asserts the site's own item ("right to complain to the data-protection authority") appears exactly once. For each owner, it asserts the phrase appears once if the module is in the build and 0 times if it isn't.

## Relationships
- Imports `configAnswer` from `tests/support/unit/config-answer.ts`. This supplies the fake public-config answer assigned to the mocked `publicConfig`.
- The other imports (`PrivacyPage.vue`, `collectModuleSlots`, `SLOTS_KEY`, `enabledModules`, `i18n`, `loadLocale` and `vuetify`) are application code, not graph neighbors.

## Notes
- The expected owner items depend on which modules the build enables, so the test adapts to each tier. A module that isn't built must add nothing.
- Adding a new module that contributes to `privacy-sections` means adding it to `OWNERS`. Otherwise its item isn't checked.
- The assertions match English text, so changing the copy breaks the test.
