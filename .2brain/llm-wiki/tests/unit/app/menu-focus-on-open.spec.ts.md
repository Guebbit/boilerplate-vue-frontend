---
source: tests/unit/app/menu-focus-on-open.spec.ts
source_sha256: 30cf55acffaf36653667f0d4ebf2ccd6e622f44dc14181408baece78fd50bcc0
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-24T23:50:41.202604+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/menu-focus-on-open.spec.ts

## Purpose
Unit test verifying that the two app-bar menus, `AppNavMenu` and `AppLanguageSwitcher`, move focus onto their first item once the menu has finished opening. It also checks that a `v-list` that renders no element (a text or comment node) is left alone instead of crashing on a missing `querySelector`. The menus locate the list through its component instance's `$el`, which is loosely typed.

## Key elements
- `ListKind` (`'element' | 'text'`): what the stubbed `VList` renders. It is either a `div` containing a `button[role=menuitem]`, or the bare string `'only text'`.
- `openMenu(component, props, list)`: mounts the menu attached to `document.body`, opens it, and fires `afterEnter`. It waits two `nextTick`s, then unmounts and removes the host. It returns `{ errors, focused }`:
  - `errors` collects anything passed to the app `errorHandler`.
  - `focused` is true when `document.activeElement` has `role="menuitem"`.
- `VMenu` stub: on mount it emits `update:modelValue` with `true`. After a `nextTick` (so the list's ref is bound) it emits `afterEnter`. It renders the activator slot and the default slot.
- `VList` stub: sets `inheritAttrs: false` because a text root has nowhere to put the attributes the menu passes.
- `menus`: a table of `[name, component, props]` for `AppNavMenu` (`items: []`, `label`, `icon`) and `AppLanguageSwitcher` (no props).
- `describe.each(menus)` runs two cases per menu:
  - With an element list, there are no errors and focus lands on the menu item.
  - With a text list, there are no errors and nothing is focused.

## Relationships
- The graph lists `src/infrastructure/utils/logger.ts` as a neighbor, but this file does not import or reference it. Any link is indirect, through the components under test.
- The file mounts the two menu components with the real Vuetify plugin. It mocks `vue-router`, two infrastructure modules (`sessionCredential` returns `undefined`, `isDraftLanguage` returns `false`) and `vue-i18n` (`useI18n` returns an identity `t`), so the components mount in isolation.

## Notes
- `AppNavIconButton` is stubbed with `true`.
- The `nextTick` call in the `VMenu` stub is deliberately `void`-ed. The inline comment says it only rejects if its callback throws, and that callback cannot.
- Failures in the open path are caught through `config.errorHandler`, not thrown, so the tests assert `errors` is empty.
