---
source: tests/unit/app/app-navigation.spec.ts
source_sha256: 9db3703568a07ece2b85bb5fd3406cb2ef6bd942c78a22ddbdd2f7ab0b8a5450
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:28:02.106425+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-navigation.spec.ts

## Purpose
Unit spec for `AppNavigation.vue`. It pins the rule that a menu entry is shown exactly when the router would let the visitor enter the route it points at. The nav reads `meta.access` (and `meta.can`) from the resolved route and has no visibility flags of its own, so these cases catch anyone who reintroduces one. It also checks ordering and which section an entry lands in: the bar, the account menu or the admin menu.

## Key elements
- **Mocked `@/modules`**: three invented domains stand in for the real registry.
  - `staff-domain` has admin-section entries (a single entry, a two-entry group under a shared heading, and a trailing entry). It also has a public `LateThing` entry with `order` 95.
  - `public-domain` has one public entry.
  - `member-domain` has an account-section entry with a badge, plus a `pinned` entry with a badge and detail text.
  - `order` values are deliberately out of declaration order, so the sort is exercised.
- **Mutable test state (refs)**:
  - `held` holds the `"action subject"` rules the mocked `can` answers with.
  - `session` is the mocked store (`isAuth`, `viewer`, `can`).
  - `registeredRoutes` controls `router.hasRoute`, and so whether `Login` and `Signup` are offered.
  - `currentRoute` is what `useRoute()` returns.
  - `memberCount`, `pinnedCount` and `pinnedDetail` are the live badge and detail values.
  - `drafts` is the set of draft languages.
- **`routeAccess` / `routePermission`**: per-route-name tables that the mocked `router.resolve` returns as `meta.access` and `meta.can`.
- **Module mocks**:
  - `vue-i18n`: `t` echoes the key, or `key:count` for plural calls. `te` always returns true.
  - `vue-router`: provides `pushSpy` and `replaceSpy`, plus a `RouterLink` stub.
  - The session module (`src/infrastructure/session.ts`): provides the store and a `sessionCredential` whose `persistLocale` calls `persistLocalePreference`.
  - The locale-overrides module (`src/infrastructure/locale-overrides.ts`): keeps the real exports but overrides `isDraftLanguage`.
- **`Glyph`**: a hoisted `aria-hidden` SVG stub used as the icon.
- **`mountNav(contributions)`**: mounts `AppNavigation` with the slots injected under `SLOTS_KEY`, Pinia and Vuetify. It stubs `VAppBar`, `VNavigationDrawer`, `VMenu` and `VTooltip` so their content always renders. It is attached to `document.body` so focus works. It returns `{ wrapper, text }`.
- **`isHidden(wrapper, label)`**: checks that no `a` or `button` in the header carries the label. Auth links are `v-if`-ed rather than `v-show`-hidden, so a hidden control can't stay in the tab order.

## Relationships
The dependency graph lists no neighbours, so this spec has no tracked interactions with other files. Its imports are the component under test (`AppNavigation`), `@/kernel/slots` (`SLOTS_KEY`, `Slots`), `@/ui/vuetify`, `@/i18n` (`supportedLanguages`) and the `RouteAccess` / `RoutePermission` types from `@/app/guards/authentications`.

## Notes
- The mocked modules are invented on purpose. Naming real domains such as `products`, `cart` or `admin` in a platform spec would move the coupling the manifest removed from `src/` into `tests/`.
- The file declares `// requires-module: notes` on its first line.
- `replaceSpy` is emptied by a reset, so it is re-answered in `beforeEach`.
- `vi.mock` is hoisted above the file body. Values the mock factories read eagerly (`Glyph`, `drafts`) therefore go through `vi.hoisted`.
