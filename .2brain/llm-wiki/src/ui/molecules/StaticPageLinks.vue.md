---
source: src/ui/molecules/StaticPageLinks.vue
source_sha256: a6e902da122336baea46f85ee769c1d479a89a1fc0165146b30d1551d0c406cc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:33:39.732778+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/StaticPageLinks.vue

## Purpose
Renders the cross-link row shown at the bottom of every prose page (terms, privacy, legal). It lists the other pages in `STATIC_PAGES`, the same set the footer links to. Having a single component keeps the pages from drifting on which siblings they link. Pages whose route is not registered in this build are omitted rather than linked to a nonexistent route.

## Key elements
- **`current` prop** (`StaticPageName`): the page rendering the component. It is excluded from its own list.
- **`siblings` (computed)**: filters `STATIC_PAGES`, in shared order, to names that differ from `current` and for which `router.hasRoute(staticPageRouteName(name))` is true.
- **Template**: a `v-divider` followed by a `<nav>` landmark labelled with `t('static-pages.related')`. Each sibling is a `RouterLink` whose title is `t('static-pages.${name}.title')`. The target is built with `routerLinkI18n({ name: staticPageRouteName(name) })`.

## Relationships
No graph neighbors are listed, so no file-to-file dependencies are documented here. The component uses `vue-i18n` (`useI18n`) for translations and `vue-router` (`useRouter`, `RouterLink`) for route checks and links.

## Notes
- It calls `router.hasRoute` directly instead of the kernel's `linkIfRouted`, because `ui` may not import the kernel. The check is the same one `linkIfRouted` wraps.
- Links are `min-h-11` (44 px) below the `sm` breakpoint for touch targets, and fall back to the normal text line height from `sm` up.
- `siblings` is computed from `router.hasRoute`, which is not reactive, so the list reflects routes registered when it is computed.
