---
source: tests/cross-cutting/route-name-coupling.spec.ts
source_sha256: 8d853a2065573fae6015e0efddf31b2212435ebde5e82c32a8f9549060d1eed7
context_sha256: c3277632aaa44dfaf323028ff81ae716c9100417fef3be1dd8538ce1b44f8807
generated_at: 2026-12-14T08:41:56.733860+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/route-name-coupling.spec.ts

## Purpose
A Vitest spec that catches a dependency channel the `dependsOn` boundary lint can't see: route names passed as plain strings (e.g. `router.push({ name: 'UserTarget' })`). `vue-router` throws on an unresolved name, so a module that names a sibling's route without a declared `dependsOn` coupling or a `router.hasRoute` guard can break at runtime if that sibling isn't shipped. The test scans source text rather than a mounted app.

## Key elements
- `routeNamesOf(routes)`: recursively collects string route names from a `RouteRecordRaw[]` tree, including children.
- `SHELL_ROUTE_NAMES`: `['Home', 'Error']`, the shell's own routes, which any module may name.
- `ownRouteNames`: map of module name to the set of route names that module declares, built from `enabledModules`.
- `everyRouteName`: the union of shell and module route names in this build. Quoted strings are only checked if they land in this set.
- `allowedRouteNamesOf(moduleName)`: a module's own routes, the shell's, and the routes of siblings listed in `moduleDependsOn[moduleName]`.
- `listFiles(directory)`: globs `.ts`/`.vue` files under a directory, excluding paths containing `/tests/`.
- `isGuarded(source, name)`: regex check for `hasRoute('Name'`, or `linkIfRouted(` / `localizedLinkIfRouted(` with the same quoted literal.
- `sweptText(source)`: strips `auditTargets`/`eventTargets` object literals and `devBlocks: import.meta.env.DEV … : undefined,` blocks before scanning, because those are guarded by construction by their readers.
- `routeNameReferencesIn(source)`: deduplicated single/double-quoted strings that match a real route name. Backtick text is deliberately ignored.
- `unguardedIn(source, allowed)`: references that are neither allowed nor guarded.
- Tests:
  - A canary asserting `enabledModules` is non-empty.
  - The main sweep over `src/modules/<name>` for each enabled module, expecting no violations. Violations are reported as `file: names 'X', undeclared and unguarded`.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the declared module couplings that widen each module's allowed route names.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts`: no interaction is visible in this file.
- `@/modules` (not a listed neighbor): provides `enabledModules` with each module's `name` and `routes`.

## Notes
- The scan is permissive by design. It uses text matching, not evaluation, so a guard counts if it names the same literal anywhere in the file.
- The pattern `/["']([A-Z]\w*)["']/gi` has the `i` flag, so it isn't case-restricted. The `everyRouteName` intersection does the real filtering.
- It reads `src/modules/<name>` relative to the working directory, so it assumes it runs from the repo root.
- It mirrors the approach of `registry.spec.ts`'s dictionary sweep and its route-name helper.
