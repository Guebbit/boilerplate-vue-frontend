---
source: tests/unit/app/language-switcher.spec.ts
source_sha256: f8e5b56d64452d8ce93d82f2444e58d4fda8faac432faa5ec10f277cc7d3b2a5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:11:10.453104+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/language-switcher.spec.ts

## Purpose
Unit tests that mount `AppLanguageSwitcher` directly. The app-navigation spec only exercises it indirectly as a child of `AppNavigation`. These tests cover the component's own job. It renders one menu item per supported language and marks the active one. Picking a language re-enters the current route under the new locale, keeping params and query, instead of switching in place.

## Key elements
- **Module mocks**
  - `vue-router`: `useRoute` returns a fixed route (`params: { id: '42' }`, `query: { tab: 'details' }`). `useRouter` returns the stubbed `replace` and `push`.
  - The session module (`src/infrastructure/session.ts`): `sessionCredential()` returns an object whose `persistLocale` calls the `persistLocalePreference` spy.
  - The locale-overrides module (`src/infrastructure/locale-overrides.ts`): `isDraftLanguage` reads the hoisted `drafts` set.
  - `vue-i18n`: `useI18n` returns a `t` that outputs `key|name=value…`, so tests can see the arguments each message got. It also returns `te: () => false` and `locale` fixed at `'en'`.
- **`mountSwitcher()`**: mounts the component with the Vuetify plugin and a `VMenu` stub that renders the activator and default slots inline. The real `v-menu` teleports and renders lazily, so the options would otherwise not be in the DOM.
- **`beforeEach`**: clears `drafts` and makes `replace` and `push` resolve.
- **Test cases**
  - Renders a `role="menu"` with `language-option-en` and `language-option-it`.
  - Sets `aria-current="true"` on the active locale's option only.
  - Clicking `it` persists `'it'` and calls `replace({ params: { id: '42', locale: 'it' }, query: { tab: 'details' } })`.
  - When `replace` rejects, it falls back to `push('/')`.
  - The trigger button shows `EN`, with aria-label `navigation.label-language-current|code=EN`.
  - A draft option gets a `language-draft-<tag>` marker. The marker text is `navigation.label-draft-language` and it has `lang="en"`. Live options get no marker.
  - When the active language is a draft, the bar button shows `language-draft-cue`. Its aria-label becomes `navigation.label-language-current-draft|code=EN`.
  - Choosing a draft language calls `replace` but does not call `persistLocale`, so the choice is not saved on the account.

## Relationships
No dependency-graph neighbors. The file is self-contained within the dependency graph. Its header comment says it stubs `VMenu` the same way the app-navigation spec does.

## Notes
- `persistLocalePreference` is never reset in `beforeEach`. The "draft is not saved" test asserts `not.toHaveBeenCalled()`, and the earlier persist test calls it with `'it'`. That test only passes if mock state is cleared between tests, for example by a vitest config such as `clearMocks` or `mockReset`. This file does not set it up.
- The doc comments on `replace` and `push` say their answers are set in `beforeEach` "since a reset empties it". That suggests a global mock reset.
- The fallback test waits with `vi.waitFor`, because the `push('/')` fallback happens asynchronously after the failed `replace`.
