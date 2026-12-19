---
source: src/modules/account/tests/terms-page.spec.ts
generated_at: 2026-12-19T06:16:54.421369+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/terms-page.spec.ts

## Purpose
Vitest unit spec for the `TermsPage` view. It checks that the page shows the Terms version reported by `GET /config`, renders the operator block only when a module contributes one, opens with the missing-text box, and lists module-contributed `terms-sections` items inside that box.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces the config module with a plain `publicConfig` ref, a `loadConfig` mock that resolves, and a `resetConfig` mock.
- **`answerConfig(answer)`**: sets `publicConfig.value` to a config answer, or to `undefined` to simulate "not loaded". It casts `publicConfig` to `Ref<unknown>` because the mock is a plain ref while the real export is a readonly view.
- **`beforeEach`**: resets the config to `undefined` and calls `loadLocale('en')`.
- **Tests in `describe('TermsPage')`**:
  - With `termsVersion: '2026-10'`, `[data-test="terms-version"]` reads `Version 2026-10`.
  - Before the config loads, no `terms-version` element exists.
  - The `operator-identity` slot contribution renders `[data-test="operator-block"]`. Without it, the block is absent.
  - `legal-placeholder` appears in the HTML before `operator-block`, and `terms-accessibility` does not exist.
  - Components under `terms-sections` render as `<li>` elements, in module order, inside `[data-test="legal-missing"] [data-test="terms-checklist"]`. With no contributions there is no `terms-checklist`.

## Relationships
- **`src/modules/account/views/TermsPage.vue`**: the component under test. It is mounted with the Vuetify and i18n plugins, and `StaticPageLinks` is stubbed.
- **`tests/support/unit/config-answer.ts`**: supplies `configAnswer({ termsVersion })`, which builds the fake `GET /config` payload.

## Notes
- Slot contributions are inline `{ template: ... }` components. They are provided through `SLOTS_KEY` (from `@/kernel/slots.ts`) as `{ [SLOTS_KEY as symbol]: { slotName: [components] } }`.
- Elements are found by `data-test` attributes, not by text or CSS classes.
- Some tests return `flushPromises()` chains, and others assert synchronously after mount.
