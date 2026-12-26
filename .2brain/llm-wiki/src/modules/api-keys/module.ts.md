---
source: src/modules/api-keys/module.ts
source_sha256: 24ed8fdb038fddb3cf824e5986fc8e0298d01911f5a2eae9561a8c62c9203de1
context_sha256: 05ae96fc1c7f192e1f716d955bce836c81625352afe2a6f9bf6ed70ad2207e46
generated_at: 2026-12-24T23:37:55.812668+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/module.ts

## Purpose
Module manifest for the `api-keys` feature. It registers the module's routes, navigation entry, response schemas, locale loaders and dev-only documentation blocks with the app's module registry. The feature covers machine-to-machine credentials: minting and revoking `sk_...` keys that a caller uses in place of a session.

## Key elements
- **Default export** – an object that `satisfies AppModule` (type from `@/kernel/registry`). Its fields:
  - `name: 'api-keys'`.
  - `loadingKeys: ['api-keys']`.
  - `routes` – imported from `./routes`.
  - `navigation` – one entry: `ApiKeysList`, label `navigation.label-api-keys`, `plural: 2`, `order: 51`, section `admin`, icon `KeyRound` (from `lucide-vue-next`).
  - `responseSchemas` – lazy `import('./response-schemas')` that resolves to `apiKeysResponseSchemas`.
  - `locales` – lazy loaders for `en` and `it` (`./locales/*.json`), each passed through `dictionary` from the registry.
  - `devBlocks` – a "Programs" block that links to `docs/modules/api-keys.md`. Its lines point to the `ApiKeysList` and `ApiKeyCreate` routes. One line is marked `serverOnly`. It is set only when `import.meta.env.DEV` is true and is otherwise `undefined`.

## Relationships
- **`./routes`** – supplies the `routes` array. The route names `ApiKeysList` and `ApiKeyCreate`, referenced by the navigation entry and the dev blocks, are expected to match those routes.
- **`@/kernel/registry`** – provides the `AppModule` type and the `dictionary` helper.
- The `./response-schemas` and `./locales/{en,it}.json` modules are loaded lazily.

## Notes
- The doc comment says the module depends on no other module.
- Visibility is permission-based. The doc comment says only `admin` holds the `ApiKey` rules today. The nav entry and both routes are hidden from everyone else, because `meta.can` is checked against the server's published rules and not against a role name.
- The `devBlocks` text is development-only. Vite folds `import.meta.env.DEV` to `false` in a build, so the text does not reach production.
- The doc comment classifies the module's subdomain as `generic` and points to `docs/modules/api-keys.md` ("Its neighbourhood") for the context map.
