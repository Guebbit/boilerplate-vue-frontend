---
source: src/app/router/navigation.ts
source_sha256: e28af231b3077e6533191324b9579662a6e8f3ee7b61a97eb2a7d65ad3b61a72
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:04:39.289230+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/navigation.ts

## Purpose
Defines the sign-in/sign-up route names and helpers that build router locations carrying a `?continue=` query, so a visitor can be sent back to where they were headed after authenticating. The route names are plain strings because the account module that declares them may be absent from a given build, so callers check `router.hasRoute` first.

## Key elements
- `SIGN_IN_ROUTE_NAME` (`'Login'`) and `SIGN_UP_ROUTE_NAME` (`'Signup'`): untyped route names declared by an account module, not by this file.
- `returnPathOf(route)`: picks the path to remember for an app-bar "Log in" / "Sign up" link.
  - On `Home` it returns `undefined`.
  - On a non-auth page it returns `route.fullPath`.
  - On an auth page it returns that page's own `?continue=` if it is a string, otherwise `undefined`.
- `loginContinueTo(path, locale?)` and `signUpContinueTo(path, locale?)`: build a location for the login or sign-up route. Both delegate to the non-exported `authContinueTo`.
- `authContinueTo` (internal): returns `{ name, params, query: { continue: path } }`. It omits `query` when `path` is `undefined` or contains `'error'`. `params` is `{ locale }` only if a locale is given, otherwise `undefined`.
- `signInLocation(router, path, locale?)`: returns `loginContinueTo(...)` if `router.hasRoute(SIGN_IN_ROUTE_NAME)`. Otherwise it returns a `Home` location, optionally with the locale param.
- `readLocaleParameter({ params })`: returns `params.locale` only if it is a string, so a repeated (array) param is not turned into a comma-joined string in a URL.

## Relationships
- Imports only the `RouteLocationNormalized` type from `vue-router`, for `readLocaleParameter`.
- The route names refer to routes declared by an account module. There is no import link to it.
- It has no other dependency-graph neighbors.

## Notes
- Skipping `?continue=` on Home is deliberate. Carrying it would override the saved-locale landing of a sign-in module that has one.
- On an auth page, the sibling auth page is never remembered, so an authenticated visitor is not returned to a guests-only route.
- The `'error'` check is a substring test on the whole path, so any path containing "error" loses its `continue`.
- The returned path is not validated here; the landing side is responsible for checking it.
- `returnPathOf` compares against the literal `'Home'` route name. `signInLocation` also falls back to `{ name: 'Home' }`.
- `signInLocation` exists because pushing to a nonexistent route aborts navigation silently.
