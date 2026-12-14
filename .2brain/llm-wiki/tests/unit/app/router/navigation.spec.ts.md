---
source: tests/unit/app/router/navigation.spec.ts
source_sha256: 47ae39231306f9b9df9a5c150ecaae17ca4fd7a92a391d094b5d1fe688ee5f2a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:58:44.168167+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/navigation.spec.ts

## Purpose
Unit tests for the helpers in `src/app/router/navigation.ts`. The file exists mainly to pin the `loginContinueTo` branch that drops the `continue` query when the target is an error page. Before this spec, that branch was only reached incidentally through guard specs, and the error-page side was never exercised.

## Key elements
- **`describe('loginContinueTo')`**
  - An ordinary target gives `{ name: 'Login', params: { locale }, query: { continue } }`.
  - An error-page target omits `query`.
  - With no locale, `params` is `undefined`, not `{}`. An empty object makes vue-router resolve a locale-less `Login`, which the `/:locale` parent can't match.
  - The error check is `includes`, so a nested path like `/en/admin/error/500` is also treated as an error page.
- **`describe('signUpContinueTo')`** — behaves like login but with route name `Signup`. It omits `continue` for error pages and when the target is `undefined`.
- **`describe('returnPathOf')`** — picks the path the app bar's auth links remember.
  - On an ordinary route it returns `fullPath`.
  - On `Home` it returns `undefined`.
  - On `Login` or `Signup` it returns the page's `continue` query, so one auth link doesn't remember its sibling page.
  - It returns `undefined` for a bare auth page or when `continue` is an array.
- **`routerWith(names)`** — a local stub exposing only `hasRoute`, used to fake a router.
- **`describe('signInLocation')`**
  - When `SIGN_IN_ROUTE_NAME` is registered, it equals `loginContinueTo(...)`.
  - Otherwise it falls back to `{ name: 'Home', params }`, with `params` `undefined` when no locale is given.
- **`describe('readLocaleParameter')`** — returns the `locale` param. It returns `undefined` when the param is missing or is an array.

## Relationships
It imports only from `@/app/router/navigation`: `loginContinueTo`, `readLocaleParameter`, `returnPathOf`, `SIGN_IN_ROUTE_NAME`, `signInLocation` and `signUpContinueTo`. It uses Vitest. No other graph neighbors.

## Notes
- The `includes` test exists so that tightening the check to `startsWith` fails, since that would reintroduce the redirect back to an error page.
- `signInLocation` is guarded because the sign-in route name is a plain string owned by the account module and isn't type-checked. In a build without that module, an unguarded 401 push would abort navigation and leave the visitor stranded.
- Assertions use `toEqual`, which treats an `undefined` property like a missing one. The `params: undefined` and absent-`query` expectations are therefore not distinguished by `toEqual`.
