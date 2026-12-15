---
source: scripts/tailwind-build.ts
source_sha256: a6cfba79a8f8b8f07c7dd74cbe972c771e4c634f80c2aaad40ab1e2e43b01578
context_sha256: b72b9efd87c63d9934ab3ccf0585d4a367966fc31262b6df67ce416c36bbb0c1
generated_at: 2026-12-14T09:47:04.419769+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/tailwind-build.ts

## Purpose
Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once using Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.

## Key elements
- `tailwindBuilder()` (async export): reads `MAIN_CSS` under `ROOT`, calls `compile()` with `base` set to the entry's directory, and returns a function `(candidates: string[]) => string`. That function wraps `compiler.build(candidates)` and returns the generated CSS text.
- `loadStylesheet` callback (inside `tailwindBuilder`): resolves each `@import` id (such as `tailwindcss/utilities.css`) via `requireFromRoot.resolve` against the importing file's base. It returns the resolved path, its directory as `base`, and the file contents.
- `requireFromRoot` (module-private): a `createRequire` rooted at the `package.json` under `ROOT`, so imports resolve from the repo's `node_modules`.

## Relationships
- Imports `MAIN_CSS` and `ROOT` from `scripts/css-sources.ts`, which supply the entry stylesheet path and repo root.
- The other graph neighbors are `scripts/audit/css-invasive/scan.ts`, `tests/cross-cutting/utility-collisions.spec.ts` and `tests/support/e2e/layout-checks.ts`. They are related through the dependency graph, but the file content shows no direct interaction with them. They are presumably consumers of `tailwindBuilder`.

## Notes
- The stylesheet is compiled once per `tailwindBuilder()` call. Reuse the returned builder for multiple candidate lists.
- `MAIN_CSS` is joined onto `ROOT`, so it is expected to be a repo-relative path.
- `loadStylesheet` resolves through `requireFromRoot.resolve`, so only imports resolvable from `node_modules` or relative to the importing file's base will load.
