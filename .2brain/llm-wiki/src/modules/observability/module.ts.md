---
source: src/modules/observability/module.ts
source_sha256: d331ed91936280abfd00cbddf47563cc92ca518740aad5cb59bd6ed918f235dc
context_sha256: 3a2fed1512b85dfc97a7f58ff8c50dc0d5bdc77a2634d4a5a64d075e6026f745
generated_at: 2026-12-29T06:07:40.392806+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/module.ts

## Purpose
Module manifest for the `observability` domain. It assembles the module's routes, navigation entries, response-schema loader, locale loaders and slot contributions into one `AppModule` object that the kernel registry consumes. The module covers an admin ops console (service health, KPIs, the platform's audit log), the site's own audit trail, and a realtime SSE playground over the same metrics stream.

## Key elements
- **Default export** (`satisfies AppModule`) is the manifest, named `'observability'`.
- **`routes`** is imported from `./routes` and passed through unchanged.
- **`navigation`** has three entries, all in the `admin` section:
  - `RealtimePlayground` (order 30, `Radio` icon)
  - `Admin` (order 40, `LayoutDashboard` icon)
  - `AuditLog` (order 41, `ScrollText` icon)
  
  Each has a `navigation.label-*` i18n label and `plural: 1`.
- **`responseSchemas`** lazily imports `./response-schemas` and returns `adminResponseSchemas`.
- **`locales`** lazily loads `en.json` and `it.json`, each wrapped with the kernel's `dictionary` helper.
- **`slots`** fills two slots from this module with lazy `defineAsyncComponent` components:
  - `profile-sections` gets `ProfileConsultations.vue`.
  - `privacy-sections` gets `ObservabilityPrivacyItem.vue`.
- **`devBlocks`** is development-only documentation blocks. They list what the module covers and link to `docs/modules/observability.md`. One block is tagged `module: 'audit-logs'`. Some lines are marked `serverOnly`, and one uses `routeOf: 'account'`.

## Relationships
- **`./routes`** supplies the `routes` array. The navigation entry names (`RealtimePlayground`, `Admin`, `AuditLog`) and the `devBlocks` `route` values refer to route names.
- **`src/modules/account/module.ts`** is not imported. The module fills `account`'s `profile-sections` slot with its consultations card, so `account` never names this module. The `devBlocks` line "When staff opened my data" points at the `Profile` route with `routeOf: 'account'`.
- **`@/kernel/registry`** provides the `AppModule` type and the `dictionary` helper.

## Notes
- Access is split by audience. The console and the playground are platform-`operator`-only, and the audit trail needs `read:AuditLog`, which the site `admin` has. `canAccess` therefore shows each entry to a different audience.
- The module imports no sibling module. It reads the observability and audit-logs endpoints directly, so it can be deleted without affecting other domains.
- `devBlocks` is gated on `import.meta.env.DEV`. Vite folds this to false in a production build, so none of that text ships.
- The slot components, schemas and locales are lazy-loaded, so they stay out of the eager entry chunk.
- The module's subdomain is `generic`.
