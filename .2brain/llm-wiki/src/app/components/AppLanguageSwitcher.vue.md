---
source: src/app/components/AppLanguageSwitcher.vue
source_sha256: e97f55165a9f26f840958c3f6fdc7673d96b09e07362916724ac932c4fa57a19
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:00:58.918336+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppLanguageSwitcher.vue

## Purpose
App-bar language-switcher menu. It shows a button with the current locale code (e.g. "EN") that opens a dropdown listing the available languages. Switching logic and choice labels live in `use-language-switch.ts`, which the phone drawer also uses, so both surfaces offer the same choices.

## Key elements
- **`useI18n()` → `t`**: translates the labels this component owns (`navigation.label-language`, `navigation.label-language-current`, `navigation.label-language-current-draft`, `navigation.label-draft-language`).
- **`useLanguageSwitch()`**: supplies `languages`, `locale`, `choiceLabel`, `isDraft` and `switchLanguage`.
- **`menuOpen`** (ref): mirrors `v-menu`'s open state through `v-model`.
- **`listElement`** (ref): template ref to the `v-list`. Its `$el` is queried for the first `[role="menuitem"]`.
- **`focusFirstItemOnOpen`**: runs on the menu's `@after-enter`. If the menu is open and focus is not already inside the list, it focuses the first menu item. This follows the WAI-ARIA APG menu-button pattern.
- **Template**:
  - Activator `v-btn`: hidden below the `sm` breakpoint (`hidden … sm:inline-flex`). It shows a `Languages` icon, the uppercase locale code, and a draft marker when the current locale is a draft.
  - `v-list` (`role="menu"`): one `v-list-item` (`role="menuitem"`) per locale. Each item has its own `lang`, `:active` and `aria-current` for the current locale, a `Check` icon when selected, and a click handler calling `switchLanguage(sLocale)`.
- **`data-test` hooks**: `language-switcher`, `language-draft-cue`, `language-option-<locale>`, `language-draft-<locale>`.

## Relationships
- This file has no graph neighbors, so no other tracked file is recorded as depending on it or being depended on by it.
- It uses external libraries only: `vue-i18n`, `lucide-vue-next` icons and Vuetify components (`v-menu`, `v-btn`, `v-list`, `v-list-item`).

## Notes
- **Accessible name**: the button's `aria-label` includes the visible locale code, to satisfy WCAG 2.5.3 (Label in Name). A separate "current-draft" label is used when the locale is a draft.
- **Draft markers**: the activator's marker uses the viewer's language. In the list, each item is labelled in its own language (`:lang="sLocale"`), while its draft marker carries `:lang="locale"` (WCAG 3.1.2).
- **Roles**: the list is a menu of actions, not a listbox. Selecting an item switches the language and closes the menu.
- **Focus guard**: `focusFirstItemOnOpen` checks `menuOpen` first, so it does nothing if the menu has already closed by the time `after-enter` fires. `menuOpen` exists for this purpose.
- **Duplicated logic**: the focus-on-open fallback is a copy of one in a sibling nav menu component. The two menus share no component, so the logic is duplicated.
