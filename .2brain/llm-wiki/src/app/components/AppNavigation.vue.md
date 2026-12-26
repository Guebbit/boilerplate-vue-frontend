---
source: src/app/components/AppNavigation.vue
source_sha256: ecc591e9774e8aa9f01f49061ca8defbf1de8201a513236e7425154d2d3c75c6
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-24T23:17:56.081635+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavigation.vue

## Purpose
The app shell's navigation component. It builds the nav entries from the shell's own `Home` entry plus the entries contributed by enabled modules through the kernel registry. It filters them by what the current visitor may access, and renders them as the desktop app bar, the account and admin menus, "pinned" buttons beside the account menu, and a right-hand phone drawer. The shell names no domain modules, so removing a module also removes its menu entry.

## Key elements
- **`shellNavEntries`**: the shell's own entries. Only `Home` is visible in the provided portion.
- **`navSections`**: `groupNavigation([...shellNavEntries, ...collectModuleNavigation(enabledModules)])`. Entries are grouped into `main`, `account` and `admin` sections.
- **`badgeCounts` / `badgeDetails`**: maps built once from each entry's `badge()` and `detail()` accessors. The accessors are called once, not inside a computed, because they may start watchers or fetches.
- **`visibleSections`**: a computed that keeps only entries where `canAccess(router.resolve({ name }).meta, visitor)` passes. It maps them to `AppNavItem`s with a localized title (`t(label, plural ?? 1)`), a locale-aware `to` from `routerLinkI18n`, and a badge and detail. A zero badge or an empty detail becomes `undefined`.
- **`pinnedItems` / `menuItems`**: `pinnedItems` holds the pinned entries from the account and admin sections. `menuItems` holds the rest of those two sections, so no entry shows twice.
- **`accountBadge`**: the first badge found among the unpinned account entries. The account menu shows it while closed.
- **`hasSignIn` / `hasSignUp`**: check `router.hasRoute(...)` so a build without the account module shows no auth buttons.
- **`logout`**: pushes to the `Logout` route if it exists, otherwise to `Home`.
- **`showWelcomeTour` / `toursEnabled`**: pushes `?tour=WELCOME_TOUR_ID` onto the current query. `readToursEnabled()` is read once, and the menu entry exists only when tours are enabled.
- **`drawer`, `hamburger`, `DRAWER_ID`**: phone drawer state. A watcher moves focus to the drawer's first focusable element on open and back to the hamburger on close (WCAG 2.4.3), after `nextTick`.
- **`toggleTheme`**: flips light/dark through Vuetify's `theme.change`, then saves the choice with `writeThemePreference`. A rejected theme change is reported through the logger.
- **`appBarSlot`**: `useSlot('app-bar')`, the components modules contribute to the bar, such as the notifications bell.
- **`useLanguageSwitch()`**: supplies the language choices for the phone drawer.
- **Template**: a `v-app-bar` with the brand logo linking to `Home`. The rest of the template is outside the provided portion.

## Relationships
- **`src/infrastructure/utils/logger.ts`**: imported as `* as logger`. It is used only in `toggleTheme`, where a failed theme change is reported with `logger.error('theme change failed', error)`.

## Notes
- Entries have no visibility flag. Visibility comes from each resolved route's `meta.access`, so the menu matches what the router would allow.
- A section whose entries are all inaccessible comes back empty, and the chrome for it (staff menu, drawer heading) does not render.
- Shell and module entries share one `order` scale spaced by tens, so they can interleave.
- Route names such as `Logout` and the sign-in and sign-up routes are plain strings the type system doesn't check. The component guards them with `router.hasRoute`, because `router.resolve` on an unknown name throws.
- The badge and detail ternaries use `||` on purpose, so a `0` badge renders as no badge. ESLint's `prefer-nullish-coalescing` is disabled there.
