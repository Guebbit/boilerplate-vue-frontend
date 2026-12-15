---
source: src/modules/locales/module.ts
generated_at: 2026-12-14T10:44:21.137669+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/module.ts

## Purpose
Module manifest for the `locales` domain (translation admin). It declares the module's routes, navigation entry, response-schema loader, bundled locale loaders, and the two API calls the locale-overrides infrastructure uses, all in the `AppModule` shape the kernel registry reads. It is the author side of the dynamic translation tier: the screens a translator edits through.

## Key elements
- **Default export** (`satisfies AppModule`): the manifest object, with these fields:
  - `name: 'locales'` and `loadingKeys: ['locales']`.
  - `routes`: imported from `./routes`.
  - `navigation`: a single `LocalesList` entry (label `navigation.label-locales`, `plural: 2`, `order: 43`, `section: 'admin'`, `Languages` icon from `lucide-vue-next`).
  - `responseSchemas`: lazy import of `localesResponseSchemas` from `./response-schemas`.
  - `locales`: lazy loaders for the `en` and `it` dictionaries, wrapped with the registry's `dictionary` helper.
  - `localeOverrides`: `listLocales(timeoutMs)` and `getLocaleMessages(locale, app)`, thin wrappers over the `@api` calls of the same names.
  - `devBlocks`: development-only "Languages" help block, with lines linking to `LocalesList`, `LocalesDictionary` and `NotesList` (via `routeOf: 'notes'`), plus a `serverOnly` line. It is `undefined` outside `import.meta.env.DEV`.

## Relationships
- **`src/modules/locales/routes.ts`**: the route table is imported and passed through as `routes`. It defines the `LocalesList` and `LocalesDictionary` routes that the navigation entry and dev block refer to.
- **`src/modules/locales/tests/locale-overrides-source.spec.ts`**: a spec in the module's `tests/` folder. Judging by its name, it covers the `localeOverrides` source, but its contents are not visible here.

## Notes
- The module has no dependencies on other modules and only talks to `/locales/*`. Removing it removes the screens and the overrides read. Languages already bundled keep rendering.
- The consumer of `localeOverrides` is `infrastructure/locale-overrides.ts`, which reads it at boot and on every locale switch.
- There is only one menu entry on purpose. The dictionary board is reached from the languages board's own button, so that other modules' header positions don't shift.
- `getLocaleMessages` casts `response.messages` to `TranslationDictionaries`, because the generated type is an open object while the API serves a nested dictionary.
- `listLocales` passes the timeout through as `{ timeout: timeoutMs }`.
- Only `en` and `it` are bundled. Other languages come from the server through the overrides path.
- Context map: `docs/modules/locales.md`. Subdomain: `generic`.
