---
source: tests/unit/app/language-switcher.spec.ts
generated_at: 2026-12-14T08:57:15.779401+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/language-switcher.spec.ts

## Purpose
Unit tests for `AppLanguageSwitcher` mounted on its own. The app-navigation spec only exercises it indirectly as a child of `AppNavigation`. This spec covers the component's own job:
- one menu item per supported language;
- the active one marked;
- picking one re-enters the current route under the new locale, keeping params and query, instead of switching in place.

## Key elements
- **Module mocks**:
  - `vue-router`: `useRoute` returns a fixed route (`params: { id: '42' }`, `query: { tab: 'details' }`), and `useRouter` returns the `replace` and `push` stubs.
  - `src/infrastructure/session.ts` (imported as `@/infrastructure/session.ts`): `sessionCredential()` returns an object whose `persistLocale` calls the `persistLocalePreference` spy.
  - `src/infrastructure/locale-overrides.ts` (imported as `@/infrastructure/locale-overrides.ts`): `isDraftLanguage` reads a hoisted `drafts` set.
  - `vue-i18n`: `useI18n` is mocked with `locale` fixed at `'en'`. `t` returns the key plus `name=value` pairs for its named args, so tests can see what the message received.
- **`mountSwitcher()`**: mounts the component with the Vuetify plugin and stubs `VMenu` as a plain div that renders both the activator and default slots. The options are therefore in the DOM without opening a real menu.
- **`beforeEach`**: clears `drafts` and re-arms `replace` and `push` to resolve, since a reset empties them.
- **Test cases**:
  - Renders a `[role="menu"]` with `language-option-en` and `language-option-it`.
  - Sets `aria-current="true"` only on the active locale's option.
  - Clicking `it` calls `persistLocale('it')` and `replace({ params: { id: '42', locale: 'it' }, query: { tab: 'details' } })`.
  - If `replace` rejects, falls back to `push('/')`.
  - The trigger button shows `EN` and has aria-label `navigation.label-language-current|code=EN`.
  - A draft option gets a `language-draft-it` marker with text `navigation.label-draft-language` and `lang="en"`. A live option gets no marker.
  - While the active language is a draft, the bar button shows `language-draft-cue` and uses the `label-language-current-draft` aria-label.
  - Choosing a draft language still calls `replace`, but does not call `persistLocale`.

## Relationships
This file has no graph neighbors. It is a standalone spec that tests the `AppLanguageSwitcher` component through its mocks and the shared Vuetify plugin, and shares its `VMenu` stubbing approach with the app-navigation spec.

## Notes
- `persistLocalePreference` is never reset in `beforeEach`. The file doesn't show whether call history is cleared between tests (e.g. by Vitest config), which matters for the `not.toHaveBeenCalled` assertion in the draft-preview test.
- Because `drafts` is mutated per test, each test adds the languages it needs and relies on `beforeEach` to clear them.
- Failure-path assertions use `vi.waitFor`, since the `push('/')` fallback runs after the rejected `replace` promise settles.
