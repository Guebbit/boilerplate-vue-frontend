---
source: tests/cross-cutting/privacy-sections-owners.spec.ts
generated_at: 2026-12-19T06:27:50.985612+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/privacy-sections-owners.spec.ts

## Purpose
A single Vitest spec, run on every build tier, that checks which modules contribute items to the privacy page's red-box checklist. It mounts `site`'s `PrivacyPage` with the `privacy-sections` slot contributions from every enabled module. It then asserts that the page shows `site`'s own item plus one item for each owner module present in the build, and nothing for modules the build lacks. The `// requires-module: site` header marks the spec as requiring the `site` module.

## Key elements
- `vi.mock('@/infrastructure/config.ts', …)`: replaces the config module (`src/infrastructure/config.ts`) with a bare `publicConfig` ref, a stubbed `loadConfig` that resolves, and a stubbed `resetConfig`.
- `OWNERS`: maps each contributing module name to a phrase from the English description it adds:
  - `account`: "what happens when someone deletes their account"
  - `orders`: "when an order is held for review"
  - `tasks`: "the copies kept of contact-form messages"
- The single test, "lists the site item and one per owner module the build has, and none of the others", does the following:
  - Loads the `en` locale and sets `publicConfig.value = configAnswer()`.
  - Mounts `PrivacyPage` with the `vuetify` and `i18n` plugins. It provides `SLOTS_KEY` with `collectModuleSlots(enabledModules)` and stubs `StaticPageLinks` and `BrowserStorageTable`.
  - Computes `present`, the `OWNERS` names that appear in `enabledModules`.
  - Reads checklist items through `[data-test="legal-checklist-item"]`, using the helpers `items()` and `saying(phrase)`, which counts the items containing a phrase.
  - Uses `vi.waitFor` until each present owner's phrase appears exactly once, then calls `flushPromises()`.
  - Asserts that `site`'s item ("right to complain to the data-protection authority") appears once. It also asserts that each owner phrase appears once if the module is present and zero times otherwise.

## Relationships
- `tests/support/unit/config-answer.ts`: supplies `configAnswer()`, the fake public-config payload assigned to the mocked `publicConfig`.
- It imports the real `PrivacyPage`, `i18n`/`loadLocale`, `collectModuleSlots`, `SLOTS_KEY`, `enabledModules`, and `vuetify` from the app (`@/…`).

## Notes
- The contributions are lazy components, so the test waits with `vi.waitFor` for their chunks to render before asserting.
- The expected items depend on `enabledModules`. The same file works on every tier, and a module missing from the build is expected to add nothing.
- Adding a new module that contributes to `privacy-sections` means adding an entry to `OWNERS`.
