---
source: src/app/tours/catalogue.ts
source_sha256: b261df6bf972d2b7fe1fe63d08878a4a543602d197b2f55db119a8f2898a398d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:53:10.113275+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/tours/catalogue.ts

## Purpose
Defines the guided-tour catalogue: which tours exist, their versions, and the steps owned by the shell itself (the app bar). It merges these with tours and steps declared by enabled modules and filters out steps that cannot be shown. It contains pure functions only (see `docs/understand/tours.md`).

## Key elements
- `WELCOME_TOUR_ID` (`'welcome'`): id of the tour that opens automatically after a first sign-in and from the account menu.
- `catalogueOf(moduleTours)`: returns the module tour definitions plus the shell's `welcome` tour (`{ version: 1, auto: true }`). It throws an `Error` if a module declares `welcome`.
- `TOURS`: the catalogue for this build, computed once at load as `catalogueOf(collectModuleTourDefinitions(enabledModules))`.
- `isKnownTour(tourId)`: `Object.hasOwn(TOURS, tourId)`. Unknown `?tour=` values are ignored silently.
- `SHELL_STEPS` (private): the welcome tour's app-bar steps, with targets `nav-main`, `menu-toggle`, `admin-menu` and `user-menu`. Titles and bodies are i18n keys under `tours.*`, and each step has an `order`.
- `ALL_STEPS` (private): `SHELL_STEPS` plus `collectModuleTours(enabledModules)`.
- `tourSelector(target)`: returns `[data-tour="<target>"]`.
- `stepsOfTour(tourId, steps = ALL_STEPS)`: filters to one tour and sorts by `order`. A missing `order` sorts last.
- `visibleSteps(steps, isVisible)`: keeps the steps whose `target` passes the `isVisible` predicate.

## Relationships
- Imports `collectModuleTourDefinitions`, `collectModuleTours` and the types `AppTourDefinition` and `AppTourStep` from `@/kernel/registry`.
- Imports `enabledModules` from `@/modules`, and uses it to collect the tour definitions and steps that enabled modules declare.

## Notes
- Per-role behaviour comes from `visibleSteps`. Nav entries a role cannot see are never rendered, so their anchors are absent and their steps are dropped. The same applies to a phone with no desktop bar.
- `SHELL_STEPS` has two steps with `order: 10` (`nav-main` and `menu-toggle`). Their relative order relies on the sort, with ties keeping array order.
- `TOURS` and `ALL_STEPS` are evaluated at module load. The `welcome` collision check therefore runs at import time.
