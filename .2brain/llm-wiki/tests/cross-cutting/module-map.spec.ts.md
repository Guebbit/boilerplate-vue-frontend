---
source: tests/cross-cutting/module-map.spec.ts
source_sha256: 2dce3973326e08dbe023f54fae8ee9877c60e7bc70fa762bc079d2e8c3ab582c
context_sha256: 663c3fc684da7502e51c147168f64d2f0ad07046a60ef4f750a4ed0e4579fa6e
generated_at: 2026-12-14T11:39:18.863554+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-map.spec.ts

## Purpose
A Vitest spec that checks the context-map Mermaid diagram under "The whole map" in `docs/modules/start.md`. It parses the diagram's edge lines and fails if an edge is not allowed by `dependsOn`, or if the diagram's nodes disagree with the module folders on disk. It does not compare the map to real imports. `dependsOn` and lint already gate those, and the file says a self-reported scan is what the strategic-DDD page rejects. Module pages link to the map instead of redrawing it.

## Key elements
- `Edge` is `{ from, to, kind }`, one dependency edge.
- `DOCS` is the path to `docs/modules`, resolved relative to this file.
- `KIND_OF_ARROW` maps `-->` to conformist, `==>` to customer-supplier, and `-.->` to published-language.
- `NODE` is a regex for node declarations like `id["label"]` or `id["<b>label</b>"]`.
- `EDGE` is a regex for one edge line. It allows an optional node body and an optional `|"label"|`. Lines whose label is not one of the three kinds, such as `mounts` or a route, don't match and are skipped.
- `mermaidUnder(markdown, heading)` returns the body of the first ```` ```mermaid ```` block after `## <heading>`, or `''` if there is none.
- `parseEdges(mermaid)` returns the edges in order, with ids resolved to node labels. An id with no declared label falls back to the id itself.
- `nodesAndEnds(mermaid)` returns the declared id→label map and the raw ids at the ends of every edge.
- `key(edge)` formats an edge as `from → to (kind)` for failure output.
- `overviewMermaid()` and `overviewEdges()` read `start.md` and return its Mermaid block and edges.

The `describe('the context map in the overview')` block has five tests:
1. The Mermaid block is found and declares at least one node.
2. Every edge is allowed, meaning `moduleDependsOn[from]` includes `to`.
3. Every edge end is a declared node id. This stops a typo hiding behind the id-as-label fallback.
4. Every declared node label, with `subgraph` lines removed, is a name in `moduleFolderNames`.
5. Every name in `moduleFolderNames` has a node in the diagram.

## Relationships
- `scripts/module-manifest.ts` is the only neighbor this file imports. It supplies `moduleDependsOn`, the allowed-dependency table, and `moduleFolderNames`, the modules on disk. Both serve as ground truth for the assertions.
- This file has no direct code link to the other listed neighbors.

## Notes
- Edge labels come from node declarations, so a node must be declared somewhere in the block to get a human label.
- `subgraph ID["label"]` lines are filtered out in the "module on disk" test because they name groups, not modules.
- `nodesAndEnds` takes the first declaration of each id (`if (!declared.has(id))`), as `parseEdges` does.
