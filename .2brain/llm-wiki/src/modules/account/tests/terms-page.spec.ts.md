---
source: src/modules/account/tests/terms-page.spec.ts
generated_at: 2026-12-14T10:30:29.368157+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/terms-page.spec.ts

## Purpose
Vitest unit spec for the `TermsPage` view. It checks the page's version line, the missing-text box, the optional operator block, and the module-contributed `terms-sections` list.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces `publicConfig` with a plain `ref()`. `loadConfig` becomes a resolved `vi.fn` and `resetConfig` a `vi.fn`.
- **`answerConfig(answer)`**: sets `publicConfig.value` to a config answer, or to `undefined` to mean the config has not loaded. It casts the ref to `Ref<unknown>` because the real `publicConfig` is a readonly view.
- **`beforeEach`**: resets the config to `undefined` and awaits `loadLocale('en')`.
- **Tests** (all mount `TermsPage` with the vuetify and i18n plugins and `StaticPageLinks` stubbed):
  - Shows `[data-test="terms-version"]` as `Version 2026-10` when the config has `termsVersion: '2026-10'`.
  - Renders no version element before the config has loaded.
  - Renders `[data-test="operator-block"]` only when an `operator-identity` slot component is provided.
  - `[data-test="legal-placeholder"]` (the missing-text box) comes before the operator block in the HTML. There is no `[data-test="terms-accessibility"]` element.
  - `terms-sections` slot components appear as `li` items, in module order, inside `[data-test="legal-missing"] [data-test="terms-checklist"]`. With no contributions, `terms-checklist` is absent.

## Relationships
- **`src/modules/account/views/TermsPage.vue`**: the component under test, mounted in every case.
- **`tests/support/unit/config-answer.ts`**: `configAnswer({ termsVersion })` builds the fake `GET /config` answer fed to `answerConfig`.

## Notes
- Slot contributions are injected with `provide: { [SLOTS_KEY as symbol]: {...} }` (`SLOTS_KEY` imported from `@/kernel/slots.ts`), not through a real module registry.
- The "bare" mounts, with no `provide`, represent the case where no module contributes to a slot.
- The version test calls `flushPromises()` after mounting. The "before the config has loaded" test asserts synchronously.
