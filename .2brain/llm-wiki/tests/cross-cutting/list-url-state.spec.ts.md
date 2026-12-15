---
source: tests/cross-cutting/list-url-state.spec.ts
source_sha256: fab7afb659b6bab21fe974079ebbefa096904cadb43a9d1be88089c2ece5a2ca
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:38:14.717889+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/list-url-state.spec.ts

## Purpose
A Vitest architecture test that enforces a convention: every module component that mounts `<ListPagination` must call `useListUrlState`, so a paged list's filters and page live in the URL (bookmarkable, reloadable, shareable with support). The only exceptions are components listed in `NO_URL_STATE` with a stated reason.

## Key elements
- `REPO_ROOT`: the repo root, resolved two levels above this file.
- `sourceFiles()`: lists all non-test `.vue`/`.ts` files under `src`, repo-relative. It drops any path with a `tests` segment.
- `sourceOf(file)`: reads a repo-relative file as UTF-8 text.
- `NO_URL_STATE`: a map of exempt file paths to the reason each keeps no URL state. The current entries are:
  - `ProfileConsultations.vue`: a panel inside the profile, not a list page.
  - `LocalesDictionary.vue`: a client-side filter over an in-memory board.
  - `WebhookDeliveriesFilters.vue`: only the filter form. `WebhookDeliveries.vue` owns the URL state.
- `pagedFiles()`: the population under test. It selects `.vue` files under `src/modules/` whose source includes the string `<ListPagination`.
- Test "finds the paged lists it means to check": a canary that expects at least `max(1, floor(enabledModules.length / 3))` paged files. This stops a renamed pager from leaving the sweep empty and passing.
- Test "has every paged list call `useListUrlState`, or say why not": expects no paged file to lack the text `useListUrlState(` unless it appears in `NO_URL_STATE`.

## Relationships
- Imports `enabledModules` from `@/modules` to scale the canary's minimum count to the modules in the current build.
- It has no other graph neighbors. It reads `src` directly from disk and does not import the composable or the components.

## Notes
- The checks are plain substring matches (`<ListPagination`, `useListUrlState(`), not parsing. A mention inside a comment or string would count.
- To add a legitimate exemption, add it to `NO_URL_STATE` with a reason. The fix for a new paged list is to call `useListUrlState`.
- The canary floor is deliberately lower for builds with fewer enabled modules, but never below 1.
