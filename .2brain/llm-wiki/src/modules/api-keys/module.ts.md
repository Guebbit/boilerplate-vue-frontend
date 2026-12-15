---
source: src/modules/api-keys/module.ts
source_sha256: 6bd66962283b9fc63588797b0a64c73ca6654ef594cc16a329e69ba52a804c01
context_sha256: 05ae96fc1c7f192e1f716d955bce836c81625352afe2a6f9bf6ed70ad2207e46
generated_at: 2026-12-14T10:38:23.628571+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/module.ts

## Purpose
Module manifest for the `api-keys` feature. It registers the module's routes, navigation entry, response schemas and locale loaders with the app's module registry. The module covers machine-to-machine credential management: minting and revoking `sk_...` keys that a caller uses in place of a session.

## Key elements
- **Default export** – an object typed with `satisfies AppModule` (from `@/kernel/registry`) with these fields:
  - `name: 'api-keys'`
  - `routes` – imported from `./routes`.
  - `loadingKeys: ['api-keys']`
  - `navigation` – a single entry: route `ApiKeysList`, label `navigation.label-api-keys`, `plural: 2`, `order: 51`, `section: 'admin'`, icon `KeyRound` (from `lucide-vue-next`).
  - `responseSchemas` – lazy `import('./response-schemas')`, resolving to `apiKeysResponseSchemas`.
  - `locales` – lazy loaders for `en` and `it` (`./locales/*.json`), each passed through `dictionary` from the registry.
  - `devBlocks` – a "Programs" block that is set only when `import.meta.env.DEV` is true and is `undefined` otherwise. It links to `docs/modules/api-keys.md` and lists lines for the keys list, revoke, and creating a key (routes `ApiKeysList` and `ApiKeyCreate`). One line is marked `serverOnly`.

## Relationships
- `./routes` (`src/modules/api-keys/routes.ts`) – supplies the `routes` field. The route names `ApiKeysList` and `ApiKeyCreate`, which the nav entry and dev blocks refer to, are expected to be defined there.
- `./response-schemas` and `./locales/{en,it}.json` – loaded lazily through dynamic imports.

## Notes
- The doc comment says the module depends on no other module.
- According to the doc comment, only `admin` holds the `ApiKey` rules today. The nav entry and both routes are hidden from everyone else. Visibility is decided by `meta.can` against the server's published rules, not by a role name.
- The `devBlocks` text is development-only. Vite folds `import.meta.env.DEV` to false in a production build, so none of that text ships.
- The doc comment lists the subdomain as `generic` and points to `docs/modules/api-keys.md` § "Its neighbourhood" for the context map.
