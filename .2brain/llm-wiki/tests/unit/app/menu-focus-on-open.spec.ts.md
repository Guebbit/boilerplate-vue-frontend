---
source: tests/unit/app/menu-focus-on-open.spec.ts
generated_at: 2026-12-19T06:33:55.162373+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/menu-focus-on-open.spec.ts

## Purpose
Unit test verifying that the two app-bar menus (`AppNavMenu`, `AppLanguageSwitcher`) move focus onto their first item once the menu has finished opening. It also verifies that a list that rendered no element (for example a text node) is left alone instead of crashing the open on a missing `querySelector`. The menus locate the list through its component instance's loosely typed `$el`.

## Key elements
- `ListKind` (`'element' | 'text'`): what the stubbed `v-list` renders. Either a div containing a `role="menuitem"` button, or a bare text string.
- `openMenu(component, props, list)`: helper that does the following.
  - Mounts the menu attached to a real `document.body` host.
  - Stubs `VMenu` so that on mount it emits `update:modelValue` true and then, after `nextTick`, `afterEnter`. This imitates the real transition ending.
  - Stubs `VList` with `inheritAttrs: false`, because a text root cannot take attributes.
  - Stubs `AppNavIconButton`.
  - Collects errors through the app `errorHandler`.
  - After two `nextTick`s, reads whether `document.activeElement` has `role="menuitem"`, then unmounts and removes the host.
  - Resolves `{ errors, focused }`.
- `menus`: table of `[name, component, props]` for `AppNavMenu` (`items: []`, `label`, `icon`) and `AppLanguageSwitcher` (no props).
- `describe.each(menus)` runs two cases per menu:
  - With an element list, there are no errors and focus is on the first item.
  - With a text list, there are no errors and nothing is focused.
- Module mocks: `vue-router` (`useRoute`, `useRouter`), `src/infrastructure/session.ts` (`sessionCredential`), `src/infrastructure/locale-overrides.ts` (`isDraftLanguage`), and `vue-i18n` (`useI18n` returns the key as the translation, with `locale` set to `'en'`).

## Relationships
- Mounts the `AppNavMenu.vue` and `AppLanguageSwitcher.vue` components (under `@/app/components/`), with the real `@/ui/vuetify` plugin installed.
- The graph lists `src/infrastructure/utils/logger.ts` as a neighbor. This file does not import or mock it. Any link is indirect, through the components under test.

## Notes
- Tests are promise-chained, not `async`/`await`. Each returns the promise from `openMenu`.
- The `nextTick` that fires `afterEnter` carries an eslint-disable for `no-floating-promises`, with a justification comment in the source.
- `focused` is true only when the active element has `role="menuitem"`. In the text case that means focus was never moved.
