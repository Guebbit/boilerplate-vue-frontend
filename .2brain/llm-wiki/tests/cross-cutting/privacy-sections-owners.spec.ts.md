---
source: tests/cross-cutting/privacy-sections-owners.spec.ts
source_sha256: 5333cd3f956fecee296772087c0142d6582a6716e0610da34f943dc347305953
context_sha256: 2e93e127983d1be9698b39436f6ddc14884a6c2fb368f3ee5a6768d875956096
generated_at: 2026-12-24T23:45:12.412677+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/privacy-sections-owners.spec.ts

## Purpose
A Vitest spec, gated by `// requires-module: site`, that checks which modules add items to the privacy page's checklist (the "red box"). It mounts `site`'s `PrivacyPage` with the slots contributed by every enabled module. It then asserts that the page shows `site`'s own item plus one item for each owner module the build includes, and nothing for modules it lacks. One file covers every build tier.

## Key elements
- `vi.mock('src/infrastructure/config.ts', ...)`: replaces the config module with a bare `publicConfig` ref, a mocked `loadConfig` that resolves, and a mocked `resetConfig`.
- `OWNERS`: a map from module name to a phrase from the English description that module adds:
  - `account`: "what happens when someone deletes their account"
  - `orders`: "when an order is held for review"
  - `tasks`: "the copies kept of contact-form messages"
- The single test, `lists the site item and one per owner module the build has, and none of the others`:
  - Loads the `en` locale and sets `publicConfig.value = configAnswer()`.
  - Mounts `PrivacyPage` with the `vuetify` and `i18n` plugins. It provides `SLOTS_KEY` as `collectModuleSlots(enabledModules)` and stubs `StaticPageLinks` and `BrowserStorageTable`.
  - Computes `present`, the `OWNERS` names that appear in `enabledModules`.
  - Uses the helpers `items()`, which returns the text of each `[data-test="legal-checklist-item"]`, and `saying(phrase)`, which counts items containing a phrase.
  - Uses `vi.waitFor` to wait until each present owner's phrase appears exactly once, then calls `flushPromises()`.
  - Asserts that the site item ("right to complain to the data-protection authority") appears once. It also asserts that each owner phrase appears once if its module is present and zero times otherwise.

## Relationships
- `tests/support/unit/config-answer.ts`: supplies `configAnswer()`, which produces the value assigned to the mocked `publicConfig`.

## Notes
- The contributions are lazy components, so the test waits with `vi.waitFor` for their chunks to render before it asserts.
- The `OWNERS` list must be updated by hand when another module starts contributing to `privacy-sections`.
- The assertion that absent modules add nothing is what lets the same file run on every tier.
