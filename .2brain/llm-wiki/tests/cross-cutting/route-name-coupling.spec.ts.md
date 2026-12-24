---
source: tests/cross-cutting/route-name-coupling.spec.ts
source_sha256: 8b524e68dec1332a3719f69720b53b8561f5280f71e4aa48e2ec329df0eb538d
context_sha256: c3277632aaa44dfaf323028ff81ae716c9100417fef3be1dd8538ce1b44f8807
generated_at: 2026-12-24T23:24:03.551904+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/route-name-coupling.spec.ts

## Purpose
A source-text sweep test that catches a dependency channel ESLint's `dependsOn` boundary rules can't see: route names passed as plain strings (e.g. `router.push({ name: 'UserTarget' })`). `vue-router` throws on an unresolved name, so a module naming a sibling's route without either a declared `dependsOn` coupling or a `hasRoute` guard would break at runtime if that sibling were removed from the build.

## Key elements
- `routeNamesOf(routes)`: recursively collects every string route name in a `RouteRecordRaw[]` tree.
- `SHELL_ROUTE_NAMES`: `['Home', 'Error']`, the shell's routes, which no module declares.
- `ownRouteNames`: map of module name to the set of route names it declares, built from `enabledModules`.
- `everyRouteName`: union of the shell's and all modules' route names. Quoted strings are only considered if they land in this set.
- `allowedRouteNamesOf(moduleName)`: a module's own routes, the shell's, and the routes of the siblings listed for it in `moduleDependsOn`.
- `listFiles(directory)`: globs `.ts` and `.vue` files recursively, skipping paths containing `/tests/`.
- `isGuarded(source, name)`: textual check for `hasRoute('Name'`, or `linkIfRouted(` / `localizedLinkIfRouted(` with the same quoted literal.
- `sweptText(source)`: strips `auditTargets:` / `eventTargets:` object literals and `devBlocks: import.meta.env.DEV ... undefined,` blocks before scanning. The reader guards these by construction.
- `routeNameReferencesIn(source)`: finds deduplicated single- or double-quoted PascalCase literals that are real route names. Backtick-quoted text is ignored, and the match is not limited to `name:` keys.
- `unguardedIn(source, allowed)`: references that are neither allowed nor guarded.
- The single test: for each enabled module, scans `src/modules/<name>` and fails with `file: names 'X', undeclared and unguarded` for each violation.

## Relationships
- `scripts/module-manifest.ts`: supplies `moduleDependsOn`, the declared couplings that widen a module's allowed route names.
- `@/modules`: supplies `enabledModules` (name and `routes`), which defines the real route-name set and the modules scanned.
- `tests/unit/scripts/pairing/paired-backend-path.spec.ts`: a graph neighbor. This file has no direct import or reference to it.

## Notes
- The check is deliberately permissive and text-based. A guard counts if the same literal appears in a `hasRoute(` or `linkIfRouted(` call anywhere in the file, and the call is not evaluated.
- The scan only reads files under `src/modules/<name>`. Unmounted modules are not scanned, and the shell is not scanned.
- Globbing uses a relative `src/modules/...` path, so the test assumes it runs from the repo root.
- The header comment cites `registry.spec.ts`'s dictionary sweep as the model for the text-based approach, and `routeNamesOf` mirrors that file's own helper.
