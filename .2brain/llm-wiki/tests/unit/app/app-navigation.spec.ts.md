---
source: tests/unit/app/app-navigation.spec.ts
generated_at: 2026-12-14T08:54:40.853257+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-navigation.spec.ts

## Purpose
Unit spec for `AppNavigation.vue`. It pins the property that a menu entry is shown exactly when the router would let the visitor enter the route it points at. The nav reads `meta.access` (and `meta.can`) off the resolved route instead of keeping its own visibility flags, and these tests would catch a reintroduced flag. The file is guarded by a `// requires-module: notes` header.

## Key elements
- **Mocked `@/modules`**: three invented domains (`staff-domain`, `public-domain`, `member-domain`) replace the real registry. Together they cover the three visibility classes and the three sections (bar, account menu, admin menu). Their `order` values are deliberately out of sequence so the sort is actually exercised.
  - `staff-domain`: admin-section entries `StaffThing`, `GroupedFirst`, `GroupedSecond` (which share a `group` heading) and `OthersThing`. It also holds `LateThing`, a public entry ranked near the end of `main`.
  - `public-domain`: `PublicThing`.
  - `member-domain`: account-section `MemberThing` (with a badge) and `PinnedThing`. `PinnedThing` is `pinned: true` and has a badge and a `detail` text, so it is lifted onto the bar.
- **Mutable mock state** (refs the tests can change):
  - `held`: the `"action subject"` rules that the session's `can` answers with.
  - `session`: `isAuth`, `viewer` and `can`.
  - `registeredRoutes`: drives `router.hasRoute`, with `Login` and `Signup` by default.
  - `currentRoute`.
  - `routeAccess` and `routePermission`: per-route `meta.access` and `meta.can`.
  - `memberCount`, `pinnedCount` and `pinnedDetail`: badge and detail values.
  - `drafts`: the set of languages that `isDraftLanguage` reports as drafts.
- **Spies**: `pushSpy` and `replaceSpy` are shared across `useRouter()` calls. `persistLocalePreference` backs the mocked `sessionCredential().persistLocale`.
- **Other mocks**:
  - `vue-i18n`: `t` echoes `key` or `key:count`, and `te` always returns true.
  - `vue-router`: a stub `RouterLink`, `useRoute`, and `useRouter` with `push`, `replace`, `resolve` and `hasRoute`.
  - The session module (imported as `@/infrastructure/session.ts`).
  - The locale-overrides module (imported as `@/infrastructure/locale-overrides.ts`): only `isDraftLanguage` is overridden.
- **`Glyph`**: an `aria-hidden` SVG stub, created with `vi.hoisted` because the module mock reads it eagerly.
- **`mountNav(contributions)`**: mounts `AppNavigation` with Pinia and Vuetify. It provides `SLOTS_KEY` with the given slot contributions and stubs `VAppBar`, `VNavigationDrawer`, `VMenu` and `VTooltip` so their content is always rendered. It attaches to `document.body` so focus works, and returns `{ wrapper, text }`.
- **`isHidden(wrapper, label)`**: true when the app bar renders no `a` or `button` carrying the label.

## Relationships
This file has no dependency-graph neighbors. It imports the component under test, the i18n, slots, Vuetify and guard-type modules, and `@guebbit/js-toolkit` directly, but none of these are tracked as graph relationships.

## Notes
- The modules are invented on purpose. Naming real domains such as `products` or `cart` in a platform spec would move the manifest's coupling from `src/` into `tests/`, so deleting a domain would break an unrelated test (see `docs/understand/modules.md`, "Deleting a domain").
- The header says that checking that every real module's entry points at a declared route is a separate, registry-driven invariant, kept outside this file.
- The auth links are `v-if`-ed rather than `v-show`-hidden. A hidden-but-present button stays in the tab order, so "hidden" here means absent from the DOM.
- The `VMenu` and `VTooltip` stubs render their content eagerly, so menu entries can be asserted without clicking.
- `replaceSpy` is cleared by a reset, so it is set up in `beforeEach`.
- The `Login` and `Signup` links appear only if `router.hasRoute` finds them. Setting `registeredRoutes` to `[]` models a build without the account module.
