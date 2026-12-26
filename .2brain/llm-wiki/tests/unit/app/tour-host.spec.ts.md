---
source: tests/unit/app/tour-host.spec.ts
source_sha256: 3f6648a31d9c1dc5b66bc36f1850de5ec4dd19434ef3df3c402f59986919b085
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:51:24.910041+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tour-host.spec.ts

## Purpose
Unit tests for `AppTourHost.vue`, the component that decides when a guided tour opens. It covers two triggers: the welcome tour on a signed-in account's first visit, and a `?tour=` query parameter. The `useTour` composable is mocked, so the tour library's own behavior is tested elsewhere.

## Key elements
- `startTour` / `seen`: a `vi.fn` that resolves `true`, and a `Set<string>` of tour ids reported as already seen. Both are exposed through a mocked `useTour()` (`startTour`, `hasSeen`). `beforeEach` clears them.
- `makeRouter()`: builds a memory-history router with `Home` (`/`) and `Login` (`/login`) routes. The route names are the ones the shell expects.
- `mountHost(path)`: pushes the path, mounts `AppTourHost` with the router, flushes promises, and returns `{ router, wrapper }`.
- `signIn(rules)`: sets `viewer` on the session store and calls `setAbilities` with `rules` packed tenant rows (`[action, subject, conditions]`) and an empty `platform` list.
- Test cases:
  - A signed-in account that hasn't seen it gets `startTour('welcome')`.
  - A guest gets nothing.
  - Zero abilities means nothing opens, because the menu the tour points at renders from the abilities.
  - A tour already seen is not reopened.
  - Nothing opens on `/login`.
  - `?tour=welcome&page=2` opens the tour and leaves the query as `{ page: '2' }`.
  - `?tour=nonsense` opens nothing and the query ends up `{}`.

## Relationships
This file has no graph neighbors. It is a standalone spec: it imports the component under test, the session store, and the router and test libraries directly, and nothing in the dependency graph links to it.

## Notes
- The tests assume the host waits for abilities to load. A signed-in account with zero rules counts as "not ready".
- The tests expect unknown `?tour=` ids to be dropped silently, with no error or tour.
