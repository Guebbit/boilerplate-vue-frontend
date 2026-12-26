---
source: tests/cross-cutting/route-name-coupling.spec.ts
source_sha256: f172876c2b5313cca466d70dfb229d605e21df4c4eda2b509628763d11c6e3d5
context_sha256: c3277632aaa44dfaf323028ff81ae716c9100417fef3be1dd8538ce1b44f8807
generated_at: 2026-12-24T23:45:36.699649+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/route-name-coupling.spec.ts

## Purpose
A Vitest spec that finds route names used as plain strings across module source files. These names are a coupling channel that import-based boundary lint rules and `dependsOn` can't see. `vue-router` throws on an unresolved route name. A module that names a sibling's route without a declared `dependsOn` coupling or a `router.hasRoute` guard could therefore break at runtime if that sibling is removed from the build. The spec reads source text, not a mounted app, and fails on any unguarded cross-module reference.

## Key elements
- `routeNamesOf(routes)`: recursively collects every string route name in a `RouteRecordRaw` tree, including children.
- `SHELL_ROUTE_NAMES`: `Home` and `Error`. These are the shell's own routes and are always allowed.
- `ownRouteNames`: a map from module name to the set of route names that module declares, built from `enabledModules`.
- `everyRouteName`: the union of the shell's names and all module names. A quoted literal only counts as a reference if it lands in this set.
- `allowedRouteNamesOf(moduleName)`: the names a module may use unguarded. These are its own, the shell's, and those of siblings listed for it in `moduleDependsOn`.
- `listFiles(directory)`: globs `.ts` and `.vue` files recursively, excluding paths containing `/tests/`.
- `isGuarded(source, name)`: a regex check for `hasRoute('Name'`, or for `linkIfRouted(` / `localizedLinkIfRouted(` with the same quoted literal.
- `sweptText(source)`: strips `auditTargets:` / `eventTargets:` object literals and `devBlocks: import.meta.env.DEV ... undefined,` blocks before scanning. The reader guards these by construction.
- `routeNameReferencesIn(source)`: returns the deduplicated single- or double-quoted PascalCase literals that match a real route name. It deliberately doesn't require a `name:` key, so positional `linkIfRouted` call sites stay visible. Backtick-quoted text is ignored.
- `unguardedIn(source, allowed)`: the references that are neither allowed nor guarded.
- Tests:
  - A canary asserts that at least one cross-module reference exists, so the sweep can't pass vacuously if the regex, the file listing or the route-name set breaks.
  - The main test asserts there are no violations. Each violation is reported as `file: names 'X', undeclared and unguarded`.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, which determines the sibling routes each module may name without a guard.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts`: no direct interaction is visible in this file.
- `@/modules`: `enabledModules` supplies each module's name and `routes`.

## Notes
- Guard detection is textual and file-wide. A `hasRoute('X'` or `linkIfRouted(...'X'` anywhere in the file counts as guarding every use of `X` in that file.
- The scan only covers `src/modules/<name>`, using paths relative to the working directory.
- The sweep is permissive by design. A literal is only checked if it exactly matches a real route name in this build. A name that exists in no enabled module is never flagged.
- The regex uses the `i` flag, so it matches any quoted word starting with a letter. The `everyRouteName` intersection is what filters out non-route strings.
