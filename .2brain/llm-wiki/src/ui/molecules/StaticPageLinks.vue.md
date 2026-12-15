---
source: src/ui/molecules/StaticPageLinks.vue
generated_at: 2026-12-14T11:31:03.351240+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/StaticPageLinks.vue

## Purpose
A Vue single-file component that renders the cross-links at the bottom of every prose page (terms, privacy, legal). It links to the other pages in `STATIC_PAGES`, which the footer also links. Using one component keeps the pages from drifting on which siblings they link. A page whose route this build doesn't register is left out, so no link points to a missing route.

## Key elements
- **`current` prop** (`StaticPageName`): the page rendering the links. It is excluded from its own list.
- **`siblings` (computed)**: filters `STATIC_PAGES`, keeping names that differ from `current` and whose route exists. It checks this with `router.hasRoute(staticPageRouteName(name))`. The shared order of `STATIC_PAGES` is kept.
- **Template**: a `v-divider` followed by a `<nav>` landmark labelled `t('static-pages.related')`. The nav holds one `RouterLink` per sibling. Each link's text is `t('static-pages.${name}.title')`, and its target is `routerLinkI18n({ name: staticPageRouteName(name) })`.

## Relationships
- The graph lists no neighbors for this file, and nothing in the file shows which pages use it.
- It imports `STATIC_PAGES`, `staticPageRouteName` and the `StaticPageName` type from `@/infrastructure/static-pages.ts`, and `routerLinkI18n` from `@/i18n/router-link.ts`. These are plain imports, not graph-linked dependencies.
- `vue-router` supplies `useRouter` for the route check and `RouterLink` for the links.
- `vue-i18n` supplies `useI18n` for the link titles and the nav's aria-label.

## Notes
- The route check repeats what the kernel's `linkIfRouted` does. The `ui` layer may not import that function, so the component calls `hasRoute` directly.
- Below the `sm` breakpoint each link is `min-h-11` (44 px) to give a finger-sized tap target. From `sm` up, `sm:min-h-0` lets it shrink to the text line height.
- Link titles come from the i18n keys `static-pages.<name>.title`, so every page name needs such a key.
