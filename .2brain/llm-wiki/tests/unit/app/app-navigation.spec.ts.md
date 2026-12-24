---
source: tests/unit/app/app-navigation.spec.ts
source_sha256: c76dd24a09640ed5e85ec28d8cdd2fdc51ffd5ff8ca14c3e481aefb886647f9e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:26:12.906528+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-navigation.spec.ts

## Purpose
Unit spec for the `AppNavigation.vue` component. It pins the property that a menu entry is shown exactly when the router would let the visitor enter the route it points at. The nav reads `meta.access` (and `meta.can`) from the resolved route instead of carrying its own visibility flags, so a reintroduced flag would be caught here. It also checks what folds into which section (bar, account menu, admin menu) on desktop.

## Key elements
- **Mocked `@/modules`**: three invented domains (`staff-domain`, `public-domain`, `member-domain`) replace the real registry. They cover the three visibility classes and the three sections (bar, `account`, `admin`). Their `order` values are deliberately out of sequence so sorting is actually exercised.
  - Entries include a grouped pair under a shared `group` heading with a stranger after them, a late public entry from the first module, and a `pinned` entry. The pinned entry is lifted from the account menu onto the bar and has a badge count and detail text.
- **Mutable mock state**: refs that let each test change the scenario.
  - `held` is the list of `"action subject"` rules.
  - `session` is the mocked session store (`isAuth`, `viewer`, `can`).
  - `registeredRoutes` controls `router.hasRoute` for `Login` and `Signup`.
  - `currentRoute` is what `useRoute()` returns.
  - `memberCount`, `pinnedCount` and `pinnedDetail` feed the badges and detail text.
  - `drafts` feeds `isDraftLanguage`.
- **`routeAccess` / `routePermission`**: tables that the mocked `router.resolve` uses to return `meta.access` and `meta.can` per route name.
- **Mocks**:
  - `vue-i18n`: `t` echoes the key, or `key:count` when a count is passed. `te` always returns true.
  - `vue-router`: `push` and `replace` are spies, `resolve` and `hasRoute` are fakes, and `RouterLink` is a stub.
  - The infrastructure session module (`useSessionStore`, `sessionCredential`): `sessionCredential` returns a `persistLocale` that calls the `persistLocalePreference` spy.
  - The infrastructure locale-overrides module: overrides `isDraftLanguage` only.
- **`Glyph`**: a hoisted `aria-hidden` SVG stub standing in for lucide icons.
- **`mountNav(contributions)`**: mounts `AppNavigation` with Pinia, Vuetify and a provided `SLOTS_KEY` value. `VAppBar`, `VNavigationDrawer`, `VMenu` and `VTooltip` are stubbed so their content always renders. The component is attached to `document.body` so focus works. It returns `{ wrapper, text }`.
- **`isHidden(wrapper, label)`**: asserts that no control carries the label. The auth links are `v-if`-ed rather than `v-show`-hidden, so "hidden" means absent from the DOM.

## Relationships
This file has no graph neighbors. It imports the nav component under test, the slots key and types, the Vuetify instance, the supported languages and the route access types, but none of these are tracked as dependency-graph neighbors.

## Notes
- The modules are invented on purpose. Naming real domains in a platform spec would move the coupling the manifest removed from `src/` into `tests/`. Deleting a domain would then break an unrelated test.
- The `// requires-module: notes` marker is on the first line.
- `vi.mock` is hoisted, so values the factories read eagerly (`Glyph`, `drafts`) are created with `vi.hoisted`.
- `replaceSpy` is reset in `beforeEach`, because a reset empties it.
