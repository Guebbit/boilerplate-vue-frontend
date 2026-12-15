---
source: src/kernel/route-link.ts
generated_at: 2026-12-14T10:05:21.601461+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-link.ts

## Purpose
Provides module-system-generic helpers that build a route location only when the router actually has a route with that name. A module reaching a sibling module's route by name creates a dependency that `dependsOn` cannot see, and `router.hasRoute` guards against `vue-router` throwing on an unresolved name. It lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes. Modules may import kernel but never `src/app` (module-boundary rules in `eslint.config.ts`).

## Key elements
- `linkIfRouted(router, name, parameters?, query?)` returns `{ name, params?, query? }` if `router.hasRoute(name)` is true, otherwise `undefined`. `params` and `query` are included only when supplied, and are left out along with `name` when the route doesn't resolve. The caller decides what `undefined` means, such as hiding the link or falling back to a route it knows exists (usually `Home`).
- `localizedLinkIfRouted(router, name)` is `linkIfRouted` for a route with no parameters, passed through `routerLinkI18n` so it is under the visitor's locale. It returns a `RouteLocationRaw` suitable for `RouterLink`, or `undefined`. The doc comment gives the privacy notice as the example, since a build without `site` doesn't have that route.

## Relationships
- The dependency graph lists no neighbors for this file.
- Outside the graph, it imports `routerLinkI18n` from `@/i18n/router-link.ts` and only types from `vue-router` (`LocationQueryRaw`, `RouteLocationRaw`, `RouteParamsRawGeneric`).
- Takes the router as a structural type `{ hasRoute: (name: string) => boolean }` rather than a concrete `Router`.

## Notes
- Don't use these helpers for routes a module declares via `dependsOn` (e.g. `cart` → `products`'s `ProductsList`). That coupling is already reviewed and visible, so a missing route there is a deliberate deployment choice.
- `query` exists for routes like `AuditLog`, which takes a query param (e.g. `{ target: id }`) and no path param.
