---
source: src/app/components/AppNavigation.vue
source_sha256: 7f71002d8422e9ac9b5e25d029e7d0a86287321570f5c77980b6b6d5fe35a59d
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:05:20.994825+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavigation.vue

## Purpose
The app shell's navigation bar and phone drawer. It merges the shell's own nav entries with entries contributed by enabled modules through the kernel registry. It filters them by route access and renders them as the desktop bar, the account and admin menus, `pinned` buttons beside the account menu, and the right-hand drawer.

## Key elements
- **`shellNavEntries`**: the only entries the shell owns. Currently a single `Home` entry (order 10, `House` icon). Everything else comes from modules.
- **`navSections`**: `groupNavigation([...shellNavEntries, ...collectModuleNavigation(enabledModules)])`. It groups entries into the `main`, `account` and `admin` sections.
- **`badgeCounts` / `badgeDetails`**: Maps built once from each entry's `badge()` and `detail()` accessors. They are not built inside a computed, so accessors that start watchers or fetches don't re-run on every recompute.
- **`visibleSections`**: a computed that keeps only entries where `canAccess(router.resolve({ name }).meta, { isAuth, can })` passes. It maps them to `AppNavItem`s with:
  - a translated `title` (`t(label, plural ?? 1)`);
  - a translated `group`;
  - a locale-aware `to` from `routerLinkI18n`;
  - `badge` and `detail` values, where a zero or empty value becomes `undefined`.
- **`pinnedItems` / `menuItems`**: `pinnedItems` holds the pinned entries from the account and admin sections. `menuItems` is those same sections with the pinned entries removed, so nothing shows twice.
- **`accountBadge`**: the first badge found among the unpinned account entries. It is shown on the account menu while the menu is closed.
- **`hasSignIn` / `hasSignUp`**: computeds that use `router.hasRoute` to check whether the build has sign-in and sign-up routes. They are checked by route name.
- **`logout`**: pushes the `Logout` route, or `Home` if no `Logout` route exists.
- **`showWelcomeTour` / `toursEnabled`**: pushes `?tour=WELCOME_TOUR_ID` onto the current query. This is the entry point `AppTourHost` listens to. The menu entry is only offered when `readToursEnabled()` is true.
- **`drawer`, `hamburger`, `DRAWER_ID`**: the phone drawer's open state, a ref to the hamburger button, and the drawer's element id. A watcher on `drawer` handles focus (WCAG 2.4.3). When the drawer opens, focus moves to its first link, button or `[tabindex="0"]` element. When it closes, focus returns to the hamburger. Both happen in `nextTick`.
- **`appBarSlot`**: `useSlot('app-bar')`, the components that modules contribute to the bar, such as the notifications bell. Each one decides for itself whether to show anything, because it is also mounted for guests.
- **`toggleTheme`**: flips the Vuetify theme between light and dark, saves the choice with `writeThemePreference`, and logs failures through the logger.
- **`useLanguageSwitch()`**: supplies the language choices for the phone drawer.
- **`logoSource`**: from `brandLogoSource(baseUrl)`, the configurable app-bar logo.

## Relationships
- **`src/infrastructure/utils/logger.ts`**: imported as `* as logger`. It is used only in `toggleTheme`, where `logger.error('theme change failed', error)` records a rejected `theme.change()` promise.
- It reads the session (`isAuth`, `viewer`, `can`) from `useSessionStore`.
- It gets nav entries from `@/kernel/registry` and `@/modules`.
- It checks access with `@/kernel/route-access`.
- It renders the child components `AppNavMenu`, `AppNavBarLink`, `AppNavPinnedButton` and `AppLanguageSwitcher`.

## Notes
- The shell deliberately names no domain. Removing a module removes its menu entry, so no link is left pointing at a missing route.
- Entries have no visibility flag. Visibility comes from the resolved route's `meta.access`, so the menu matches what the router would allow.
- A section whose entries are all inaccessible comes back empty, and the chrome for it (such as the staff menu or a drawer heading) is not rendered.
- `order` is shared between shell and module entries and spaced by tens, so the two sources can interleave.
- `badge` and `detail` use `||` instead of `??` on purpose, so a `0` count shows no chip. An eslint-disable comment records this.
- The sign-in, sign-up and logout routes are addressed by name, which nothing type-checks. The component guards them with `router.hasRoute`, because an unknown name throws inside vue-router.
