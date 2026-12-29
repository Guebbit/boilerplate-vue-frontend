---
source: src/app/components/AppNavigation.vue
source_sha256: 7f71002d8422e9ac9b5e25d029e7d0a86287321570f5c77980b6b6d5fe35a59d
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:49:27.426774+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavigation.vue

## Purpose
The app shell's navigation component. It combines the shell's own nav entries with entries contributed by enabled modules through the kernel registry. It filters them by route access and renders them as the desktop app bar, the account and admin menus, "pinned" buttons beside the account menu, and a right-hand phone drawer. The shell doesn't know which domains exist. Removing a module removes its menu entry too.

## Key elements
- `shellNavEntries`: the shell's only own entry, `Home` (`order: 10`). Shell and module entries share one `order` scale so they can interleave.
- `navSections`: the result of `groupNavigation([...shellNavEntries, ...collectModuleNavigation(enabledModules)])`. It is grouped into the `main`, `account` and `admin` sections.
- `badgeCounts` / `badgeDetails`: maps built once from each entry's `badge()` / `detail()` accessor. They are built once so the accessors' watchers and fetches aren't re-armed on every recompute.
- `visibleSections`: a computed that keeps only entries where `canAccess(router.resolve({ name }).meta, { isAuth, can })` passes. It maps each entry to an `AppNavItem` with a translated title (`t(label, plural ?? 1)`), an i18n-aware `to` link, and badge and detail values. A zero badge or empty detail becomes `undefined`.
- `pinnedItems` / `menuItems`: pinned entries from `account` and `admin` become their own buttons. The dropdown menus list the remaining entries.
- `accountBadge`: the first badge among the unpinned account entries, shown on the account menu while it is closed.
- `hasSignIn` / `hasSignUp`: computed from `router.hasRoute(...)`, so a build without an account module shows no auth buttons.
- `logout`: pushes the `Logout` route if it exists. Otherwise it pushes `Home`.
- `toursEnabled` / `showWelcomeTour`: when tours are enabled, the menu offers a "show me around" action. It pushes `?tour=WELCOME_TOUR_ID` onto the current query, which `AppTourHost` listens for.
- `toggleTheme`: switches Vuetify light/dark with `theme.change`. It persists the choice with `writeThemePreference` and logs failures through `logger.error`.
- `drawer`, `hamburger`, `DRAWER_ID`: the mobile drawer state. A watcher moves focus to the drawer's first focusable element on open and back to the hamburger on close, after `nextTick`.
- `appBarSlot`: `useSlot('app-bar')`, where modules inject components such as the notifications bell.
- `useLanguageSwitch()`: provides the language choices for the phone drawer.

## Relationships
- `src/infrastructure/utils/logger.ts`: imported as `* as logger`. The only call visible here is `logger.error('theme change failed', error)` in `toggleTheme`, when `theme.change` rejects.
- Child components: `AppLanguageSwitcher`, `AppNavMenu`, `AppNavBarLink` and `AppNavPinnedButton`.
- Kernel and infrastructure imports:
  - `@/kernel/registry`: `collectModuleNavigation`, `groupNavigation`, `NAVIGATION_SECTIONS`.
  - `@/kernel/route-access`: `canAccess`.
  - `@/kernel/slots`: `useSlot`.
  - `@/modules`: `enabledModules`.
  - `@/infrastructure/session`: `useSessionStore`.
  - `@/infrastructure/runtime-config`: `readToursEnabled`.
  - `@/infrastructure/theme-preference`: `writeThemePreference`.
- Router and i18n imports: `@/app/router/navigation.ts` (sign-in/sign-up route names and continue-to helpers) and `routerLinkI18n`.

## Notes
- Entries have no visibility flag. Visibility comes from the resolved route's `meta.access`, so the menu matches what the router would allow. A section with no visible entries comes back empty, and the chrome for it doesn't render.
- Auth and logout routes are addressed by name, which nothing type-checks. The component checks `router.hasRoute` first, because an unresolvable name throws inside vue-router.
- Pinned entries are removed from the dropdown menus so they don't appear twice.
- Only the first part of the template was available, so the template details aren't covered here.
