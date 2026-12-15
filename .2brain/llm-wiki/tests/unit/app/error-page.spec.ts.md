---
source: tests/unit/app/error-page.spec.ts
generated_at: 2026-12-15T05:28:23.636516+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-page.spec.ts

## Purpose
Vitest unit spec for `src/app/views/Error.vue`, the shell's catch-all error page. It checks that the page shows the `status`/`message` passed in by the router, translates `message` only when it looks like one of the app's own i18n keys (`error-page.*` or `navigation.*`), and falls back to a generic message otherwise. It also checks that the page has a locale-prefixed link back Home.

## Key elements
- `routes`: two routes for the test router. `ErrorPage` is at `/:locale/error` with `props: true`. `Home` is at `/:locale` and is a stub `<div>home</div>` component. An `eslint-disable` comment covers the untyped `.vue` component assignment.
- `router`: a `createRouter` instance with `createMemoryHistory()` over `routes`.
- `mountError(query)`: pushes the `ErrorPage` route with `locale: 'en'` and the given query. It then mounts `ErrorPage` with `status` and `message` props taken from the query, and with the `vuetify`, `i18n` and `router` plugins.
- `beforeEach(() => loadLocale('en'))`: loads the English locale before each test.
- Test cases:
  - The root element has `id="error-page"`.
  - The `h1` contains the status (`404`).
  - `message: 'error-page.not-found'` renders "Page not found".
  - Free-form text such as `'Network Error: fetch failed'` renders "Unexpected error" instead of the raw text.
  - A missing message renders "Unexpected error".
  - The first `a` has `href` `/en`.

## Relationships
- Imports `ErrorPage` (the component under test) via the `@/app/views/Error.vue` alias.
- Imports `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`, and installs them as plugins.
- The graph lists `tests/support/unit/orval-fixture-schema.ts` as a neighbor. This spec does not import it in the visible content, so no direct interaction is shown.

## Notes
- The header comment says `LayoutDefault` is now mounted as the route's layout, not by this view. The spec therefore does not stub it.
- The comment says `router.onError` already folds free-form text into the generic key before pushing to this page. The view's own fold is a second line of defence, and the spec tests that fold directly.
- The `id` test checks that the id sits on the view's own root and not on `LayoutDefault`'s `$attrs`.
- The tests return promises instead of using `async`/`await`.
