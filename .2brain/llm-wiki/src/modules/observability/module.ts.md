---
source: src/modules/observability/module.ts
source_sha256: 022f71a93f643cf8c56f26cd2c11367a1547d3d613cc91d21fbc01761e4af694
context_sha256: 3a2fed1512b85dfc97a7f58ff8c50dc0d5bdc77a2634d4a5a64d075e6026f745
generated_at: 2026-12-14T11:04:12.068862+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/module.ts

## Purpose
Module manifest for the observability domain. It default-exports an `AppModule` object that registers the domain with the kernel: routes, nav entries, response-schema validation, locale loaders, dev-only blocks, and a slot contribution to the `account` module. It covers an admin ops console (health, KPIs, platform audit log), the site's audit trail, and a realtime SSE playground over the same metrics stream.

## Key elements
- **`default export`** (`satisfies AppModule`) with `name: 'observability'`.
- **`routes`**: imported from `./routes` and passed through unchanged.
- **`navigation`**: three entries, all in the `admin` section, each with a `navigation.label-*` i18n key and a Lucide icon.
  - `RealtimePlayground` (order 30, `Radio`)
  - `Admin` (order 40, `LayoutDashboard`)
  - `AuditLog` (order 41, `ScrollText`)
- **`responseSchemas`**: lazy import of `adminResponseSchemas` from `./response-schemas`.
- **`locales`**: lazy `en` and `it` JSON dictionaries, wrapped with `dictionary` from `@/kernel/registry`.
- **`slots['profile-sections']`**: a lazily loaded `ProfileConsultations.vue` (via `defineAsyncComponent`). It is the "who opened my data" card.
- **`devBlocks`**: documentation blocks ("Health and figures", "Who did what") that point to `docs/modules/observability.md` and list route names or server-only notes. Defined only when `import.meta.env.DEV` is true, otherwise `undefined`.

## Relationships
- **`./routes`**: supplies the `routes` array. The nav entry names (`RealtimePlayground`, `Admin`, `AuditLog`) and the `devBlocks` route references correspond to route names.
- **`src/modules/account/module.ts`**: this module fills `account`'s `profile-sections` slot. `account` never names this module. The card reads its own endpoint and uses no store. A `devBlocks` line refers to account's `Profile` route through `routeOf: 'account'`.
- **`@/kernel/registry`**: provides the `AppModule` type and the `dictionary` helper.

## Notes
- Access is split by audience through `canAccess`. The console and the playground are platform-`operator`-only. The audit trail is `read:AuditLog`, which is the site `admin`'s.
- The module imports no sibling module. It reads the observability and audit-logs endpoints directly, so it can be deleted without affecting other domains.
- The slot component, response schemas and locales are all lazy-loaded to keep them out of the eager entry chunk.
- Subdomain: `generic`. The context map is in `docs/modules/observability.md`.
