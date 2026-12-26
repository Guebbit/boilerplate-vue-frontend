---
source: tests/cross-cutting/copy-style.spec.ts
source_sha256: d69f96a0be97a571fcfb99391d76fb14a2e74a9a9ed4f02d982aa0f8c51f265f
context_sha256: 68ac7dc3e3d2c367291ae55efd93a2723e129cd627c8fc144cc549fe6b6a6689
generated_at: 2026-12-24T23:22:42.056936+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/copy-style.spec.ts

## Purpose
A Vitest spec that enforces the house style of interface copy across every locale JSON file (root `src/locales/{en,it}.json` and each `src/modules/*/locales/{en,it}.json`). It checks that ellipses are written `…` rather than `...`, that typographic quotes are not used, that loading labels and input placeholders carry an ellipsis, and that banned words do not appear. The banned words come from `shared/rules/copy-terms.yaml` plus each module's own `copy-terms.yaml`. Existing violations are tracked in a reasoned allowlist that must shrink as strings are fixed. The style itself is documented in `docs/understand/content-style.md`.

## Key elements
- `Rule` / `Violation`: the five rules (`three-dots`, `typographic-mark`, `loading-label`, `placeholder`, `banned-term`) and the shape of a finding (rule, file, dotted key, text, optional term).
- `flatten`: walks a parsed locale tree and returns `[dottedKey, string]` pairs, using `a.b[0]` for array items.
- `lastSegment`, `isLoadingKey`, `isPlaceholderKey`: key-name heuristics. A loading key is `loading`, `loading-state`, `…-loading` or `…-progress`. A placeholder key is `placeholder` or `…-placeholder`.
- `hasArgument`: detects `{arg}` interpolation. A loading label with an argument only needs to contain `…`. One without must end with `…`.
- `violationsIn(file, tree)`: returns every rule broken per string. It picks banned terms from `COPY_TERMS` (imported from `../support/copy-terms.generated`) using the file's basename (`en` or `it`). Terms match as whole words, case-insensitively.
- `localeFiles()`: lists the locale JSON files that exist on disk, using `process.cwd()` as the root.
- `real`: the violations found in the actual files.
- `idOf`: builds the id `<rule> <file> <key> [term]`.
- `KNOWN`: per-rule `{ why, hits }` allowlist of current violations.
- `knownIds`: `KNOWN` flattened to ids. It drops entries under `src/modules/` when the module folder is missing (a core-tier build).
- `rulesOf`: test helper that returns the rules a planted tree breaks. Its default file is a placeholder path ending in `en.json`, so the locale is `en`.

## Relationships
- The neighbors `scripts/audit/ui-guidelines/register.yaml`, `tests/cross-cutting/module-map.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are related through the dependency graph. The file's visible content has no direct import or reference to any of them.

## Notes
- The suite has three parts. Planted-string tests show each rule fires. A sanity test fails if the scan finds nothing, so an empty scan cannot pass. Two checks pair up: any hit not in `KNOWN` fails, and any `KNOWN` entry that no longer hits fails. Fixing a string therefore means removing it from its list.
- The allowlist currently covers `generic.loading-state` (on both the `three-dots` and `loading-label` lists), curly quotes in several en/it files, `kpi-status-loading` (a status word, not a message about work in flight), and two `log in` banned-term hits. The `placeholder` list is empty.
- Straight `'` and `"` are the house style. There is no non-breaking-space rule.
- Rule references cited in the header: WIG:64, WIG:67, WIG:47, Polaris and Mozilla fluent-lint TE05.
