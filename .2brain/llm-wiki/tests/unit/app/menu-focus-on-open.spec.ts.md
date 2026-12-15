---
source: tests/unit/app/menu-focus-on-open.spec.ts
generated_at: 2026-12-14T12:12:09.636552+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/menu-focus-on-open.spec.ts

## Purpose
Unit test checking that the two app-bar menus, `AppNavMenu` and `AppLanguageSwitcher`, move focus onto their first item once the menu has finished opening. It also checks that a `v-list` that rendered no element (a text or comment node) is left alone. In that case the menu must not crash on a missing `querySelector`, because the list is found through its component instance's loosely typed `$el`.

## Key elements
- `ListKind` (`'element' | 'text'`): what the stubbed `v-list` renders. It is either a real `div` containing a `button[role=menuitem]`, or the bare string `'only text'`.
- `openMenu(component, props, list)`: the test helper.
  - It mounts the menu attached to a real `document.body` host and installs a Vue `errorHandler` that collects raised errors.
  - It stubs `VMenu` so that on mount it emits `update:modelValue` true. It then emits `afterEnter` on the next tick, after the list's ref is bound. This imitates the real `v-menu` transition ending.
  - It stubs `VList` with `inheritAttrs: false`, because a text root has nowhere to put the attributes the menu passes. It also stubs `AppNavIconButton`.
  - After two `nextTick`s it reads whether `document.activeElement` has `role="menuitem"`, unmounts, removes the host, and returns `{ errors, focused }`.
- `menus`: the two cases under test, with the props each needs. `AppNavMenu` gets `{ items: [], label: 'menu', icon: {} }`. `AppLanguageSwitcher` gets `{}`.
- `describe.each(menus)` with two tests per menu:
  - With an element list: no errors, and focus lands on the first item.
  - With a text list: no errors, and nothing is focused.

## Relationships
- Mounts `AppNavMenu.vue` and `AppLanguageSwitcher.vue` (from `@/app/components/`) with the shared `@/ui/vuetify` plugin.
- Mocks `vue-router`, `@/infrastructure/session.ts`, `@/infrastructure/locale-overrides.ts`, and `vue-i18n`. The `vue-i18n` mock keeps the original exports but overrides `useI18n` so that `t` returns the key.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file does not import or reference it directly.

## Notes
- Focus is asserted against the real `document.activeElement`, so the component is mounted with `attachTo` in the document. A detached mount would not report focus.
- The helper is promise-based (`.then` chains) rather than `async/await`. The floating `nextTick` inside the `VMenu` stub carries an eslint-disable comment.
