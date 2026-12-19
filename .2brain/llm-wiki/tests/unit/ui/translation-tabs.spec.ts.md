---
source: tests/unit/ui/translation-tabs.spec.ts
source_sha256: 54646bde2ceebb2f41281190f69485372fafeda85848568d7c5c7096102dcd1f
context_sha256: 488960c50e69d6683ab7592564204292e305a0b4b1de2096accda50767224f39
generated_at: 2026-12-19T06:48:29.210703+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/translation-tabs.spec.ts

## Purpose
Vitest unit spec for `TranslationTabs.vue` (`src/ui/organisms/TranslationTabs.vue`). It guards the tab bar's accessibility shape: a `role="tab"` must not host a focusable child (`nested-interactive`), and a `<button>` sibling inside `role="tablist"` violates `aria-required-children`. The fix is to keep the remove button outside `<v-tabs>`. The spec runs in under a second with no cluster, unlike the e2e sweep that first found the problem.

## Key elements
- `LOCALES`: two left-to-right locales, `en` (English) and `it` (Italiano).
- `WITH_DRAFT`: `LOCALES` plus a `fr` (Français) locale with `active: false`, which marks it as a draft.
- `mountTabs(activeTab)`: mounts the component with open tabs `en` and `it`, fallback `en`, and the Vuetify and i18n plugins. It attaches to `document.body`, because the axe rules only fire against a real layout tree.
- `mountOn(modelValue)`: the same, but on `WITH_DRAFT` with open tabs `en` and `fr`.
- `auditTablist(root)`: calls `axeViolations` restricted to the `nested-interactive` and `aria-required-children` rules.
- `wrapper`: a module-level `VueWrapper` that each case reassigns. The comment says it is auto-unmounted after each case, but this file has no hook that does it.
- `beforeAll(() => loadLocale('en'))`: loads the English messages before any test runs.

Test groups:
- **Tablist shape:** axe reports no violations. The remove button (`[data-test=translation-tab-remove]`) sits outside any `[role=tablist]` and has `aria-label` "Remove Italiano".
- **Remove control:** it is hidden while the fallback tab is active. It emits `remove` with `['it']` when the active non-fallback tab's button is clicked.
- **Tab/panel link:** each tab gets `id="translation-tab-it"` and `aria-controls="translation-panel-it"`, for a caller to pair with its panel.
- **Draft language:**
  - An open draft tab shows its native name and a `translation-tab-draft-fr` marker. The `en` tab has no such marker.
  - A `translation-draft-hint` containing "Draft" appears only when the draft tab is active.
  - axe still passes with a draft tab active.
- **Error count:** with `errorCounts: { en: 0, it: 2 }`, only the `it` tab has a `translation-tab-error-badge`, and it shows "2".

## Relationships
- Imports `axeViolations` from `tests/support/unit/axe.ts` and uses it to run the scoped axe audits.
- Depends on the app's `@/ui/vuetify`, `@/i18n` (`i18n`, `loadLocale`) and the `TranslationTabs` component under test.

## Notes
- `wrapper.element` is cast to `Element` before the axe audit. The cause is the usual TypeScript-ESLint limitation with `.vue` SFC types.
- Components are attached to `document.body`. Tests reuse the shared `wrapper` variable, and the draft-hint test calls `wrapper.unmount()` itself before remounting.
- Most draft and error-count tests inline the same `mount` call instead of using the helpers.
