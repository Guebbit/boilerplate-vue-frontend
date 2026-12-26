---
source: src/app/components/AppNavigation.vue
source_sha256: ecc591e9774e8aa9f01f49061ca8defbf1de8201a513236e7425154d2d3c75c6
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-24T23:28:34.439814+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavigation.vue

## Purpose
The app shell's navigation component. It builds one set of nav entries from the shell's own `Home` entry plus whatever the enabled modules contribute through the kernel registry. It filters those entries by what the current visitor may access. It renders them as the desktop app bar (logo, labels, account/admin menus, pinned buttons) and as a right-hand phone drawer. The shell does not name any domain, so removing a module also removes its menu entry.

## Key elements
- `shellNavEntries`: the shell's only own entry (`Home`, order 10). It interleaves with module entries by `order`.
- `navSections`: `groupNavigation([...shellNavEntries, ...collectModuleNavigation(enabledModules)])`, split into the `main`, `account` and `admin` sections.
- `badgeCounts` / `badgeDetails`: maps built once from each entry's `badge()` and `detail()` accessors. They are built once so the accessors' watchers and fetches are not re-armed on every recompute.
- `visibleSections` (computed): keeps an entry only if `canAccess(router.resolve({ name }).meta, { isAuth, can })` allows it. It maps entries to `AppNavItem` with these fields:
  - a translated `title` (plural-aware) and an optional translated `group`
  - a locale-prefixed `to` from `routerLinkI18n`
  - `icon` and `pinned`
  - `badge` and `detail`, set to `undefined` when empty or zero
- `pinnedItems`: pinned entries from the account and admin sections. Each renders as its own button beside the account menu.
- `menuItems`: the account and admin sections minus pinned entries.
- `accountBadge`: the first badge among the unpinned account entries. It is shown on the closed account menu.
- `hasSignIn` / `hasSignUp`: use `router.hasRoute` to check whether the build ships those routes (`SIGN_IN_ROUTE_NAME`, `SIGN_UP_ROUTE_NAME`).
- `logout`: pushes the `Logout` route if it exists, otherwise `Home`.
- `showWelcomeTour` / `toursEnabled`: push `?tour=` with the welcome tour id onto the current query. The menu entry exists only when `readToursEnabled()` is true.
- `drawer`, `hamburger`, `DRAWER_ID`: state for the phone drawer. A watcher moves focus to the drawer's first focusable element on open and back to the hamburger on close (WCAG 2.4.3), after `nextTick`.
- `appBarSlot`: `useSlot('app-bar')`, where modules contribute components such as the notifications bell. Each component decides itself whether to show, because it is mounted for guests too.
- `toggleTheme`: flips the Vuetify theme between light and dark, calls `writeThemePreference`, and reports a failed theme change through the logger.
- `useLanguageSwitch()`: supplies the language choices for the drawer.

## Relationships
- `src/infrastructure/utils/logger.ts`: imported as `* as logger`. It is used only in `toggleTheme`, to log an error when changing the theme fails.

## Notes
- Visibility comes from the resolved route's `meta.access`, with no per-entry visibility flag. The menu therefore shows exactly the pages the router would let the visitor enter.
- A section with no visible entries comes back empty, so chrome tied to it (the staff menu, a drawer heading) is not rendered.
- The badge and detail expressions use `||` rather than `??` on purpose, so a zero count shows no chip. An ESLint disable comment marks this.
- Route names are strings that nothing type-checks. Sign-in, sign-up and logout are therefore guarded with `router.hasRoute` to avoid vue-router throwing on an unknown name.
- `navSections`, `badgeCounts` and `badgeDetails` are computed once at setup, not reactively. Module membership is fixed for the component's lifetime.
