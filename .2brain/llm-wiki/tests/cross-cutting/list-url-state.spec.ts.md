---
source: tests/cross-cutting/list-url-state.spec.ts
source_sha256: fab7afb659b6bab21fe974079ebbefa096904cadb43a9d1be88089c2ece5a2ca
context_sha256: 75908159e6cd46790918ac6fd9aa511b63eded08338206754bbb063897f4d570
generated_at: 2026-12-19T06:26:47.780605+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/list-url-state.spec.ts

## Purpose
A Vitest architecture test that enforces one rule: every module component that mounts `<ListPagination` must call `useListUrlState`, so filters and page live in the URL (bookmarkable, reloadable, shareable). Pages that legitimately have no URL state must be listed in an exemption map with a reason.

## Key elements
- `REPO_ROOT`: the repo root, resolved two levels above this file.
- `sourceFiles()`: lists every `.vue`/`.ts` file under `src`, repo-relative, excluding any path containing a `tests` segment.
- `sourceOf(file)`: reads a repo-relative file as UTF-8 text.
- `NO_URL_STATE`: a read-only map of exempt file paths to the reason each is exempt. It currently has three entries:
  - `ProfileConsultations.vue`, a panel inside the profile.
  - `LocalesDictionary.vue`, a client-side filter over an in-memory board.
  - `WebhookDeliveriesFilters.vue`, a filter form only. Its parent, `WebhookDeliveries.vue`, owns the URL state.
- `pagedFiles()`: the population under test. It is the `.vue` files under `src/modules/` whose text includes `<ListPagination`.
- Test `finds the paged lists it means to check`: a canary. It expects `pagedFiles().length` to be at least `max(1, floor(enabledModules.length / 3))`. This stops a renamed pager from leaving the sweep empty and passing. The floor scales with the modules in the build, using `enabledModules` from `@/modules`.
- Test `has every paged list call useListUrlState, or say why not`: expects no paged file to be both missing the text `useListUrlState(` and absent from `NO_URL_STATE`.

## Relationships
- Imports `enabledModules` from `@/modules` to scale the canary threshold.
- It reads source files from disk and does not import them.
- The graph lists `tests/unit/scripts/mutation/ci/waves.spec.ts` as a neighbor. This file shows no direct interaction with it.

## Notes
- The check is a text match, not an AST check. It looks for the substring `<ListPagination` and `useListUrlState(`, so a mention in a comment would count.
- To exempt a page, add it to `NO_URL_STATE` with a reason. Don't weaken the check.
- The test only scans `.vue` files under `src/modules/`.
