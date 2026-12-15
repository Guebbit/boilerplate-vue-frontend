---
source: tests/unit/app/router/navigation.spec.ts
source_sha256: 47ae39231306f9b9df9a5c150ecaae17ca4fd7a92a391d094b5d1fe688ee5f2a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:13:07.069377+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/navigation.spec.ts

## Purpose
Unit tests for the pure helpers in `@/app/router/navigation` (`src/app/router/navigation.ts`). The file exists mainly to pin down `loginContinueTo`'s one branch. That branch used to be exercised only incidentally by guard specs, and the error-page side was never covered. The file also covers the other navigation helpers.

## Key elements
- **`loginContinueTo`**
  - Returns a `Login` location with `params: { locale }` and `query: { continue: <path> }`.
  - Omits `continue` when the path contains `error`, so a visitor isn't sent back to the error page after logging in.
  - Passes `params: undefined`, not `{}`, when no locale is given. An empty object makes vue-router resolve a locale-less `Login`, which the `/:locale` parent can't match.
  - The check is `includes`, not `startsWith`. A nested path like `/en/admin/error/500` is also covered.
- **`signUpContinueTo`**: Same behavior as login, but the route name is `Signup`. It omits `continue` for error pages and for an `undefined` target.
- **`returnPathOf`**: Takes a route-like object (`name`, `fullPath`, `query`) and returns the path the app bar's auth links should remember.
  - On an ordinary route it returns `fullPath`.
  - On `Home` it returns `undefined`.
  - On `Login` or `Signup` it returns the `continue` query. It returns `undefined` if there is no `continue` or if `continue` is an array.
- **`signInLocation`**
  - Takes a router stub, a path and a locale. The tests build the stub with the local `routerWith(names)` helper, which supplies only `hasRoute`.
  - If `SIGN_IN_ROUTE_NAME` is registered, it returns the same value as `loginContinueTo`.
  - Otherwise it falls back to `{ name: 'Home', params }`, with `params` undefined when no locale is given.
- **`readLocaleParameter`**: Reads `params.locale`. It returns `undefined` when the param is missing or is an array.

## Relationships
The graph lists no neighbors. The only dependency visible in the file is the import of `@/app/router/navigation` (`loginContinueTo`, `readLocaleParameter`, `returnPathOf`, `SIGN_IN_ROUTE_NAME`, `signInLocation`, `signUpContinueTo`) and `vitest`. The tests use plain objects in place of real routes and routers.

## Notes
- The `signInLocation` guard exists because the sign-in route name is a string owned by the account module, so nothing type-checks it. If that module is deleted, an unguarded 401 redirect would push at an unresolvable route. That aborts the navigation and leaves the visitor stranded with no explanation.
- `returnPathOf` stops the "other" auth link from remembering its sibling auth page. Doing so would send an authenticated visitor to a guests-only route.
- The `includes` test is there on purpose. Tightening the check to `startsWith` would silently bring back the bounce-back to error pages.
