---
source: tests/unit/app/tour-host.spec.ts
source_sha256: 3f6648a31d9c1dc5b66bc36f1850de5ec4dd19434ef3df3c402f59986919b085
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:29:59.735981+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tour-host.spec.ts

## Purpose
Unit tests for `AppTourHost.vue`, the component that decides when a guided tour opens. It covers two triggers: the welcome tour on a browser's first sign-in, and a `?tour=` query parameter. The `useTour` composable is mocked, so the tour library's own behavior is left to a separate spec.

## Key elements
- `startTour` / `seen`: a `vi.fn` that resolves `true`, and a `Set<string>` of tour ids reported as already seen. Both are exposed through a mocked `useTour` (`startTour`, `hasSeen`). The mock replaces the `use-tour.ts` module under `app/tours`.
- `makeRouter()`: builds a memory-history router with `Home` (`/`) and `Login` (`/login`) routes. Both use a stub page component.
- `mountHost(path)`: pushes the path, mounts `AppTourHost` with the router, flushes promises, and returns `{ router, wrapper }`.
- `signIn(rules)`: sets a viewer on the session store and calls `setAbilities` with `rules` tenant rules and no platform rules. The rows are packed as `[action, subject, conditions]`.
- `beforeEach`: installs a fresh Pinia, clears `startTour`, and empties `seen`.

Test cases:
- A signed-in account that hasn't seen the tour gets `startTour('welcome')`.
- A guest gets no tour.
- An account with zero abilities gets no tour, because the menu the tour points at renders from abilities.
- A tour already in `seen` is not reopened.
- No tour opens on `/login`.
- `/?tour=welcome&page=2` starts `welcome` and leaves the query as `{ page: '2' }`.
- `/?tour=nonsense` starts nothing and leaves the query as `{}`.

## Relationships
This file has no graph neighbors. It imports the component under test, the session store, and `vue-router`, Pinia and `@vue/test-utils` for the harness, but none of these are tracked as dependency-graph neighbors.

## Notes
- The route names `Home` and `Login` mirror what the shell expects. The sign-in exclusion depends on the `Login` name.
- Zero rules counts as "abilities not arrived yet", so `signIn(0)` simulates that state.
