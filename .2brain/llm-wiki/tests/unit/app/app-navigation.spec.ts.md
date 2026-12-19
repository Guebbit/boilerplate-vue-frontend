---
source: tests/unit/app/app-navigation.spec.ts
source_sha256: 9db3703568a07ece2b85bb5fd3406cb2ef6bd942c78a22ddbdd2f7ab0b8a5450
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:32:52.443937+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-navigation.spec.ts

## Purpose
Unit spec for the `AppNavigation` component (`src/app/components/AppNavigation.vue`). It pins the property that a nav entry is shown exactly when the router would let the visitor enter the route it points at. The nav reads `meta.access` (and `meta.can`) off the resolved route instead of keeping its own visibility flags, and these cases would catch a reintroduced flag. It also checks ordering by `order` and which section (bar, account menu, admin menu) each entry lands in.

## Key elements
- **Mocked `@/modules`**: three invented domains stand in for the real registry.
  - `staff-domain` has admin-section entries (`StaffThing`, a `GroupedFirst`/`GroupedSecond` pair sharing a group heading, `OthersThing`) and a public `LateThing` with a late `order`.
  - `public-domain` has the public `PublicThing`.
  - `member-domain` has the account-section `MemberThing` (with a badge) and `PinnedThing`. `PinnedThing` is `pinned: true`, so it sits on the bar and carries a badge and detail text.
  - `order` values are deliberately out of declaration order, so the sort is really exercised.
- **Reactive test state**:
  - `held`: the `"action subject"` rules the mocked session's `can` answers with.
  - `session`: mocked store with `isAuth`, `viewer` and `can`.
  - `registeredRoutes`: drives `router.hasRoute` for `Login` and `Signup`.
  - `currentRoute`: what `useRoute()` reports.
  - `routeAccess` and `routePermission`: per-route `meta.access` and `meta.can`.
  - `memberCount`, `pinnedCount` and `pinnedDetail`: live badge and detail values.
- **Mocks**:
  - `vue-i18n`: `t` echoes the key, or `key:count` when given a count. `te` always returns true.
  - `vue-router`: `RouterLink`, `useRoute`, and `useRouter` with `push` (`pushSpy`), `replace` (`replaceSpy`), `resolve` and `hasRoute`.
  - `src/infrastructure/session.ts`: `useSessionStore` and a `sessionCredential` whose `persistLocale` calls `persistLocalePreference`.
  - `src/infrastructure/locale-overrides.ts`: `isDraftLanguage` reads the `drafts` set; the rest of the module is real.
  - `Glyph`: a hoisted stub icon rendered as an `aria-hidden` svg.
- **`mountNav(contributions?)`**: mounts `AppNavigation` with Pinia, Vuetify and the `SLOTS_KEY` provide. It attaches to `document.body` so focus works, and returns `{ wrapper, text }`.
  - It stubs `VAppBar`, `VNavigationDrawer`, `VMenu` and `VTooltip` so their lazy or teleported content always renders.
- **`isHidden(wrapper, label)`**: asserts a control is absent from the DOM (the auth links use `v-if`, not `v-show`, so they stay out of the tab order).

## Relationships
No graph neighbors are listed, so this spec has no tracked dependency-graph links. Its imports show it relies on `supportedLanguages` from `@/i18n`, `SLOTS_KEY` and `Slots` from `@/kernel/slots`, the Vuetify instance from `@/ui/vuetify`, and the `RouteAccess` and `RoutePermission` types from `@/app/guards/authentications`.

## Notes
- The file is tagged `// requires-module: notes`.
- The mocked modules are invented on purpose. Naming real domains (`products`, `cart`, `admin`) in a platform spec would put back the coupling the module manifest removed, so deleting a domain would break unrelated tests (see `docs/understand/modules.md`, "Deleting a domain").
- `vi.mock` is hoisted above the file body, so values the mock factories read eagerly (`Glyph`, `drafts`) are created with `vi.hoisted`.
- `replaceSpy` records the re-entry of the current route under the new locale on a language switch. The comment says it "answers in `beforeEach`", since a reset empties it.
- `deleteCookie` is imported from `@guebbit/js-toolkit`.
