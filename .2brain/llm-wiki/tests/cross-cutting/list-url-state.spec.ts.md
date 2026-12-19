---
source: tests/cross-cutting/list-url-state.spec.ts
generated_at: 2026-12-19T04:34:18.125731+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/list-url-state.spec.ts

## Purpose
A Vitest architecture test that enforces one rule: every module component that mounts `<ListPagination` must call `useListUrlState`, so filters and page live in the URL (bookmarkable, reloadable, shareable). Pages with nothing to keep in the URL must be listed in an allowlist with a reason.

## Key elements
- `REPO_ROOT`: the repo root, resolved two levels above this file.
- `sourceFiles()`: recursively lists `.vue` and `.ts` files under `src`, repo-relative. It excludes any path with a `tests` segment.
- `sourceOf(file)`: reads a repo-relative file as UTF-8.
- `NO_URL_STATE`: a record mapping exempt file paths to the reason each is exempt. It currently has three entries, all under `src/modules/`:
  - `observability/components/ProfileConsultations.vue`: a panel inside the profile, not a list page.
  - `locales/views/LocalesDictionary.vue`: a client-side filter over an in-memory board.
  - `webhooks/components/WebhookDeliveriesFilters.vue`: the filter form only. The page that mounts it, `WebhookDeliveries.vue`, owns the URL state.
- `pagedFiles()`: the population of the rule. It selects `.vue` files under `src/modules/` whose text includes `<ListPagination`.
- Test "finds the paged lists it means to check": a canary. It requires `pagedFiles().length` to be at least `max(1, floor(enabledModules.length / 3))`, so a renamed pager can't leave the sweep empty and passing. `enabledModules` is imported from `@/modules`.
- Test "has every paged list call `useListUrlState`, or say why not": expects no paged file to lack the string `useListUrlState(` unless it is in `NO_URL_STATE`.

## Relationships
- Imports `enabledModules` from `@/modules` to scale the canary's minimum count to the modules in the current build.
- It is a source-scanning test. It reads files from disk and does not import the components it checks.
- The listed graph neighbor, `tests/unit/scripts/mutation/ci/waves.spec.ts`, is not referenced in this file's content.

## Notes
- The check is textual: it looks for the substrings `<ListPagination` and `useListUrlState(`. It does not verify that the composable is used correctly.
- To exempt a page, add it to `NO_URL_STATE` with a reason. Don't skip the check.
- The canary floor is deliberately low (one third of enabled modules), so a build with fewer modules is held to a smaller minimum, not to none.
- The `NO_URL_STATE` paths are hard-coded strings and are not checked against the filesystem. An entry for a file that doesn't exist is silently ignored.
