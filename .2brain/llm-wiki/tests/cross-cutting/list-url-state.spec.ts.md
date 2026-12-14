---
source: tests/cross-cutting/list-url-state.spec.ts
source_sha256: fab7afb659b6bab21fe974079ebbefa096904cadb43a9d1be88089c2ece5a2ca
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:39:57.058986+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/list-url-state.spec.ts

## Purpose
A Vitest architecture test that enforces one rule: every module component that mounts `<ListPagination` must call `useListUrlState`, so filters and page number live in the URL (bookmarkable, reloadable, shareable). A page may opt out only by being listed in `NO_URL_STATE` with a reason.

## Key elements
- `REPO_ROOT`: repo root, resolved two levels above this file.
- `sourceFiles()`: recursively lists every `.vue`/`.ts` file under `src`, relative to the repo root, excluding any path with a `tests` directory segment.
- `sourceOf(file)`: reads a repo-relative file as UTF-8 text.
- `NO_URL_STATE`: read-only map of exempt file paths to the reason each keeps no URL state. It currently holds three entries, each under `src/modules/`:
  - a profile consultations panel in the `observability` module: a panel, not a list page.
  - a locales dictionary view in the `locales` module: a client-side filter over an in-memory board.
  - a webhook deliveries filter form in the `webhooks` module: only the filter form; the page that mounts it owns the URL state.
- `pagedFiles()`: the population of the rule. It selects `.vue` files under `src/modules/` whose source contains `<ListPagination`.
- Test `finds the paged lists it means to check`: a canary asserting `pagedFiles()` has at least `max(1, floor(enabledModules.length / 3))` entries. It guards against a renamed pager leaving the sweep empty and passing.
- Test `has every paged list call useListUrlState, or say why not`: asserts that no paged file lacks the text `useListUrlState(` unless it is in `NO_URL_STATE`.

## Relationships
It imports `enabledModules` from `@/modules` to scale the canary's minimum count to the modules in the current build. It has no dependency-graph neighbors. It reads source files from disk by path and string matching, and does not import `useListUrlState` or `ListPagination`.

## Notes
- The check is textual: it looks for the substrings `<ListPagination` and `useListUrlState(`. A renamed component or composable would silently change what is matched, which is what the canary partly guards against.
- A file mentioning `useListUrlState(` anywhere, even in a comment, passes.
- To exempt a new page, add it to `NO_URL_STATE` with a reason.
