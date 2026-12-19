---
source: src/modules/locales/module.ts
generated_at: 2026-12-19T06:18:53.932343+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/module.ts

## Purpose
Module manifest for the `locales` domain (the translation admin surface). It default-exports an `AppModule` object that the kernel registry reads. The object declares the module's routes, navigation entry, response schemas, its own i18n dictionaries, and the two API calls used to load locale overrides. The module is the "author" side of the dynamic translation tier: it provides the screens where translators edit languages and messages. It depends on no other module and talks only to `/locales/*`.

## Key elements
- **Default export** (`satisfies AppModule`): the manifest. Its fields:
  - `name: 'locales'` and `loadingKeys: ['locales']`.
  - `routes`: imported from `./routes`.
  - `navigation`: a single entry, `LocalesList`. It uses the label `navigation.label-locales`, `plural: 2`, `order: 43`, the `admin` section and the `Languages` icon from `lucide-vue-next`.
  - `responseSchemas`: a lazy `import('./response-schemas')` that resolves to `localesResponseSchemas`.
  - `locales`: lazy loaders for `en` and `it`. Each lazily imports a per-language JSON dictionary and passes it through the registry's `dictionary` helper.
  - `localeOverrides`: `listLocales(timeoutMs)` and `getLocaleMessages(locale, app)`. They wrap the `@api` calls `listLocales` and `getLocaleMessages`. The second casts the generated open-object `messages` to `TranslationDictionaries`.
  - `devBlocks`: development-only documentation blocks. They are `undefined` when `import.meta.env.DEV` is false. The "Languages" block links to `docs/modules/locales.md` and to the `LocalesList`, `LocalesDictionary` and `NotesList` routes (the last with `routeOf: 'notes'`). It also has one `serverOnly` line.

## Relationships
- `src/modules/locales/routes.ts` supplies the `routes` array. The route names it defines include `LocalesList` and `LocalesDictionary`, which the navigation entry and `devBlocks` refer to.
- `src/modules/locales/tests/locale-overrides-source.spec.ts` is a neighbouring spec. It presumably covers the `localeOverrides` source this manifest provides, but its contents are not shown.
- `@/kernel/registry` provides the `AppModule` type and the `dictionary` helper.
- `@api` provides the `listLocales` and `getLocaleMessages` calls.
- According to the file's doc comment, the consumer of `localeOverrides` is `infrastructure/locale-overrides.ts`, which reads it at boot and on every locale switch.

## Notes
- The dictionary board is deliberately not a second menu item. It is reached from the languages board's own button. A second header item would promote a sub-view to a peer and shift every other module's header by one slot.
- Removing this module removes the screens and the overrides read. Languages already bundled keep rendering, because rendering never depended on it.
- `devBlocks` text is gated on `import.meta.env.DEV`. Vite folds the check to false in a build, so none of that text reaches production.
- The module's subdomain is `generic`. The server side holds the modelling effort.
