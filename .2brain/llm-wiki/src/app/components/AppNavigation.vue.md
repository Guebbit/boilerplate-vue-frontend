---
source: src/app/components/AppNavigation.vue
source_sha256: ecd460876dfcc71c0b7f48cbb8303ed960d00b04ed0d9e7348d3106ff2d9112a
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:02:00.981467+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavigation.vue

## Purpose
The app shell's navigation bar and phone drawer. It merges the shell's own nav entries with those contributed by enabled modules through the kernel registry. Each section is filtered by route access, and the result is rendered as the desktop bar (icon + label), the account and admin menus, `pinned` buttons beside the account menu, and the right-hand drawer used on phones. The shell does not know which domains exist, so removing a module also removes its menu entry.

## Key elements
- **`shellNavEntries`**: the shell's only own entry, `Home` (order 10). `order` is shared with module entries so the two sources can interleave.
- **`navSections`**: `groupNavigation([...shellNavEntries, ...collectModuleNavigation(enabledModules)])`. Entries are grouped into `main`, `account` and `admin`.
- **`badgeCounts` / `badgeDetails`**: Maps built once from the entries' `badge()` and `detail()` accessors. They are materialised once because accessors may start watchers or fetches.
- **`visibleSections`**: a computed that keeps only entries where `canAccess(router.resolve({name}).meta, {isAuth, can})` passes. It maps each entry to an `AppNavItem` with a translated title (`t(label, plural ?? 1)`), an i18n-aware `to`, `icon`, `pinned`, `group`, `badge` and `detail`. Zero badges and empty details become `undefined`.
- **`pinnedItems` / `menuItems`**: pinned entries from the account and admin sections become their own buttons. The two menus list only the unpinned remainder.
- **`accountBadge`**: the first badge among the unpinned account entries, shown on the account menu while it is closed.
- **`hasSignIn` / `hasSignUp`**: computed from `router.hasRoute(...)`, so a build without the account module shows no auth buttons.
- **`logout`**: pushes the `Logout` route, or `Home` if that route does not exist.
- **`showWelcomeTour`**: pushes the current query plus `tour=WELCOME_TOUR_ID`. `toursEnabled` is read once from runtime config and gates the menu entry.
- **`toggleTheme`**: toggles Vuetify light/dark, persists the choice with `writeThemePreference`, and logs a failed theme change.
- **`drawer` / `hamburger` / `DRAWER_ID`**: a watcher on `drawer` moves focus to the first focusable element in the drawer when it opens. When it closes, focus returns to the hamburger (WCAG 2.4.3).
- **`appBarSlot`**: `useSlot('app-bar')`, the components modules contribute to the bar (e.g. the notifications bell).
- **`useLanguageSwitch()`**: supplies the language choices rendered in the phone drawer.

## Relationships
- **`src/infrastructure/utils/logger.ts`**: imported as `* as logger`. It is used only in `toggleTheme`, which reports a rejected theme-change promise through the logger's `error` function.
- Child components: `AppLanguageSwitcher`, `AppNavMenu`, `AppNavBarLink` and `AppNavPinnedButton`.
- Kernel and infrastructure: `@/kernel/registry`, `@/kernel/slots`, `@/kernel/route-access` and `@/modules` for navigation. It also uses the session store, `runtime-config` and `theme-preference`.

## Notes
- Visibility is derived from the resolved route's `meta.access`, with no separate visibility flag on entries. The menu therefore shows what the router would let the visitor enter.
- An empty section renders no chrome (staff menu, drawer heading).
- `badgeCounts` and `badgeDetails` are keyed by entry `name`. The `||` instead of `??` is deliberate, so a zero badge renders as no badge.
- Route names such as `Logout` and the sign-in/sign-up names are plain strings with no type checking. This is why the component checks `router.hasRoute` first, since vue-router throws on an unresolvable name.
