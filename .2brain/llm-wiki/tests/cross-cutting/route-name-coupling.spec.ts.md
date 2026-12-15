---
source: tests/cross-cutting/route-name-coupling.spec.ts
source_sha256: 7622ca8ce59ba918bd3895068ff92eff6ddae4f64f39c29007cd6cc61707fd34
context_sha256: c3277632aaa44dfaf323028ff81ae716c9100417fef3be1dd8538ce1b44f8807
generated_at: 2026-12-14T11:40:51.483390+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/route-name-coupling.spec.ts

## Purpose
A cross-cutting Vitest spec that guards against a hidden dependency channel: route names written as plain strings (e.g. `router.push({ name: 'UserTarget' })`). ESLint's boundary rules and `dependsOn` can't see these, and `vue-router` throws on an unresolved name. The spec reads module source text and fails when a module names another module's route without a declared `dependsOn` coupling or a `hasRoute`-style guard. Without this, deleting one module could break a sibling at runtime.

## Key elements
- `routeNamesOf(routes)`: recursively collects string route names from a `RouteRecordRaw` tree, including children.
- `SHELL_ROUTE_NAMES`: `['Home', 'Error']`, the shell's own routes, which no module declares.
- `ownRouteNames`: map of module name to the set of route names that module declares, built from `enabledModules`.
- `everyRouteName`: the shell names plus every module's route names. A quoted string only counts as a reference if it is in this set.
- `allowedRouteNamesOf(moduleName)`: the names a module may use unguarded. These are its own, the shell's, and those of siblings listed in `moduleDependsOn[moduleName]`.
- `listFiles(directory)`: globs `.ts`/`.vue` files under a directory and skips any path containing `/tests/`.
- `isGuarded(source, name)`: text check for `hasRoute('Name'`, or `linkIfRouted(` / `localizedLinkIfRouted(` with the same quoted literal.
- `sweptText(source)`: strips `auditTargets`/`eventTargets` object literals and `devBlocks: import.meta.env.DEV ... undefined,` blocks. The readers of these guard them by construction.
- `routeNameReferencesIn(source)`: returns the deduplicated single- or double-quoted PascalCase strings that match a real route name. It is deliberately not limited to `name:` keys, so positional arguments to `linkIfRouted` are still seen. Backtick-quoted text is ignored.
- `unguardedIn(source, allowed)`: references that are neither allowed nor guarded.
- Tests:
  - A canary that `enabledModules` is non-empty.
  - A canary that at least one cross-module reference exists, so the sweep can't pass vacuously.
  - The main check: every file under `src/modules/<name>` must have no undeclared, unguarded route-name references. Violations are reported as `file: names 'X', undeclared and unguarded`.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the declared coupling map used to build each module's allowed route names.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts`: no interaction is visible in this file.
- `@/modules` (`enabledModules`): provides each module's `name` and `routes`.

## Notes
- The check is textual and permissive. A guard is recognised by regex, not by evaluating the call, and the guard is matched per file rather than per call site.
- `isGuarded` only matches the same literal name. A guard for a different route name does not count.
- Only files under `src/modules/<name>` are scanned, and any path containing `/tests/` is excluded.
