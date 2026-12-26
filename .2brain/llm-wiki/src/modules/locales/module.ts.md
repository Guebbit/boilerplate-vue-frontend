---
source: src/modules/locales/module.ts
source_sha256: 2a1dbcc1573f6f8eb3e9b7659b3da699d43da9a042d3cfa871dce9fdbbcca365
context_sha256: 3386318f101aacb3e2d909b8cf179bc1019089d6059ccc0d4042fa07f3e4eb37
generated_at: 2026-12-24T23:39:56.809745+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/module.ts

## Purpose
Module manifest for the `locales` domain (the translation admin surface). It declares the module's routes, navigation entry, dev-only help blocks, lazy response schemas, and locale loaders, using the `AppModule` shape that the kernel registry reads. It is the author side of the dynamic translation tier: the screens a translator edits through. It also supplies the two API calls that the consumer side (`src/infrastructure/locale-overrides.ts`) uses.

## Key elements
- **Default export** – an object that `satisfies AppModule`, with these fields:
  - `name: 'locales'` and `loadingKeys: ['locales']`.
  - `routes` – imported from `./routes`.
  - `devBlocks` – help blocks ("Languages") with links to routes (`LocalesList`, `LocalesDictionary`, `NotesList` via `routeOf: 'notes'`) and one `serverOnly` line. It is only populated when `import.meta.env.DEV` is true, and is `undefined` otherwise.
  - `navigation` – a single entry: `LocalesList`, label `navigation.label-locales`, `plural: 2`, `order: 43`, `section: 'admin'`, with the `Languages` icon from `lucide-vue-next`.
  - `responseSchemas` – lazily imports `./response-schemas` and returns `localesResponseSchemas`.
  - `locales` – lazy loaders for `en` and `it` from `./locales/*.json`, each wrapped with the registry's `dictionary` helper.
  - `localeOverrides` – `listLocales(timeoutMs)` calls the API's `listLocales` with `{ timeout }`. `getLocaleMessages(locale, app)` calls the API's `getLocaleMessages` with `{ app }` and casts `response.messages` to `TranslationDictionaries`.

## Relationships
- **`src/modules/locales/routes.ts`** – the default export is used directly as the module's `routes`. The route names `LocalesList` and `LocalesDictionary` are referenced by the navigation entry and the dev blocks.
- **`src/modules/locales/tests/locale-overrides-source.spec.ts`** – a test in the module's test folder. It is likely to exercise the `localeOverrides` source declared here, but the file content doesn't confirm that.
- **`@api`** – provides `listLocales` and `getLocaleMessages`.
- **`@/kernel/registry`** – provides the `AppModule` type and the `dictionary` helper.
- **`@/i18n`** – provides the `TranslationDictionaries` type.
- **`src/infrastructure/locale-overrides.ts`** – consumes `localeOverrides` at boot and on every locale switch.

## Notes
- The module depends on no other module and talks only to `/locales/*`.
- Removing the module removes the screens and the overrides read. Bundled languages keep rendering, because rendering never depended on it.
- There is one menu entry on purpose. The dictionary board is reached from the languages board's own button, so that other modules' header items don't shift.
- The cast on `messages` exists because the generated type is an open object, while the API serves a nested dictionary.
- The module's subdomain is `generic`. Its context map is in `docs/modules/locales.md`.
