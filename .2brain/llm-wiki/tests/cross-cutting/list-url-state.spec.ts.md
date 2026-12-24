---
source: tests/cross-cutting/list-url-state.spec.ts
source_sha256: fab7afb659b6bab21fe974079ebbefa096904cadb43a9d1be88089c2ece5a2ca
context_sha256: 215de419ae41e7564aa1575f34a36615fa0b34e69e15cab7bbb436831af30a83
generated_at: 2026-12-24T23:23:37.840045+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/list-url-state.spec.ts

## Purpose
A Vitest architecture test that enforces one rule: every module component that mounts `<ListPagination` must call `useListUrlState(`, so a paged list keeps its filters and page in the URL. This keeps filtered views bookmarkable, reloadable and shareable. It also stops pages from rolling their own URL wiring or skipping it.

## Key elements
- `REPO_ROOT`: the repo root, resolved two levels above this file.
- `sourceFiles()`: lists every `.vue` or `.ts` file under `src`, recursively. It returns repo-relative paths and skips any path that has a `tests` segment.
- `sourceOf(file)`: reads a repo-relative file as UTF-8 text.
- `NO_URL_STATE`: an allowlist of paged files that deliberately keep no URL state, each with a reason. Current entries are three `.vue` files under `src/modules/`, in the observability, locales and webhooks modules:
  - An observability profile panel, which is not a list page and has nothing a link could replay.
  - A locales dictionary view, which is a client-side filter over a board held in memory.
  - A webhooks deliveries filter form. It is only the filter form, and the page that mounts it owns the URL state.
- `pagedFiles()`: the population under test. It selects `.vue` files under `src/modules/` whose text contains `<ListPagination`.
- Test `finds the paged lists it means to check`: a canary. It requires `pagedFiles().length` to be at least `max(1, floor(enabledModules.length / 3))`. This stops a renamed pager from leaving the sweep empty and passing.
- Test `has every paged list call useListUrlState, or say why not`: asserts that no paged file lacks `useListUrlState(` unless it is in `NO_URL_STATE`.

## Relationships
- Imports `enabledModules` from `@/modules` to scale the canary's minimum file count to the modules in the current build.
- `scripts/audit/ui-guidelines/register.yaml` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbors. The file's content shows no direct interaction with either.

## Notes
- The check is a plain text search (`includes`), not an AST analysis. It looks for the literal `<ListPagination` and `useListUrlState(`.
- A new paged page that legitimately has no URL state must be added to `NO_URL_STATE` with a reason. Otherwise the test fails.
- The canary floor shrinks with fewer enabled modules, so builds that serve fewer modules are held to a smaller minimum, not to none.
