---
source: tests/unit/app/menu-focus-on-open.spec.ts
generated_at: 2026-12-15T05:29:20.676260+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/menu-focus-on-open.spec.ts

## Purpose
Unit test checking that the two app-bar menus, `AppNavMenu` and `AppLanguageSwitcher`, move focus onto their first menu item once the menu has finished opening. It also checks the defensive case where `v-list` renders no element, such as a bare text node. In that case the menu must leave the list alone and not raise an error, even though the list's `$el` is loosely typed and has no `querySelector`.

## Key elements
- `openMenu(component, props, list)` is the helper that drives each case. It mounts the component attached to a real `document.body` host and installs an `errorHandler` that collects errors. It stubs `VMenu` and `VList`, waits two `nextTick`s, then reads whether `document.activeElement` has `role="menuitem"`. It unmounts and removes the host, then returns `{ errors, focused }`.
- `ListKind` (`'element' | 'text'`) selects what the stubbed `VList` renders: a `div` containing a `button[role=menuitem]`, or the plain string `'only text'`.
- Stubbed `VMenu` emits `update:modelValue` with `true` on mount, then emits `afterEnter` on `nextTick`. This imitates the real `v-menu` after its transition ends and happens after the list's ref is bound.
- Stubbed `VList` sets `inheritAttrs: false`, because a text root has nowhere to put the attributes the menu passes.
- `menus` is the table of `[name, component, props]` entries. `AppNavMenu` gets `{ items: [], label: 'menu', icon: {} }` and `AppLanguageSwitcher` gets `{}`.
- `describe.each(menus)` runs two tests per menu:
  - With an element list, there are no errors and focus lands on the menu item.
  - With a text list, there are no errors and nothing is focused.

## Relationships
- The only graph neighbor is `src/infrastructure/utils/logger.ts`. This file does not import or mock it, so any link comes from the components under test.
- Besides the two components under test, it also imports the `@/ui/vuetify` plugin. It mocks `vue-router`, `@/infrastructure/session.ts`, `@/infrastructure/locale-overrides.ts` and `vue-i18n`. None of these are graph neighbors.

## Notes
- The stubbed `AppNavIconButton` is `true`, so it renders as an auto-generated stub.
- `vue-i18n`'s `useI18n` is mocked so that `t` returns the key, `te` returns `false`, and `locale` is `ref('en')`. The rest of the module is kept.
- The `nextTick` call in the `VMenu` stub carries an ESLint disable comment for `no-floating-promises`. The comment says `nextTick` only rejects if its callback throws, and that callback cannot.
