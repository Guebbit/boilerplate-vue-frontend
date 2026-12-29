---
source: src/modules/personal-tokens/module.ts
source_sha256: 73e3102c7c6280ebca51150d7145a990d922e363bddabba7de4c9a27142f8bf5
context_sha256: ff7d0530e6d7165389bd9df03b9cc072192d5e61d8ae5182c28d783aec53570b
generated_at: 2026-12-29T06:08:33.112062+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/module.ts

## Purpose
Module manifest for the personal-tokens feature. It registers the module's routes, navigation entries, response schemas and locale loaders with the app's module registry. The feature lets a person mint a `pat_…` token for their own script, and lets staff view and revoke everyone's tokens. It sits outside the e-commerce standard, so the whole module can be deleted. It has no dependencies on other modules and belongs to the `generic` subdomain.

## Key elements
- **Default export** is an object that `satisfies AppModule`. It is named `personal-tokens`.
- **`devBlocks`** is a development-only "Personal tokens" documentation block that links to `docs/modules/personal-tokens.md`.
  - It is set only when `import.meta.env.DEV` is true, and is `undefined` otherwise. Vite folds the flag to false in a build, so the text doesn't reach production.
  - Its lines point at the routes `PersonalTokensList`, `PersonalTokenCreate` and `PersonalTokensAll`.
  - One line is marked `serverOnly`. It describes server-side behavior: a token never exceeds its owner's permissions, a password change or sign-out-everywhere ends it, and the server sends three mails.
- **`loadingKeys`** is `['personal-tokens']`.
- **`routes`** is imported from `./routes`.
- **`navigation`** has two entries, both using the `KeySquare` icon:
  - `PersonalTokensList`, in the `account` section at order 71, with label `navigation.label-personal-tokens`.
  - `PersonalTokensAll`, in the `admin` section at order 52, with label `navigation.label-all-personal-tokens`.
- **`responseSchemas`** is a lazy loader that imports `./response-schemas` and returns `personalTokensResponseSchemas`.
- **`locales`** has lazy loaders for `en` and `it`, taken from `./locales/*.json` and passed through `dictionary` from `@/kernel/registry`.

## Relationships
- `./routes` (`routes.ts`) supplies the `routes` array. The route names used in `navigation` and `devBlocks` (`PersonalTokensList`, `PersonalTokensAll`, `PersonalTokenCreate`) are expected to match route names defined there.
- It imports `dictionary` and the `AppModule` type from `@/kernel/registry`, so the registry consumes this manifest.
- The doc comment points to `docs/modules/personal-tokens.md` for the module's standard and its "Its neighbourhood" context map.
- `README.md` and `shared/rules/browser-storage.yaml` are graph neighbors, but this file contains no direct interaction with either.

## Notes
- `PersonalTokenCreate` appears in `devBlocks` but has no navigation entry, so it is reached from within the module.
- The response schemas and locale files are loaded lazily through dynamic `import()`.
