---
source: src/app/router/navigation.ts
source_sha256: e28af231b3077e6533191324b9579662a6e8f3ee7b61a97eb2a7d65ad3b61a72
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:52:35.405270+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/navigation.ts

## Purpose
Defines the sign-in and sign-up route names and helpers that build "continue here after login" router locations. The route names are plain strings, not typed route names, because the account module that declares them may be absent from a given build. Callers therefore check `router.hasRoute` before using them.

## Key elements
- `SIGN_IN_ROUTE_NAME` (`'Login'`) and `SIGN_UP_ROUTE_NAME` (`'Signup'`): names of routes declared by the account module. Nothing type-checks them.
- `authContinueTo` (internal): builds `{ name, params, query }` for an auth route.
  - Adds `?continue=<path>` unless `path` is `undefined` or contains `'error'`.
  - Adds `params.locale` only when a locale is given.
- `returnPathOf(route)`: picks the path to remember for an app-bar "Log in" / "Sign up" link.
  - On `Home` it returns `undefined`, so a bare auth link lands in the account's own saved-locale language.
  - On a non-auth page it returns `route.fullPath`.
  - On an auth page it returns that page's own `?continue=` if it is a string, otherwise `undefined`. This stops one auth page from returning to its sibling.
  - It does no validation.
- `loginContinueTo(path, locale?)` and `signUpContinueTo(path, locale?)`: `authContinueTo` bound to the sign-in and sign-up route names.
- `signInLocation(router, path, locale?)`: returns `loginContinueTo(...)` if `router.hasRoute(SIGN_IN_ROUTE_NAME)`. Otherwise it returns a `Home` location, carrying the locale param if one was given.
- `readLocaleParameter({ params })`: returns `params.locale` only if it is a string, otherwise `undefined`. This keeps a repeated param (an array) from becoming a comma-joined string in a URL.

## Relationships
- Imports only the `RouteLocationNormalized` type from `vue-router`, used by `readLocaleParameter`.
- The account module (under `src/modules/`) declares the `Login` and `Signup` routes. This file only refers to them by name.

## Notes
- `signUpContinueTo` has no built-in `hasRoute` fallback. Callers must check `router.hasRoute(SIGN_UP_ROUTE_NAME)` themselves. Only `signInLocation` degrades to Home.
- Without the fallback, pushing to a missing route aborts the navigation silently and leaves the visitor where they were.
- The doc comments say the landing side validates `?continue=` with `isSameOriginPath`; this file does not call it.
- The `'error'` check in `authContinueTo` is a substring match on the whole path, so any path containing "error" drops `?continue=`.
- `returnPathOf` compares against the literal `'Home'`, which is not exported as a constant here.
