---
source: scripts/tailwind-build.ts
source_sha256: a6cfba79a8f8b8f07c7dd74cbe972c771e4c634f80c2aaad40ab1e2e43b01578
context_sha256: b72b9efd87c63d9934ab3ccf0585d4a367966fc31262b6df67ce416c36bbb0c1
generated_at: 2026-12-14T07:59:11.830621+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/tailwind-build.ts

## Purpose
Builds Tailwind classes from `src/styles/main.css` the way Vite would, but without Vite. It compiles the entry stylesheet once with Tailwind v4's public `compile()` API, then turns any list of candidate class names into the CSS Tailwind generates for them. Candidates Tailwind doesn't recognize produce no output.

## Key elements
- `tailwindBuilder()` (async export): reads `MAIN_CSS` under `ROOT`, calls `compile()` with `base` set to the entry's directory, and returns a function `(candidates: string[]) => string`. That function calls `compiler.build(candidates)` and returns the generated CSS text.
- `loadStylesheet` callback (inside `tailwindBuilder`): resolves each `@import` id (e.g. `tailwindcss/utilities.css`) with `requireFromRoot.resolve(id, { paths: [base] })`. It returns the resolved path, its directory as `base`, and the file contents.
- `requireFromRoot` (module-private): a `createRequire` rooted at the repo's `package.json` (under `ROOT`), so resolution uses the repo's `node_modules`.

## Relationships
- Imports `MAIN_CSS` and `ROOT` from `scripts/css-sources.ts`, which supply the entry stylesheet path and the repo root.
- The other graph neighbors are `scripts/audit/css-invasive/scan.ts`, `tests/cross-cutting/utility-collisions.spec.ts` and `tests/support/e2e/layout-checks.ts`. The file content doesn't show how they use it. They are linked through the dependency graph, and the likely role is consuming `tailwindBuilder`.

## Notes
- `MAIN_CSS` is joined onto `ROOT` with `path.join`, so it is treated as a repo-relative path.
- The compiler is built once per `tailwindBuilder()` call. Reuse the returned builder across many candidate lists instead of calling `tailwindBuilder()` again.
- Only `@import`s go through the custom `loadStylesheet`. No Vite plugins or other Vite behavior are replicated.
