---
source: tests/unit/ui/translation-tabs.spec.ts
source_sha256: 54646bde2ceebb2f41281190f69485372fafeda85848568d7c5c7096102dcd1f
context_sha256: 488960c50e69d6683ab7592564204292e305a0b4b1de2096accda50767224f39
generated_at: 2026-12-14T09:30:00.013966+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/translation-tabs.spec.ts

## Purpose
Vitest unit spec for `TranslationTabs.vue` (`src/ui/organisms/TranslationTabs.vue`) that guards its accessibility shape. A `role="tab"` can't host a focusable child (`nested-interactive`), and a `<button>` sibling inside `role="tablist"` violates `aria-required-children`. The component avoids both by keeping the remove button outside `<v-tabs>`. This spec catches regressions quickly and without a cluster, unlike the e2e sweep that first found the problem.

## Key elements
- `LOCALES` — two LTR locales (`en` English, `it` Italiano) used by most cases.
- `WITH_DRAFT` — `LOCALES` plus a draft `fr` (Français, `active: false`).
- `mountTabs(activeTab)` — mounts with `openTags: ['en','it']`, `fallbackTag: 'en'`, Vuetify and i18n plugins, attached to `document.body`.
- `mountOn(modelValue)` — same, but with `WITH_DRAFT` and `openTags: ['en','fr']`.
- `auditTablist(root)` — runs `axeViolations` limited to the `nested-interactive` and `aria-required-children` rules.
- `beforeAll(() => loadLocale('en'))` — loads the English messages before any case runs.
- Test groups:
  - **Tablist shape** — axe finds no violations. The remove button (`[data-test=translation-tab-remove]`) sits outside `[role=tablist]` and has `aria-label` "Remove Italiano".
  - **Remove control** — hidden when the fallback tab is active. Emits `remove` with `['it']` when clicked on the active non-fallback tab.
  - **Tab/panel link** — each tab gets `id="translation-tab-it"` and `aria-controls="translation-panel-it"`.
  - **Draft language** — an open draft tab shows its native name and a `translation-tab-draft-fr` marker, and `en` gets none. A `translation-draft-hint` appears only while the draft is active. The axe audit still passes.
  - **Error count** — with `errorCounts: { en: 0, it: 2 }`, only the `it` tab has a `translation-tab-error-badge`, and it shows "2".

## Relationships
- Imports `axeViolations` from `tests/support/unit/axe.ts` and uses it to run the axe-core audit against the mounted DOM.

## Notes
- Mounting uses `attachTo: document.body` because the axe rules only fire against a real layout tree, not a detached fragment.
- `wrapper.element` is cast to `Element` because of TypeScript-ESLint's unresolved `.vue` type limitation.
- The module-level `wrapper` is described as auto-unmounted after each case. That cleanup isn't in this file, so it presumably comes from shared test setup. One case also calls `wrapper.unmount()` itself before remounting.
- Several draft and error-count cases inline the `mount(...)` call instead of using the helpers.
- Besides the axe helper, the spec also imports `@/ui/vuetify`, `@/i18n` (`i18n`, `loadLocale`) and the component under test.
