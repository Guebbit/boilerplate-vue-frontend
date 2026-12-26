---
source: tests/unit/app/error-page.spec.ts
source_sha256: 5d547fae61bd7ca57e29b120da2dd7e4efe2d4fe1ee470292e787f9956049ca9
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-24T23:49:45.252689+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-page.spec.ts

## Purpose
Unit tests for `src/app/views/Error.vue`, the shell's catch-all error page. The tests check that the view shows the `status` and `message` it receives from the router. They also check that it translates `message` only when it looks like one of the app's own i18n keys (`error-page.*` or `navigation.*`). Anything else falls back to the generic message. The view also renders a locale-prefixed link back Home.

## Key elements
- `routes`: two routes. `ErrorPage` is at `/:locale/error` with `props: true`, and `Home` is at `/:locale` with an inline stub component. A file-level ESLint disable covers the untyped `.vue` component assignment.
- `router`: a memory-history router built over `routes`.
- `mountError(query)`: pushes to the `ErrorPage` route with `locale: 'en'` and the given query. It then mounts `ErrorPage` with `status` and `message` props taken from the query. The global plugins are `vuetify`, `i18n` and `router`.
- `beforeEach`: calls `loadLocale('en')` so assertions run against English strings.
- Test cases:
  - The root element has `id="error-page"`.
  - The `<h1>` contains the status (`404`).
  - `error-page.not-found` renders "Page not found".
  - Free-form text such as `Network Error: fetch failed` renders "Unexpected error" and is not shown verbatim.
  - A missing message also renders "Unexpected error".
  - The first `<a>` has `href` `/en`.

## Relationships
- The graph lists `tests/support/unit/orval-fixture-schema.ts` as a neighbor. This file does not import it or use any orval fixtures.
- Other imports are the view under test, `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.

## Notes
- The header comment says the router's error handler already folds free-form messages into the generic key before it pushes to this route. The view's own folding is a second defence.
- The page carries its own id on its own root. `LayoutDefault` is mounted as the route's layout and not by this view, so nothing is stubbed.
- `mountError` mounts the component directly, passing props. It does not render through `<router-view>`. The router is used only to supply the route and locale context for the link.
- The tests return promises instead of using `async`/`await`.
