---
source: src/app/components/AppNavigation.vue
source_sha256: ecd460876dfcc71c0b7f48cbb8303ed960d00b04ed0d9e7348d3106ff2d9112a
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T09:49:55.090331+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavigation.vue

## Purpose
The app shell's navigation bar and phone drawer. It merges the shell's own nav entries with those contributed by enabled modules through the kernel registry, filters each section by the visitor's access, and renders the desktop bar, the account and admin menus, the `pinned` buttons beside the account menu, and the right-hand drawer. The shell does not know which domains exist, so removing a module removes its menu entry too.

## Key elements
- **`shellNavEntries`**: the shell's own entries. Only `Home` is visible in this excerpt (label `navigation.label-home`, order 10, `House` icon).
- **`navSections`**: `groupNavigation([...shellNavEntries, ...collectModuleNavigation(enabledModules)])`. Entries are grouped into `main`, `account` and `admin` sections.
- **`badgeCounts` / `badgeDetails`**: Maps built once, outside any computed, by calling each entry's `badge()` and `detail()` accessor. Accessors may start watchers or fetches, so running them inside a computed would re-arm them on every recompute.
- **`visibleSections`**: computed. For each section it keeps entries where `canAccess(router.resolve({ name }).meta, { isAuth, can })` passes. It maps them to `AppNavItem` objects with:
  - a translated `title` (`t(label, plural ?? 1)`) and an optional translated `group`;
  - `to`, built with `routerLinkI18n`;
  - `icon` and `pinned`;
  - `badge` and `detail`, where a falsy value (including `0`) becomes `undefined`.
- **`pinnedItems`**: the pinned entries from the account and admin sections.
- **`menuItems`**: the account and admin sections without their pinned entries, so nothing is shown twice.
- **`accountBadge`**: the first badge found among the unpinned account entries, shown on the account menu while it is closed.
- **`hasSignIn` / `hasSignUp`**: computed from `router.hasRoute(SIGN_IN_ROUTE_NAME)` and `router.hasRoute(SIGN_UP_ROUTE_NAME)`. A build without the account module shows no auth buttons.
- **`logout`**: pushes the `Logout` route if it exists, otherwise `Home`.
- **`showWelcomeTour`**: pushes the current query plus `tour=WELCOME_TOUR_ID`. `toursEnabled` (from `readToursEnabled()`, read once) controls whether the menu entry exists.
- **`toggleTheme`**: switches the Vuetify theme between light and dark, then persists the choice with `writeThemePreference`. A failed theme change is logged with `logger.error`.
- **Drawer state**: `drawer`, the `hamburger` ref and `DRAWER_ID` (`app-drawer`). A watcher on `drawer` focuses the drawer's first focusable element when it opens and the hamburger when it closes, using `nextTick` (WCAG 2.4.3).
- **`appBarSlot`**: `useSlot('app-bar')`, the place modules mount components such as the notifications bell.
- **`useLanguageSwitch()`**: supplies the language choices (`languages`, `locale`, `choiceLabel`, `isDraft`, `switchLanguage`) for the phone drawer.
- **`logoSource`**: from `brandLogoSource(baseUrl)`.
- **Template**: starts with a `v-app-bar` whose prepend slot holds a `RouterLink` logo to `Home`. The rest is outside this excerpt.

## Relationships
- `src/infrastructure/utils/logger.ts`: imported as `* as logger`. The component uses it only in `toggleTheme`, to log a failed theme change.

## Notes
- Visibility has no flag on the entries. It is derived from each resolved route's `meta.access` through `canAccess`, so the menu matches what the router would allow. A section with no visible entries comes back empty, and its chrome does not render.
- `order` is shared between shell and module entries and spaced by tens, so the two can interleave.
- `badgeCounts` and `badgeDetails` are keyed by entry `name`, and the accessors are called once at setup.
- Route names such as `Logout` and the sign-in and sign-up routes are plain strings that nothing type-checks. The component checks them with `router.hasRoute` because an unresolvable name throws in vue-router.
