---
source: tests/unit/app/menu-focus-on-open.spec.ts
generated_at: 2026-12-14T08:57:57.125101+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/menu-focus-on-open.spec.ts

## Purpose
Vitest spec verifying that the two app-bar menus, `AppNavMenu` and `AppLanguageSwitcher`, move focus onto their first item once the menu has finished opening. It also checks that a `v-list` that rendered no element (a bare text node) is left alone, so a missing `querySelector` on the component instance's loosely typed `$el` does not crash the open.

## Key elements
- `openMenu(component, props, list)`: mounts a menu attached to a real `document.body` host. It collects errors through a Vue `errorHandler` and opens the menu by firing `afterEnter`. After two `nextTick`s it returns `{ errors, focused }`, where `focused` means `document.activeElement` has `role="menuitem"`. It unmounts the wrapper and removes the host before returning.
- `ListKind` (`'element' | 'text'`): selects what the stubbed `VList` renders, either a `div` containing a `button[role=menuitem]` or the plain string `'only text'`.
- `VMenu` stub: on mount it emits `update:modelValue` with `true`, then emits `afterEnter` in a `nextTick`, which runs after the list ref is bound. It renders the activator and default slots.
- `VList` stub: sets `inheritAttrs: false` because a text root cannot take the attributes the menu passes.
- `menus`: the table of `[name, component, props]` cases. `AppNavMenu` gets `{ items: [], label: 'menu', icon: {} }`. `AppLanguageSwitcher` gets `{}`.
- `describe.each(menus)` runs two tests per menu:
  - With an element list: no errors, and focus lands on the menu item.
  - With a text list: no errors, and nothing is focused.

## Relationships
- `src/infrastructure/utils/logger.ts` is not imported or referenced in this file. The graph link appears to be indirect, through the components under test, and nothing here exercises it.
- Otherwise the file depends on the components under test (`AppNavMenu.vue`, `AppLanguageSwitcher.vue`) and the shared `@/ui/vuetify` plugin. It mocks `vue-router`, the session and locale-override infrastructure modules, and `vue-i18n`'s `useI18n`.

## Notes
- `AppNavIconButton` is stubbed with `true`.
- `useI18n` is overridden so `t` returns the key, `te` returns false and `locale` is `ref('en')`. The rest of `vue-i18n` is kept via `importOriginal`.
- Tests return promises instead of using `async`/`await`. The `no-floating-promises` lint rule is suppressed inline on the `nextTick` call in the `VMenu` stub.
