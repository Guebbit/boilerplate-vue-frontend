---
source: tests/unit/app/language-switcher.spec.ts
source_sha256: f8e5b56d64452d8ce93d82f2444e58d4fda8faac432faa5ec10f277cc7d3b2a5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:26:45.543561+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/language-switcher.spec.ts

## Purpose
Unit tests for `AppLanguageSwitcher`, mounted on its own. The app-navigation spec only exercises it indirectly as a child of `AppNavigation`. These tests cover the component's own job: one menu item per supported language, the active one marked, and a pick re-entering the current route under the new locale, keeping params and query, instead of switching in place.

## Key elements
- **Mocks**
  - `vue-router`: `useRoute` returns a fixed route (`params: { id: '42' }`, `query: { tab: 'details' }`). `useRouter` returns `{ replace, push }` stubs.
  - The session module (`sessionCredential()`): returns an object whose `persistLocale` calls the `persistLocalePreference` spy.
  - The locale-overrides module (`isDraftLanguage`): reads a hoisted `drafts` set that tests fill to mark languages as drafts.
  - `vue-i18n`: `useI18n` is overridden so `t` returns `key|name=value|…`. This lets tests see the key and named arguments. `te` returns `false` and `locale` is `ref('en')`.
- **`mountSwitcher`**: mounts the component with the Vuetify plugin and a `VMenu` stub that renders the activator and default slots inline. Real `v-menu` teleports and renders lazily, so the options would not be in the DOM.
- **Test cases**
  - Renders a `role="menu"` with `language-option-en` and `language-option-it`.
  - Sets `aria-current="true"` only on the active (`en`) option.
  - Clicking `it` calls `persistLocale('it')` and `replace({ params: { id: '42', locale: 'it' }, query: { tab: 'details' } })`.
  - If `replace` rejects, it falls back to `push('/')` (Home).
  - The trigger button (`language-switcher`) shows `EN` and has `aria-label` `navigation.label-language-current|code=EN`.
  - A draft option shows a `language-draft-it` marker with text `navigation.label-draft-language` and `lang="en"`. Live options have no marker.
  - When the active language is a draft, the bar button shows `language-draft-cue` and the label `navigation.label-language-current-draft|code=EN`.
  - Choosing a draft language still calls `replace` but does not call `persistLocale`, so the choice is not saved on the account.

## Relationships
This file has no graph neighbors, so there are no tracked dependency links. In the file itself, the unit under test is the `AppLanguageSwitcher` component, and the Vuetify plugin is imported from `@/ui/vuetify`. The router, i18n, session and locale-overrides modules are replaced with mocks. The app-navigation spec appears only in comments, as the source of the `VMenu` stubbing approach.

## Notes
- `beforeEach` clears `drafts` and re-arms `replace` and `push` with `mockResolvedValue(undefined)`. The mock comments say a reset empties them, so the stubs must be set again each time.
- The async tests return promises (`.trigger('click').then(...)`) instead of using `async`/`await`. The fallback test uses `vi.waitFor` for the `push('/')` assertion.
- `persistLocalePreference` is not cleared in `beforeEach`. The "not saved" test relies on it having no calls at that point, which holds only if mock state is reset by config or by test order.
- Test IDs use `data-test` attributes.
