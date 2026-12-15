---
source: tests/unit/app/tour-host.spec.ts
generated_at: 2026-12-14T12:14:00.504818+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/tour-host.spec.ts

## Purpose
Unit tests for `AppTourHost.vue`, the component that decides when a guided tour opens. It covers two triggers: the welcome tour on a signed-in account's first visit, and a `?tour=` query parameter. The `useTour` composable is mocked, so driver.js behavior is left to a separate `tours.spec.ts`.

## Key elements
- `startTour` / `seen`: a `vi.fn` that resolves `true`, and a `Set<string>` of tour ids reported as already seen. Both are exposed through the mocked `useTour` (`startTour`, `hasSeen`), mocked via the `@/app/tours/use-tour.ts` import path.
- `makeRouter()`: builds a memory-history router with `Home` (`/`) and `Login` (`/login`) routes. The route names are the ones the shell expects.
- `mountHost(path)`: pushes the path, mounts `AppTourHost` with the router, flushes promises, and returns `{ router, wrapper }`.
- `signIn(rules)`: sets a viewer on `useSessionStore()` and calls `setAbilities` with `rules` tenant rules (packed `[action, subject, conditions]` rows) and an empty `platform` list. `signIn(0)` means the abilities have not arrived.
- `beforeEach`: installs a fresh Pinia, then clears `startTour` and `seen`.

## Test cases
- Starts `welcome` for a signed-in account that hasn't seen it.
- Does nothing for a guest.
- Does nothing while the abilities are empty. The comment says the tour's target menu renders from them.
- Does nothing if `welcome` is already seen.
- Does nothing on `/login`, even when signed in.
- `/?tour=welcome&page=2` starts `welcome` and leaves the query as `{ page: '2' }`.
- `/?tour=nonsense` starts nothing and clears the query.

## Relationships
This file has no dependency-graph neighbors. It is a standalone spec that imports `AppTourHost.vue` (the component under test), the session store (`useSessionStore`) to simulate sign-in and abilities, and replaces `useTour` with a mock.

## Notes
- `vi.mock` is hoisted by Vitest. The mock factory only references `startTour` and `seen` inside a function body, so it reads them after they are initialized.
- The welcome-tour condition is "signed in and abilities loaded", not just "signed in". Abilities are counted by the number of tenant rules.
