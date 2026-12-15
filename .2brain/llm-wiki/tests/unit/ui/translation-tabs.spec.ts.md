---
source: tests/unit/ui/translation-tabs.spec.ts
generated_at: 2026-12-14T12:46:19.920961+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/translation-tabs.spec.ts

## Purpose
Vitest unit spec guarding the accessibility shape and behavior of `TranslationTabs.vue`. A `role="tab"` can't host a focusable child (`nested-interactive`), and a `<button>` sibling inside `role="tablist"` breaks `aria-required-children`. The component keeps the remove button outside `<v-tabs>` to satisfy both, and this spec catches a regression into either shape. It runs in under a second with no cluster, unlike the e2e sweep that first found the problem.

## Key elements
- `LOCALES`: two left-to-right locales (`en` English, `it` Italiano). `WITH_DRAFT` adds `fr` Français with `active: false`.
- `mountTabs(activeTab)`: mounts `TranslationTabs` with `openTags: ['en','it']`, `fallbackTag: 'en'`, the Vuetify and i18n plugins, and `attachTo: document.body`.
- `mountOn(modelValue)`: the same, but on `WITH_DRAFT` with `openTags: ['en','fr']`.
- `auditTablist(root)`: runs axe restricted to the `nested-interactive` and `aria-required-children` rules.
- `wrapper`: a shared `VueWrapper`. The comment says it is auto-unmounted after each case, but no cleanup hook (such as `afterEach`) appears in this file.
- `beforeAll(() => loadLocale('en'))`: loads the English messages.
- Test groups:
  - **Tablist shape**: axe reports no violations. The remove button (`[data-test=translation-tab-remove]`) sits outside `[role=tablist]` and has `aria-label` "Remove Italiano".
  - **Remove control**: hidden while the fallback tab is active. It emits `remove` with `['it']` when clicked on the active `it` tab.
  - **Tab/panel link**: each tab has an `id` of `translation-tab-it` and `aria-controls` of `translation-panel-it`, for a caller to pair with its panel.
  - **Draft language**: an open draft tab shows its native name and a `translation-tab-draft-fr` marker, and non-draft tabs have no marker. A `translation-draft-hint` containing "Draft" appears only when the draft tab is active. The axe audit still passes with a draft tab.
  - **Error count**: `errorCounts: { en: 0, it: 2 }` renders one `translation-tab-error-badge`, on the `it` tab and showing "2". The `en` tab has none.

## Relationships
- Imports `axeViolations` from `tests/support/unit/axe.ts`, which runs axe against a DOM element. `auditTablist` passes it the rule restriction.

## Notes
- The component must be attached to `document.body`. The axe rules only fire against a real layout tree, not a detached fragment.
- `wrapper.element` is cast to `Element` because `.vue` SFC types are unresolved by TypeScript-ESLint.
- Selectors rely on `data-test` attributes. Some use quotes (`"..."`) and some don't.
- The draft-hint test calls `wrapper.unmount()` itself before remounting.
