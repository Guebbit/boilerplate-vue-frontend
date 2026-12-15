---
source: src/modules/locales/tests/routes.spec.ts
source_sha256: 6e3c161d4dbce042ba30429a2518ac5add92d8ce3be30d3391a9a889fdac3fd3
context_sha256: 07cf95c197b1cc439f1a8de16e5cb8e3922f04bad35d752762ad1473d441fdcb
generated_at: 2026-12-14T10:48:31.748289+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/routes.spec.ts

## Purpose
A Vitest spec that pins the `meta.access` and `meta.can` permission declarations on every route in the locales module. It reads the module's raw route records directly, so it needs neither the locale prefix, a resolved router, nor the rest of the app. A route that silently loses `meta.access` would look the same as a public one, so the expected values are written out explicitly instead of derived. The router spec proves enforcement is *attached*. This spec proves the declarations are *there*.

## Key elements
- `byName(name)`: helper that finds a route record in the imported `routes` array by its `name`. It returns `undefined` if none matches.
- `describe('locales route access')` with a parameterised `it.each` over `[name, access, action, subject]`:
  - `LocalesList`, `LocalesDictionary` and `LocaleEntries` each expect `access: 'auth'` and `can: ['update', 'Locale']`.
  - `EntityTranslations` expects `access: 'auth'` and `can: ['read', 'Translation']`.
  - Each case checks that the route exists, that `meta.access` matches, and that `meta.can` equals `[action, subject]`.
- Completeness test: asserts that the sorted list of route names is exactly those four names. A new route therefore fails the spec until an access decision is made for it. The source comment notes that the delete-everything dictionary import is otherwise unguarded by any spec.

## Relationships
- Imports the default `routes` export from `src/modules/locales/routes.ts` (the only neighbor) and asserts against its `name` and `meta` fields. It uses `RouteRecordRaw` from `vue-router` only as a type.
- References a separate router spec, which covers whether enforcement is attached. This file does not touch it.

## Notes
- `EntityTranslations` deliberately uses a different permission key (`translations.read`) from the other three (`locales.update`). A translations-only role could reach the generic translations route without holding `locales.update`. The source says no shipped role has that shape, but the keys are kept separable.
- The `action ? [action, subject] : undefined` branch in the `can` assertion is never exercised, because every current case supplies an action.
- Adding or renaming a route in `routes.ts` requires updating both the `it.each` table and the hard-coded name list in the completeness test.
