---
source: tests/cross-cutting/module-map.spec.ts
source_sha256: 2dce3973326e08dbe023f54fae8ee9877c60e7bc70fa762bc079d2e8c3ab582c
context_sha256: 2142bf0b48e8522da2d7860e914aab62343f8143f9cee9a3e5322da6f5255a84
generated_at: 2026-12-19T06:27:30.833632+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/module-map.spec.ts

## Purpose
A Vitest spec that guards the context map in `docs/modules/start.md` (the "The whole map" Mermaid block). It parses the block's edge lines and fails if the map draws an edge that `dependsOn` does not allow, or if the map and the module folders on disk disagree. It deliberately does not compare the map to real imports. `dependsOn` and lint already gate those, and a self-reported scan is what the strategic-DDD page rejects.

## Key elements
- `Edge` — `{ from, to, kind }`, where `from` depends on `to`.
- `DOCS` — path to `docs/modules`, resolved from the spec's own location.
- `KIND_OF_ARROW` — maps the Mermaid arrows to relationship kinds: `-->` conformist, `==>` customer-supplier, `-.->` published-language.
- `NODE` — regex for node declarations such as `id["label"]` or `id["<b>label</b>"]`.
- `EDGE` — regex for one edge line. A line whose `|"label"|` is not one of the three kinds is not matched, so it is skipped.
- `mermaidUnder(markdown, heading)` — returns the first Mermaid block after a `## ` heading, or `''` if there is none.
- `parseEdges(mermaid)` — returns the edges in order, with node ids resolved to their labels. If an id has no declared label, the id is used as the label.
- `nodesAndEnds(mermaid)` — returns the declared id→label map plus the raw ids at the ends of every edge.
- `key(edge)` — formats an edge as `from → to (kind)` for failure output.
- `overviewMermaid()` / `overviewEdges()` — read `start.md` and return its map block and parsed edges.

## Tests
The tests are in the `describe` block "the context map in the overview".
- The map block is found and declares at least one node.
- Every edge is allowed by `moduleDependsOn[from]`.
- Every edge end is a declared node. This catches id typos that the label fallback would otherwise hide.
- Every declared node label, excluding `subgraph` lines, is a name in `moduleFolderNames`.
- Every name in `moduleFolderNames` has a node on the map.

## Relationships
- Imports `moduleDependsOn` and `moduleFolderNames` from `scripts/module-manifest.ts`. This is the only graph neighbor it uses directly. The manifest supplies the allowed-dependency table and the list of module folders that the map is checked against.
- The other listed neighbors are not imported or referenced in this file.

## Notes
- The spec only reads the docs and the manifest. It does not inspect source imports.
- Edge matching is line-based. A multi-line or differently shaped edge would be silently skipped, not reported.
- `parseEdges` and `nodesAndEnds` each build their own node map, using the first declaration of an id.
