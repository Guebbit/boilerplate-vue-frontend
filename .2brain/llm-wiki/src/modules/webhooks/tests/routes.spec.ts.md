---
source: src/modules/webhooks/tests/routes.spec.ts
source_sha256: ddd3d539c744847793b330b6e6f1c367887088e019dc9a495b37a81754b889a7
context_sha256: 63b28ac1b0105cf19ed412d4619e2762e1aebd4b15a04449b964240674015917
generated_at: 2026-12-14T11:22:01.055932+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/routes.spec.ts

## Purpose
A Vitest spec that pins the `meta.access` and `meta.can` values declared by every route in the webhooks module. It checks the module's raw route records by name, with no resolved router, locale prefix, or app bootstrap. A route that quietly loses `meta.access` looks the same as a public one, so the expected values are written out explicitly rather than derived. It checks that the declarations exist. The router spec separately checks that enforcement is attached.

## Key elements
- `byName(name)`: helper that finds a route record in the imported `routes` array by its `name`. It returns `undefined` if none matches.
- Parameterised `it.each` test (`webhooks route access`): for each of `WebhooksList`, `WebhookCreate`, `WebhookTarget`, `WebhookEdit` and `WebhookDeliveries`, it asserts:
  - the route exists;
  - `meta.access` is `'auth'`;
  - `meta.can` equals `[action, subject]`.
  
  The expected permissions are:
  - `read` on `WebhookSubscription` for list, target and deliveries;
  - `create` on `WebhookSubscription` for create;
  - `update` on `WebhookSubscription` for edit.
- Completeness test (`declares no route this file does not know about`): compares the sorted list of route names in `routes` to the sorted list of the five expected names. Adding a route without updating this spec fails the test, which forces an access decision for it.

## Relationships
- Imports the default `routes` export from `../routes` (`src/modules/webhooks/routes.ts`) and reads its `RouteRecordRaw` entries directly. It is the only module the spec depends on, apart from `vitest` and the `vue-router` types.

## Notes
- The expected values are hard-coded on purpose, so changing a route's access or permission in `routes.ts` requires a matching change here.
- The `action ? [action, subject] : undefined` branch in the `meta.can` assertion is never taken, because every row supplies an action.
- The completeness test uses `toSorted()`, so the order of routes in `routes.ts` doesn't matter.
