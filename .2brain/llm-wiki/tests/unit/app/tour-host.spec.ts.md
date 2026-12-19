---
source: tests/unit/app/tour-host.spec.ts
generated_at: 2026-12-19T06:35:02.898190+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tour-host.spec.ts

## Purpose
Vitest unit spec for `AppTourHost.vue`, the component that decides when a guided tour opens. It covers two triggers: the welcome tour on a browser's first sign-in, and a `?tour=` query parameter. The tour runner (`useTour`) is mocked, so driver.js behavior is left to a separate `tours.spec.ts`.

## Key elements
- `startTour` / `seen`: a `vi.fn` that resolves `true`, and a `Set<string>` of tour ids. Together they stand in for `useTour()`, which `vi.mock` replaces with `{ startTour, hasSeen }`.
- `makeRouter()`: builds a memory-history router with a `Home` route (`/`) and a `Login` route (`/login`), both using a stub page.
- `mountHost(path)`: pushes `path`, mounts `AppTourHost` with the router, awaits `flushPromises`, and returns `{ router, wrapper }`.
- `signIn(rules)`: sets `viewer` on `useSessionStore()` and calls `setAbilities` with `rules` tenant rows (`['read', 'Product', { tenantId: 't1' }]`) and an empty `platform` list.
- `beforeEach`: installs a fresh Pinia, clears `startTour` calls, and empties `seen`.

Test cases in `describe('AppTourHost')`:
- A signed-in account that hasn't seen the tour gets `startTour('welcome')`.
- A guest gets no tour.
- A signed-in account with zero ability rules gets no tour. The comment gives the reason: the menu the tour points at renders from the abilities.
- A tour already marked seen is not reopened.
- No tour opens on `/login`, even when signed in.
- `/?tour=welcome&page=2` starts `welcome` and strips `tour`, leaving `{ page: '2' }`.
- `/?tour=nonsense` starts nothing and leaves the query empty.

## Relationships
This file has no graph neighbors, so it has no tracked dependency-graph relationships. It imports the component under test (`AppTourHost.vue`), mocks the `use-tour.ts` module, and uses the session store to simulate sign-in and abilities.

## Notes
- The router needs routes named `Home` and `Login`, which the file's comment says the shell expects. The "no tour on sign-in screen" behavior is tested via the `/login` path.
- `signIn(0)` is how the "abilities not yet arrived" state is simulated.
