---
source: src/modules/users/tests/figure-labels-i18n.spec.ts
source_sha256: 3a9fe9ab6f0edea14f2584091f5ae48ac99848e0dde896bf4ae07140affd7758
context_sha256: 9d36eacb5a5a54513969045c3d1f9f3b24745a6b44e04ffd94683fef3a8417f1
generated_at: 2026-12-14T11:14:32.683699+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/figure-labels-i18n.spec.ts

## Purpose
A Vitest spec that guards the admin overview's `users` figure labels. Each total that `users` adds to the admin overview needs a `figure.users.*` i18n label in both `en` and `it`. Without one, `AdminOverviewTab.vue` falls back to showing the raw key. The key under test is the backend's `users.total`.

## Key elements
- `setLocale(locale)`: calls `loadLocale(locale)`, then awaits `nextTick()`, so the locale is active and reactivity has settled.
- `describe('users overview figure labels')`: the single test suite.
  - `beforeAll`: calls `wireModulesIntoCore()`, then sets the locale to `en`.
  - `afterEach`: resets the locale to `en`.
  - `it.each(['en', 'it'])`: switches to each locale and asserts `i18n.global.te('figure.users.total', locale)` is `true`.

## Relationships
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which the suite calls once in `beforeAll`. The spec uses it to set up the module wiring before it checks the real i18n instance. This file doesn't show what the helper does internally.
- `@/i18n`: supplies `loadLocale` and the real `i18n` instance.

## Notes
- The check uses `te(key, locale)`, which looks the key up in the named locale only. A plain translation lookup would pass on a missing Italian label, because the fallback locale `en` would answer for it.
- The suite runs against the real i18n instance, not a mock.
- Only `figure.users.total` is checked. A new total needs its own key added to the test.
