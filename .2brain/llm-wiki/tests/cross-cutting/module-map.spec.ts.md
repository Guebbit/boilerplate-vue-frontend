---
source: tests/cross-cutting/module-map.spec.ts
source_sha256: 2dce3973326e08dbe023f54fae8ee9877c60e7bc70fa762bc079d2e8c3ab582c
context_sha256: 9fe032e35e301c77240fad7c448875c6d2f98f56318581aeb48f82f5f56c7d3d
generated_at: 2026-12-14T08:40:49.324234+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-map.spec.ts

## Purpose
A Vitest spec that guards the context map in `docs/modules/start.md` (the Mermaid block under "The whole map"). It parses the block's edge lines and fails if the map draws a dependency that `dependsOn` does not allow, references undeclared nodes, or drifts from the set of module folders. It deliberately does not compare the map against real imports, since `dependsOn` and lint already gate those.

## Key elements
- `Edge` — `{ from, to, kind }` for one dependency edge.
- `DOCS` — path to `docs/modules`, resolved relative to this file.
- `KIND_OF_ARROW` — maps `-->` to conformist, `==>` to customer-supplier, `-.->` to published-language.
- `NODE` — regex for node declarations (`id["label"]` or `id["<b>label</b>"]`).
- `EDGE` — regex for one edge line. Lines whose `|"label"|` is not one of the three kinds (e.g. `mounts`, a route) are skipped.
- `mermaidUnder(markdown, heading)` — returns the first Mermaid block after a `## ` heading, or `''`.
- `parseEdges(mermaid)` — returns edges with ids resolved to node labels (falling back to the raw id).
- `nodesAndEnds(mermaid)` — returns the declared id→label map and the raw ids at the ends of every edge.
- `key(edge)` — formats an edge as `from → to (kind)` for failure output.
- `overviewMermaid()` / `overviewEdges()` — read `start.md` and return its block and edges.

Tests, under "the context map in the overview":
- Finds the Mermaid block and at least one node.
- Draws only edges that `moduleDependsOn[from]` includes.
- Ends every edge on a declared node, so a typo can't hide behind the id-as-label fallback.
- Every declared node (excluding `subgraph` lines) names a folder in `moduleFolderNames`.
- Every module in `moduleFolderNames` has a node.

## Relationships
- `scripts/module-manifest.ts` — the only code import. It supplies `moduleDependsOn` (the allowed-edge source of truth) and `moduleFolderNames` (the modules on disk).
- The other neighbors (`copy-style.spec.ts`, `contract-data.ts`, and the unit specs for the router, build environment, HTTP client and logger) are not imported or referenced in this file.

## Notes
- Edge labels come from node declarations, so edge endpoints must be declared with a label matching a module folder name.
- `subgraph ID["label"]` lines are stripped before the module-name check, because they name groups rather than modules.
- Arrow semantics are defined in `start.md`'s legend. A module page should link to the map instead of redrawing it.
- The `parseEdges` and `nodesAndEnds` helpers each carry their own node-collection loop.
