---
source: tests/unit/app/language-switcher.spec.ts
generated_at: 2026-12-15T05:28:57.443357+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/language-switcher.spec.ts

## Purpose
Unit spec that mounts `AppLanguageSwitcher` directly, instead of only getting it indirectly as a child of `AppNavigation` in the app-navigation spec. It checks the component's own job. That job is one menu item per supported language, the active one marked, and a pick that re-enters the *current* route under the new locale (keeping params and query) rather than switching in place.

## Key elements
- **Module-level stubs**
  - `replace` and `push` stand in for the router's methods. Both are re-resolved in `beforeEach`.
  - `currentRoute` is `{ params: { id: '42' }, query: { tab: 'details' } }`.
  - `persistLocalePreference` is a spy behind the mocked credential's `persistLocale`.
  - `drafts` is a hoisted `Set` that backs the mocked `isDraftLanguage`.
- **Mocks**
  - The locale-overrides module (`infrastructure/locale-overrides.ts`) exposes `isDraftLanguage`.
  - `vue-router` provides `useRoute` and `useRouter`.
  - The session module (`infrastructure/session.ts`) provides `sessionCredential()`, which returns only `persistLocale`.
  - `vue-i18n` keeps the real module but overrides `useI18n`. Its `t` returns `key|name=value|...` so tests can see the arguments. `te` returns false and `locale` is `ref('en')`.
- **`mountSwitcher()`**
  - Mounts the component with the Vuetify plugin.
  - Replaces `VMenu` with a plain stub that renders the activator and default slots inline. The menu's teleported, lazily rendered content is then in the DOM without opening it.
- **Test cases**
  - One option per language, inside a `[role="menu"]`: `language-option-en` and `language-option-it`.
  - The active locale's option has `aria-current="true"`. Other options have no `aria-current`.
  - Clicking `it` calls `persistLocale('it')`. It then calls `replace({ params: { id: '42', locale: 'it' }, query: { tab: 'details' } })`.
  - If `replace` rejects, the component calls `push('/')`, which is the fall-back to Home.
  - The trigger `language-switcher` shows `EN` and has `aria-label` `navigation.label-language-current|code=EN`.
  - A draft language gets a `language-draft-it` marker with the text `navigation.label-draft-language` and `lang="en"`. A live language gets no marker.
  - When the active language is a draft, the trigger shows `language-draft-cue` and uses the label `navigation.label-language-current-draft|code=EN`.
  - Choosing a draft language still calls `replace` but does not call `persistLocale`. The preview lasts for the session and is not saved on the account.

## Relationships
No graph neighbors are listed, so no dependency-graph relationships are recorded for this file. By its own imports, it exercises the `AppLanguageSwitcher` component and the shared Vuetify plugin. It also mocks the locale-overrides and session modules, plus `vue-router` and `vue-i18n`. Its header says the `VMenu` stub follows the one in the app-navigation spec.

## Notes
- `persistLocalePreference` is never reset in `beforeEach`. The `not.toHaveBeenCalled()` assertion in the draft test only holds if no earlier test's call is still recorded. That depends on the Vitest mock-reset config, which this file doesn't show.
- The "draft" tests rely on `drafts.add(...)` being called before mounting. `drafts` is cleared in `beforeEach`.
- Several tests return the promise chain rather than using `async`/`await`. The Home fallback test uses `vi.waitFor` because it is asserted after the failed navigation settles.
