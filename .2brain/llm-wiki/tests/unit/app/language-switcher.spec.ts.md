---
source: tests/unit/app/language-switcher.spec.ts
generated_at: 2026-12-19T04:38:06.548251+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/language-switcher.spec.ts

## Purpose
Unit spec that mounts `AppLanguageSwitcher` on its own. The app-navigation spec only covers it indirectly, as a child of `AppNavigation`. This file tests the component's own job. It renders one menu item per supported language and marks the active one. Picking a language re-enters the current route under the new locale, keeping the route's params and query, instead of switching in place.

## Key elements
- **Module mocks**
  - `vue-router`: `useRoute` returns a fixed route (`params: { id: '42' }`, `query: { tab: 'details' }`). `useRouter` returns `{ replace, push }` stubs.
  - `src/infrastructure/session.ts`: `sessionCredential()` returns an object whose `persistLocale` records the call in the `persistLocalePreference` spy.
  - `src/infrastructure/locale-overrides.ts`: `isDraftLanguage` reads a hoisted `drafts` set, so tests can mark languages as drafts.
  - `vue-i18n`: `useI18n` is replaced. `t` returns `key|name=value|…` so tests can see the arguments a message received. `te` always returns `false`, and `locale` is `ref('en')`.
- **`mountSwitcher()`**: mounts the component with the Vuetify plugin. `VMenu` is stubbed to a plain `div` that renders both the activator slot and the default slot. This puts the options in the DOM without opening the real menu, which teleports and renders lazily.
- **`beforeEach`**: clears `drafts` and makes `replace` and `push` resolve.
- **Test cases**
  - Renders a `role="menu"` with `language-option-en` and `language-option-it`.
  - Sets `aria-current="true"` only on the active locale's option.
  - Clicking `it` calls `persistLocale('it')` and `replace({ params: { id: '42', locale: 'it' }, query: { tab: 'details' } })`.
  - If `replace` rejects, it falls back to `push('/')`.
  - The trigger button (`language-switcher`) shows `EN`, with aria-label `navigation.label-language-current|code=EN`.
  - A draft language gets a `language-draft-<tag>` marker with the text `navigation.label-draft-language` and `lang="en"`. A live language gets no marker.
  - When the active language is a draft, the button shows `language-draft-cue` and uses the aria-label `navigation.label-language-current-draft|code=EN`.
  - Choosing a draft language still calls `replace`, but does not call `persistLocale`. The draft is previewed for the session only.

## Relationships
- Tests the `AppLanguageSwitcher` component (imported from `@/app/components/AppLanguageSwitcher.vue`), using the shared Vuetify instance from `@/ui/vuetify`.
- Mocks the router, the session credential, the locale overrides and vue-i18n, as listed above.
- Its `VMenu` stub follows the one the app-navigation spec uses, according to the file's comments.
- The dependency graph lists no neighbors.

## Notes
- `replace` and `push` are given their resolved values in `beforeEach`. A mock reset would otherwise empty them.
- Several assertions compare against raw i18n keys, such as `navigation.label-draft-language`. The `t` mock returns keys rather than translated text.
- Some tests return the promise chain from `trigger('click')` instead of using `async`/`await`. The fallback test also uses `vi.waitFor` to wait for the `push` call.
- `persistLocalePreference` is a plain `vi.fn()` that the tests never clear. The "not saved" draft test relies on no earlier test in the file having called it. The earlier test that does call it, the re-entry test, runs before it, so this depends on Vitest config such as `clearMocks`/`mockReset`, which isn't visible here.
