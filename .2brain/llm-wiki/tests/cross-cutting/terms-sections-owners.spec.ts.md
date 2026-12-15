---
source: tests/cross-cutting/terms-sections-owners.spec.ts
source_sha256: a3e5bf144b11d4c823887a8de3c439b7f8fe0c9b6f38e5e82724a4ce8e7a7749
context_sha256: 94b98d50ff2204168224caf8f35a596b343aacb1a4b9abfae7fcb7d1f1e4e567
generated_at: 2026-12-14T11:41:33.060780+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/terms-sections-owners.spec.ts

## Purpose
A Vitest spec that checks which modules contribute items to the Terms page's checklist (the "red box"). It mounts `account`'s `TermsPage` with the slots from every enabled module. It then asserts that each owner module present in the build adds its items, and that modules missing from the build add nothing. It is a single file for all tiers (it is tagged `// requires-module: account`).

## Key elements
- `OWNERS`: maps a module name to the English phrases its terms-of-sale items must contain.
  - `payments`: "the prices and payment"
  - `delivery`: "the delivery"
  - `inventory`: "the preorder limit"
  - `shop`: "the backorder promise" and "Accessibility statement"
  - `returns`: "the right of withdrawal" and "the 2-year legal guarantee"
  - `orders`: "pausing new orders after repeated cancellations"
- The `vi.mock` of `src/infrastructure/config.ts` replaces `publicConfig` with an empty `ref` and stubs `loadConfig` and `resetConfig`. The test sets `publicConfig.value = configAnswer()`.
- The single test, `lists one item per phrase of each owner module the build has, and none of the others`:
  - Loads the `en` locale.
  - Mounts `TermsPage` with the `vuetify` and `i18n` plugins. It provides `SLOTS_KEY` as `collectModuleSlots(enabledModules)` and stubs `StaticPageLinks`.
  - Computes `present`, the `OWNERS` modules that are in `enabledModules`.
  - Uses `vi.waitFor` until each present phrase appears exactly once in `[data-test="terms-checklist"] > li`, because the contributions are lazy components. It then calls `flushPromises`.
  - Asserts that each phrase count is 1 for present owners and 0 for absent ones.
  - Asserts that `#terms-withdrawal` exists only if `returns` is present, and that `#terms-delivery` exists only if `delivery` is present.
  - Asserts that the checklist element exists only if at least one owner is present.

## Relationships
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time, before the mock and the mount.
- `tests/support/unit/config-answer.ts`: `configAnswer()` supplies the fake public config value.
- It imports app code: `TermsPage` (`@/modules/account/views`), `enabledModules` (`@/modules`), `collectModuleSlots` (`@/kernel/registry`), `SLOTS_KEY` (`@/kernel/slots`), `i18n` and `loadLocale` (`@/i18n`), and `vuetify` (`@/ui/vuetify`).

## Notes
- Expectations depend on which modules the build includes, so the same file runs on every tier and its assertions adapt.
- The phrases are matched against the English text, so changing the copy requires updating `OWNERS`.
- The cart links to `#terms-withdrawal` and `#terms-delivery` by hash. Those ids ride on the `returns` and `delivery` items, which is why the test checks them.
