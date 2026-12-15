---
source: tests/unit/app/app-navigation.spec.ts
generated_at: 2026-12-14T12:07:21.039388+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-navigation.spec.ts

## Purpose
Unit spec for the `AppNavigation` component (`src/app/components/AppNavigation.vue`). It pins the property that a menu entry is shown exactly when the router would let the visitor enter the route it points at. The nav reads `meta.access` (and `meta.can`) from the resolved route and has no visibility flags of its own, so these cases would catch anyone reintroducing a flag. It also covers which section each entry lands in (bar, account menu, admin menu) and the ordering by `order`.

## Key elements
- **Mocked `@/modules`**: replaces the real registry with three invented domains (`staff-domain`, `public-domain`, `member-domain`). Together they cover the three visibility classes and the three sections. The member domain also contributes a `pinned` entry (`PinnedThing`) that is lifted onto the bar and shows a count badge and detail text. `order` values are deliberately out of declaration order so the sort is actually exercised. The staff domain includes two entries that share a `group` heading, followed by an ungrouped entry, and a public `LateThing` from the first-registered module.
- **Reactive test state**:
  - `held`: the `"action subject"` rules the mocked session grants.
  - `session`: mocked store with `isAuth`, `viewer` and `can`.
  - `registeredRoutes`: the routes `router.hasRoute` reports (default `Login` and `Signup`).
  - `currentRoute`: what `useRoute()` returns.
  - `routeAccess` / `routePermission`: per-route `meta.access` and `meta.can`.
  - `memberCount`, `pinnedCount`, `pinnedDetail`: live badge and detail values.
  - `drafts`: the set of languages treated as drafts.
- **Spies**: `pushSpy` and `replaceSpy` capture `router.push` and `router.replace`. `persistLocalePreference` captures the credential's `persistLocale`.
- **Module mocks**:
  - `vue-i18n`: `t` echoes the key and appends `:count` for plurals. `te` always returns true.
  - `vue-router`: `RouterLink` is a plain `<a>`, and `resolve` returns the meta built from `routeAccess` and `routePermission`.
  - `@/infrastructure/session.ts`: provides `useSessionStore` and `sessionCredential`.
  - `@/infrastructure/locale-overrides.ts`: real module with `isDraftLanguage` overridden.
- **`Glyph`**: a `vi.hoisted` icon stub that renders `<svg aria-hidden="true">`.
- **`mountNav(contributions)`**: mounts `AppNavigation` with a fresh Pinia, Vuetify, and the `SLOTS_KEY` provide. It stubs `VAppBar`, `VNavigationDrawer`, `VMenu` and `VTooltip` so overlay content renders eagerly. It uses `attachTo: document.body` so focus works. It returns `{ wrapper, text }`.
- **`isHidden(wrapper, label)`**: asserts that no `a` or `button` in the header carries the label. This means absence from the DOM, not just visual hiding.

## Relationships
No graph neighbours are listed. The file imports and tests `AppNavigation`, and uses `supportedLanguages` from `@/i18n`, `SLOTS_KEY` and `Slots` from `@/kernel/slots`, the Vuetify instance from `@/ui/vuetify`, and the `RouteAccess` and `RoutePermission` types from `@/app/guards/authentications`. It also uses `deleteCookie` from `@guebbit/js-toolkit`. A language switcher component is mounted as a child of the nav. Per the header comment, the check that each real module's entry points at a declared route lives in a separate registry-driven spec under `tests/cross-cutting/`.

## Notes
- The file starts with `// requires-module: notes`.
- Real module names are avoided on purpose. Naming `products`, `cart` or `admin` in a platform spec would move the manifest's coupling into `tests/`, and deleting a domain would then break an unrelated test (see `docs/understand/modules.md`, "Deleting a domain").
- Auth links are `v-if`-ed rather than `v-show`-hidden, because a hidden-but-present button stays in the tab order.
- Setting `registeredRoutes` to exclude `Login` and `Signup` simulates a build with no account module. The shell checks `router.hasRoute` before offering those links.
- `replaceSpy` is reset and re-answered in `beforeEach`.
