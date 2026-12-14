---
source: tests/unit/app/tour-host.spec.ts
generated_at: 2026-12-14T08:59:26.912541+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tour-host.spec.ts

## Purpose
Vitest unit spec for `AppTourHost.vue`, the component that decides when a guided tour opens. It covers two triggers: the welcome tour on a signed-in account's first visit, and a `?tour=` query parameter. The `useTour` composable is mocked, so the driver.js behavior is left to `tours.spec.ts`.

## Key elements
- `startTour` / `seen` / `vi.mock('@/app/tours/use-tour.ts')`: the mock replaces `useTour` with a spy `startTour`, which resolves `true`, and a `hasSeen(id)` backed by a `Set`.
- `makeRouter()`: memory-history router with `Home` (`/`) and `Login` (`/login`) routes, both rendering a stub page.
- `mountHost(path)`: pushes the path, mounts `AppTourHost` with the router, flushes promises, and returns `{ router, wrapper }`.
- `signIn(rules)`: sets `viewer` on the `useSessionStore` and calls `setAbilities` with `rules` packed tenant rules and empty platform rules.
- `beforeEach`: creates a fresh Pinia, clears the `startTour` calls, and empties `seen`.

Test cases:
- A signed-in account that hasn't seen the tour gets `startTour('welcome')`.
- A guest triggers no tour.
- An account with zero ability rules triggers no tour, because the menu the tour points at renders from the abilities.
- A tour already in `seen` is not reopened.
- No tour opens on `/login`.
- `?tour=welcome&page=2` starts `welcome` and leaves the query as `{ page: '2' }`.
- `?tour=nonsense` starts nothing and leaves an empty query.

## Relationships
This file has no graph neighbors. It imports the component under test (`AppTourHost.vue`), the session store (`useSessionStore`), and the real `vue-router` and `pinia`, and it replaces the `useTour` composable with a mock. These are plain imports and are not tracked as dependency-graph edges.

## Notes
- The router must name the sign-in route `Login`, as the shell expects. The "not on the sign-in screen" test relies on that name.
- `signIn(0)` models an account whose abilities have not yet arrived.
- Rules are packed as `[action, subject, conditions]` rows, matching the `abilities` of `GET /account`.
