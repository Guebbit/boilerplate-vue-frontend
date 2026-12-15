---
source: src/app/components/AppLanguageSwitcher.vue
source_sha256: e97f55165a9f26f840958c3f6fdc7673d96b09e07362916724ac932c4fa57a19
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:48:51.286686+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppLanguageSwitcher.vue

## Purpose
App-bar language-switcher menu. It shows the current language as a button (globe icon plus the upper-cased locale code) and opens a dropdown listing the available languages. The switching logic and the choice labels live in `use-language-switch.ts`, which the phone drawer also uses for the same choices. This component only renders the menu.

## Key elements
- **`useI18n()` → `t`**: translates the labels this component owns (`navigation.label-language`, `navigation.label-language-current`, `navigation.label-language-current-draft`, `navigation.label-draft-language`).
- **`useLanguageSwitch()`**: supplies `languages`, `locale`, `choiceLabel`, `isDraft` and `switchLanguage`.
- **`menuOpen`**: a ref bound to `v-menu` with `v-model`. It tracks whether the menu is open.
- **`listElement`**: a template ref to the `v-list`, used to find the first menu item.
- **`focusFirstItemOnOpen`**: runs on `v-menu`'s `@after-enter`. Following the WAI-ARIA APG menu-button pattern, it focuses the first `[role="menuitem"]` after opening. It does nothing if the menu is no longer open, if the list's `$el` is not an `HTMLElement`, or if focus is already inside the list.
- **Activator `v-btn`** (`data-test="language-switcher"`):
  - It is hidden below the `sm` breakpoint (`hidden … sm:inline-flex`).
  - Its `aria-label` contains the visible code. It uses the draft variant of the label when `isDraft(locale)` is true.
  - When the current locale is a draft, it shows a draft cue (`data-test="language-draft-cue"`).
- **`v-list` (`role="menu"`)**: one `v-list-item` (`role="menuitem"`) per language.
  - Each item has `:lang` set to its locale.
  - The active item gets `active` and `aria-current="true"`, plus a `Check` icon.
  - Clicking an item calls `switchLanguage(sLocale)`.
  - Items show `choiceLabel(sLocale)` and, for draft locales, a draft marker.
  - Each item has `data-test="language-option-<locale>"`, and each draft marker has `data-test="language-draft-<locale>"`.

## Relationships
No graph neighbors are listed for this file. In the file's own imports, it uses `vue-i18n` for its labels, `lucide-vue-next` for the `Languages` and `Check` icons, and Vuetify components (`v-menu`, `v-btn`, `v-list`, `v-list-item`). It also imports a language-switch composable that provides all language state and the switch action.

## Notes
- The menu is deliberately a `role="menu"` of actions, not a listbox. Choosing an item switches the language and closes the menu.
- The accessible name of the button includes its visible text (WCAG 2.5.3), so voice-control users can say what they see.
- Each item carries its own `lang` (the item is in its own language). The draft marker uses the viewer's current `locale` as its `lang` (WCAG 3.1.2).
- The comments say the menu-open guard and the focus fallback are duplicated in another nav menu component by design, because the two menus share no component to host one implementation.
