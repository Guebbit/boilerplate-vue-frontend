---
source: src/kernel/route-link.ts
source_sha256: a8a4ba6d5fdc7fef13004e1eb742758bb4540563e416ac5d3cef795dd44fc15b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:17:20.811060+00:00
model: claude-code:claude-sonnet-5-5
---

# src/kernel/route-link.ts

## Purpose
Provides module-system-generic helpers for building a route location to a sibling module's route only when that route actually exists in the current build. A module reaching a sibling's route by name creates a dependency that `dependsOn` cannot see, so these helpers use `router.hasRoute` to avoid `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes, and modules may import kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`).

## Key elements
- `linkIfRouted(router, name, parameters?, query?)` returns `{ name, params?, query? }` when `router.hasRoute(name)` is true, otherwise `undefined`. `params` and `query` are included only when provided. The caller decides what `undefined` means: hide the link, or fall back to a route known to exist (usually `Home`).
- `localizedLinkIfRouted(router, name)` is `linkIfRouted` for a parameterless route, passed through `routerLinkI18n` so the location is under the visitor's locale. It returns a `RouteLocationRaw`, which is what a `RouterLink` takes, or `undefined` when the route is absent. The doc comment gives a sibling's privacy-notice link as the example, since a build without `site` has no such route.

## Relationships
- No graph neighbors: the file has no dependency-graph connections to other files.
- Its only imports are `routerLinkI18n` (used to localize the location in `localizedLinkIfRouted`) and types from `vue-router` (`LocationQueryRaw`, `RouteLocationRaw`, `RouteParamsRawGeneric`).
- Both helpers accept any object with `hasRoute(name: string): boolean`, not a concrete router type.

## Notes
- Not needed for reaches declared in `dependsOn` (e.g. `cart` → `products`'s `ProductsList`). Those couplings are already reviewed and visible, so a missing route there is an accepted deployment choice.
- `localizedLinkIfRouted` takes no params or query. A location that needs them must use `linkIfRouted` directly.
