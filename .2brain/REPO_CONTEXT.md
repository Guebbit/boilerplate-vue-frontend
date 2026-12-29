# Repo Context

_Canonical 2brain context source for AI editors._

## Core Artifacts
- `.2brain/graphify-out/GRAPH_REPORT.md` — structural and semantic code graph report
- `.2brain/EXECUTION.md` — runnable build/test/CI/migration knowledge
- `.2brain/llm-wiki/` — per-file machine-oriented pages, one per source file (page path = source path + `.md`)
- `.2brain/modules/` — human-oriented module notes, mirrored into Obsidian
- `.2brain/arch/` — component/topic pages with Mermaid diagrams
- `.2brain/repo-index.json` — semantic retrieval index backing `2brain query` (a query backend, not a document to open directly)

## Where to look

- **First contact with an unfamiliar codebase** → `.2brain/llm-wiki/OVERVIEW.md` for orientation, then `.2brain/modules/boilerplate-vue-frontend_INDEX.md` for the module map.
- **Editing or reading a source file** → read `.2brain/llm-wiki/<path>.md` first (page path = source path + `.md`). It carries the file's purpose, key elements, graph neighbours, and gotchas not in the source.
- A wiki page that `2brain check <repo-path>` lists as stale, or that `2brain query` marks `stale`, was written from an older version of its file: prefer the source for that file and say so.
- **"How is this structured?" / "where does X live?"** → `.2brain/arch/overview.md`, then the component page it points to.
- **"How do I run / build / test / deploy this?"** → `.2brain/EXECUTION.md`.
- **"How does X reach Y?" / "what depends on X?"** → `2brain structure <repo-path> path <fileA> <fileB>` or `show <file>` (JSON, from the dependency graph).
- **Anything else, or you don't know which file** → `2brain query <repo-path> "question"`.

## Most-used code
Change these with care — widely depended on:
- `wireModulesIntoCore()` (121 edges)
- `asStub()` (108 edges)
- `error()` (88 edges)
- `aProblem()` (84 edges)
- `orvalMutator()` (71 edges)
- `scripts` (67 edges)
- `parseOrvalFixture()` (59 edges)
- `file()` (57 edges)
- `signInForTest()` (51 edges)
- `useAccountProfileStore` (41 edges)

## Cross-cutting flows
- Hardened production image: compose, Dockerfile, CI smoke test, image scan
- ddd-drift audit and the docs it checks against code
- Audit skills sharing RULES.md and the mutation report
- Core-tier module manifests
- Shell browser-storage declarations joined into the privacy table
- README four ideas carrying the repository

## Index Metadata
- Provider: `claude-code`
- Model: `claude-sonnet-5-5`
- Index revision: `ab7078d40952c4fc0f881070612f2676f4a63f2f10c4b9231692791f130b0a0d`
- Indexed chunks: `3809`
- Memory entries: `0`

## Query
- Semantic query: `2brain query <repo-path> "your question" --top-k 5`
- Structure (how things connect, JSON): `2brain structure <repo-path> overview`, `find <words>`, `show <file-or-symbol>`, `path <from> <to>`
- Add durable memory: `2brain remember <repo-path> "fact/decision/runbook" --kind fact`

