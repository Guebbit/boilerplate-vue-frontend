---
source: src/kernel/route-link.ts
source_sha256: a8a4ba6d5fdc7fef13004e1eb742758bb4540563e416ac5d3cef795dd44fc15b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:10:52.803653+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-link.ts

## Purpose
Provides module-system-generic helpers for building a route location to a *sibling* module's route by name, but only when that route exists in the current build. A module reaching a sibling's route is a dependency `dependsOn` cannot see, so `router.hasRoute` guards against `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows nothing about this app's own routes, and modules may import kernel but not `src/app` (module-boundary rules in `eslint.config.ts`).

## Key elements
- **`linkIfRouted(router, name, parameters?, query?)`**: Returns `{ name, params?, query? }` if `router.hasRoute(name)` is true, otherwise `undefined`. `params` and `query` are included only when provided. The caller decides what `undefined` means, for example hiding the link or falling back to a route that certainly exists (usually `Home`).
- **`localizedLinkIfRouted(router, name)`**: Calls `linkIfRouted` with no parameters, then passes the result through `routerLinkI18n` so it is under the visitor's locale. It returns a `RouteLocationRaw`, which is what `RouterLink` takes, or `undefined` when the route is missing. Its documented use is a sibling's page link, such as the privacy notice, which a build without `site` does not have.

## Relationships
- The dependency graph lists no neighbors for this file.
- Beyond the graph, it imports `routerLinkI18n` to localize the location in `localizedLinkIfRouted`, and it imports only types from `vue-router` (`LocationQueryRaw`, `RouteLocationRaw`, `RouteParamsRawGeneric`).
- Both helpers take a minimal structural router type (`{ hasRoute: (name: string) => boolean }`), so they do not depend on a concrete router instance.

## Notes
- Use this only for reaches that `dependsOn` does not declare. For a declared dependency (for example `cart` → `products`'s `ProductsList`), the coupling is already reviewed and visible, so a missing route is a deployment choice made with the risk understood, and the guard is not needed.
- When the route does not resolve, `name`, `params` and `query` are all dropped, because there is nothing to link to.
- `localizedLinkIfRouted` supports no params or query. Use `linkIfRouted` for parameterized or query-based locations (for example `AuditLog` with `{ target: id }`).
