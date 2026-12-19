---
source: scripts/mutation/ci/slice-ignorer.ts
source_sha256: 5197c02c683bcf92d1cc5344f530afe751595f536e8b411357f2ebcb9acd7995
context_sha256: 2434c5eecf56e26784f3f0fab4106e746dc2f96c3f8fe78e53bd8f6704dba30c
generated_at: 2026-12-19T04:27:27.962200+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/slice-ignorer.ts

## Purpose
A Stryker ignorer plugin that narrows a mutation run to a line slice of one file. It lets the GitHub sweep split a file that is too slow for one 6-hour job across several jobs without losing or changing any mutant. Stryker's `--mutate file:10-50` only mutates nodes wholly inside the range, so a node that crosses a slice edge (a function body, a schema object) would be mutated by no slice. This plugin instead ignores every subtree that does not touch the slice. A node crossing an edge is tested by both neighbouring slices, and `merge.ts` keeps one result.

## Key elements
- `LineSlice`: an inclusive, 1-based `{ from, to }` line range.
- `IgnorerPath`: the minimal shape of the Babel `NodePath` that Stryker passes to an ignorer (`node.loc`, with start and end lines).
- `SLICE_IGNORE_REASON`: the string `'Outside this CI slice'`. Stryker records it as the `statusReason` on mutants this ignorer skips.
- `parseSlice(raw)`: parses `MUTATION_SLICE` (for example `"120-240"`). Empty or unset returns `undefined`. Anything that is not a valid `from-to` range throws, so a typo cannot silently mutate the whole file in a job sized for a fraction of it. Valid means `from >= 1` and `to >= from`.
- `outsideSlice(location, slice)`: true only when a node lies wholly outside the slice. Touching it by one line is enough to stay in. A node with no location (synthesised) is never outside.
- `strykerPlugins`: a plain-object Ignore plugin named `ci-slice`. Its `shouldIgnore` returns `SLICE_IGNORE_REASON` for nodes outside the active slice and `undefined` otherwise. Stryker loads it via `appendPlugins` and enables it with `ignorers: ['ci-slice']`.

## Relationships
- `merge.ts`: uses `SLICE_IGNORE_REASON` to tell a mutant skipped by this ignorer ("another slice tested this") from one skipped by a `// Stryker disable` comment. It also keeps one result for nodes that two slices both tested.
- `waves.ts`: sits in the same CI directory and is a graph neighbor. The file content shows no direct reference to it.
- `tests/unit/scripts/mutation/ci/slice-ignorer.spec.ts`: unit tests for this module.
- `tests/unit/scripts/mutation/ci/merge.spec.ts`: tests the merge side that consumes the ignore reason.

## Notes
- Without `MUTATION_SLICE` the ignorer is inert and ignores nothing.
- The slice is read once at module load into `activeSlice`, because `shouldIgnore` runs for every node of every file. A bad value therefore throws when the module is imported.
- Node loads the file through its own type stripping, not tsx. It therefore must have no imports and use only erasable TypeScript syntax. That is why the plugin is a plain object and not built with `declareValuePlugin` from `@stryker-mutator/api`.
- Stryker skips a whole subtree once `shouldIgnore` answers for its root. "Does not touch the slice" is therefore the only safe test. A "node is inside" test would drop the edge-crossing nodes.
