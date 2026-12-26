---
source: tests/unit/app/app-navigation.spec.ts
source_sha256: c76dd24a09640ed5e85ec28d8cdd2fdc51ffd5ff8ca14c3e481aefb886647f9e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:49:25.186361+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-navigation.spec.ts

## Purpose
Unit spec for `AppNavigation.vue`. It pins the property that a menu entry is shown exactly when the router would let the visitor enter the route it points at. The nav reads `meta.access` (and `meta.can`) from the resolved route and has no visibility flags of its own, so the two can't drift. The spec also checks ordering and which section (bar, account menu, admin menu) each entry lands in.

## Key elements
- **Mocked `@/modules`**: three invented domains (`staff-domain`, `public-domain`, `member-domain`) replace the real registry. They cover the three visibility classes and the three sections (bar, `account`, `admin`). `order` values are deliberately out of declaration order so the sort is actually exercised.
  - The staff domain has an admin entry, a grouped pair that shares a `group` heading, a separate "others" entry, and a public `LateThing` ranked near the end of `main`.
  - The member domain has a plain account entry with a `badge`. It also has a `pinned` entry that is lifted onto the bar and has both a `badge` and a `detail`.
- **Controllable state refs**:
  - `held`: the `"action subject"` rules that the mocked `can` answers from.
  - `registeredRoutes`: drives `router.hasRoute` for `Login` and `Signup`.
  - `currentRoute`: what `useRoute()` reports.
  - `memberCount`, `pinnedCount` and `pinnedDetail`: the live values behind the badges and detail text.
- **`routeAccess` / `routePermission`**: tables the mocked `router.resolve` uses to return `meta.access` and `meta.can` per route name.
- **`session`**: mocked session store with `isAuth`, `viewer` and a `can` that reads `held`.
- **`persistLocalePreference`, `pushSpy`, `replaceSpy`**: spies for locale persistence, `router.push` and `router.replace`. `replaceSpy` is for the language switch re-entering the current route. They are shared across `useRouter()` calls.
- **`drafts`**: the set of languages that the mocked `isDraftLanguage` reports as drafts.
- **`mountNav(contributions)`**: mounts `AppNavigation` with Pinia and Vuetify. It provides `SLOTS_KEY` contributions, stubs `VAppBar`, `VNavigationDrawer`, `VMenu` and `VTooltip` so their content always renders, and attaches to `document.body` so focus works. It returns `{ wrapper, text }`.
- **`isHidden(wrapper, label)`**: asserts that no `a` or `button` in the header carries the label. The auth links are `v-if`-ed rather than `v-show`-hidden, so "hidden" means absent from the DOM and out of the tab order.
- **`Glyph`**: a hoisted stub icon that renders `aria-hidden`.
- **Mocks**: `vue-i18n` (`t` echoes the key, and `key:count` when a count is given; `te` is always true), `vue-router`, the session module (`useSessionStore` and `sessionCredential`, whose `persistLocale` is the only member used) and the locale-overrides module (which overrides `isDraftLanguage`).

## Relationships
This file has no tracked dependency-graph neighbors. It imports `AppNavigation.vue` (the component under test), `SLOTS_KEY` and the `Slots` type from `@/kernel/slots`, the Vuetify instance from `@/ui/vuetify`, `supportedLanguages` from `@/i18n`, the `RouteAccess` and `RoutePermission` types from `@/app/guards/authentications`, and `deleteCookie` from `@guebbit/js-toolkit`. It mocks `src/infrastructure/session.ts` and `src/infrastructure/locale-overrides.ts`.

## Notes
- The file starts with `// requires-module: notes`.
- The real modules are not named here on purpose. This keeps a platform spec from coupling to domains, so deleting a domain doesn't break an unrelated test (see `docs/understand/modules.md`, "Deleting a domain").
- The file's header says the invariant that every real module's entry points at a route it declares is covered separately, by a registry-driven spec.
- `replaceSpy` is described as being answered in `beforeEach`, since a reset empties it.
- Overlay stubs render their content eagerly, so menu entries can be asserted without clicking.
