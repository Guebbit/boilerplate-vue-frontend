---
source: tests/unit/app/error-page.spec.ts
source_sha256: 5d547fae61bd7ca57e29b120da2dd7e4efe2d4fe1ee470292e787f9956049ca9
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-19T04:37:33.821654+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-page.spec.ts

## Purpose
Vitest unit spec for `src/app/views/Error.vue`, the shell's catch-all error page. It checks that the page shows the `status` and `message` it receives from the router, translates `message` only when it looks like one of this app's own i18n keys (`error-page.*` or `navigation.*`), and falls back to a generic message otherwise. It also checks that the page links back Home under the current locale.

## Key elements
- `routes`: two routes. `/:locale/error` is named `ErrorPage`, uses `props: true` and renders `ErrorPage`. `/:locale` is named `Home` and renders a stub `<div>home</div>`.
- `router`: a `vue-router` instance over `routes` using `createMemoryHistory()`.
- `mountError(query)`: pushes to `ErrorPage` with `locale: 'en'` and the given query. It then mounts `ErrorPage` with `status` and `message` props from the query, and with the `vuetify`, `i18n` and `router` plugins.
- `beforeEach(() => loadLocale('en'))`: loads the English locale before each test.
- Test cases:
  - The root element has `id="error-page"`.
  - The `h1` contains the status (`404`).
  - `error-page.not-found` renders as "Page not found".
  - Free-form text such as `Network Error: fetch failed` renders as "Unexpected error" and is never shown verbatim.
  - A missing message renders "Unexpected error".
  - The first `a` has `href` `/en`.

## Relationships
- Imports `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.
- The neighbor `tests/support/unit/orval-fixture-schema.ts` is not used in the visible content of this file.

## Notes
- The page carries its own `id` on its own root. The test name says this is not passed through `LayoutDefault`'s `$attrs`.
- `LayoutDefault` is mounted as the route's layout, not by this view, so the spec does not stub it.
- The header comment says `router.onError` already folds free-form text into the generic key before pushing to this route. The view's own folding is a second line of defence.
- An `eslint-disable` comment on the `ErrorPage` route works around TypeScript-ESLint being unable to resolve the `.vue` SFC type.
