---
source: src/app/tours/catalogue.ts
source_sha256: b261df6bf972d2b7fe1fe63d08878a4a543602d197b2f55db119a8f2898a398d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:05:20.623880+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/catalogue.ts

## Purpose
Defines the guided-tour catalogue: which tours exist, their versions, and the steps the shell itself owns (the app bar). Module-contributed steps and definitions are merged in, and steps that cannot be shown are dropped. It contains only pure functions. See `docs/understand/tours.md`.

## Key elements
- `WELCOME_TOUR_ID` (`'welcome'`): the id of the tour that opens automatically after a first sign-in and from the account menu.
- `catalogueOf(moduleTours)`: returns the module tour definitions plus the shell's `welcome` (`{ version: 1, auto: true }`). Throws an `Error` if a module declares `welcome`.
- `TOURS`: the catalogue for this build, computed once as `catalogueOf(collectModuleTourDefinitions(enabledModules))`.
- `isKnownTour(tourId)`: `Object.hasOwn(TOURS, tourId)`. Unknown values, such as a stray `?tour=`, are ignored.
- `SHELL_STEPS` (private): the welcome tour's steps for the app bar. Their targets are `nav-main`, `menu-toggle`, `admin-menu` and `user-menu`, with `order` 10, 10, 20 and 90. Titles and bodies are i18n keys under `tours.*`.
- `ALL_STEPS` (private): `SHELL_STEPS` plus `collectModuleTours(enabledModules)`.
- `tourSelector(target)`: returns the CSS selector `[data-tour="<target>"]`.
- `stepsOfTour(tourId, steps = ALL_STEPS)`: filters to one tour and sorts by `order`. Steps with no `order` go last.
- `visibleSteps(steps, isVisible)`: keeps the steps whose `target` passes the supplied visibility predicate.

## Relationships
The dependency graph lists no neighbors, so there are no graph-level interactions to document. The file's imports are `@/kernel/registry` (`collectModuleTourDefinitions`, `collectModuleTours`, and the `AppTourDefinition` and `AppTourStep` types) and `@/modules` (`enabledModules`, the source of module tours).

## Notes
- The `welcome` id is reserved for the shell. A module that declares it makes `catalogueOf` throw, and because `TOURS` is built at module load, that error surfaces at import time.
- Per-role behavior has no explicit logic. Anchors that a role or device never renders (no admin menu, no desktop bar on a phone) are filtered out by `visibleSteps`.
- `nav-main` and `menu-toggle` share `order: 10`, so their relative order depends on the sort. `toSorted` is stable, so source order decides.
