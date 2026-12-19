---
source: tests/unit/app/menu-focus-on-open.spec.ts
source_sha256: 30cf55acffaf36653667f0d4ebf2ccd6e622f44dc14181408baece78fd50bcc0
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-19T04:38:28.839238+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/menu-focus-on-open.spec.ts

## Purpose
Unit test verifying that the two app-bar menus, `AppNavMenu` and `AppLanguageSwitcher`, move focus onto their first item once the menu has finished opening. It also checks that when the list renders no element (a text or comment node), the menu leaves it alone and raises no error, instead of crashing on a missing `querySelector`. The menus locate the list via its component instance's loosely typed `$el`.

## Key elements
- `ListKind` (`'element' | 'text'`): what the stubbed `v-list` renders. It is either a div containing a `role="menuitem"` button, or a bare text string.
- `openMenu(component, props, list)`: the test helper.
  - Mounts the menu attached to a real `document.body` host.
  - Collects errors through a Vue `config.errorHandler`.
  - Stubs `AppNavIconButton`, `VMenu` and `VList`.
  - The `VMenu` stub emits `update:modelValue` (true) on mount, then `afterEnter` on the next tick, imitating the real transition end.
  - The `VList` stub sets `inheritAttrs: false`, because a text root cannot take attributes.
  - After two `nextTick`s, it unmounts and removes the host. It returns `{ errors, focused }`, where `focused` is true if `document.activeElement` has `role="menuitem"`.
- `menus`: the table of cases. `AppNavMenu` gets props `{ items: [], label, icon }`, and `AppLanguageSwitcher` gets none.
- `describe.each(menus)` with two tests per menu:
  - With an element list, there are no errors and focus lands on the first item.
  - With a text list, there are no errors and nothing is focused.

## Relationships
- The test mounts `AppNavMenu` and `AppLanguageSwitcher` (the components under test) and installs the app's Vuetify plugin. It also mocks `vue-router`, the session and locale-override modules, and `vue-i18n` (`useI18n`, with `t` returning the key), to isolate the menus from routing, session, locale and i18n.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but the test does not import or reference it directly.

## Notes
- Tests return promises (`.then` chains) rather than using `async`/`await`.
- The `afterEnter` emit is deferred with `nextTick` so the list's ref is bound first. The file disables a lint rule on that line, noting that `nextTick` only rejects if its callback throws.
