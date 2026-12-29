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
- `scripts` (67 edges)
- `asStub()` (65 edges)
- `file()` (56 edges)
- `error()` (35 edges)
- `setupNodeEvents()` (28 edges)
- `ViewportName` (24 edges)
- `useNoteStore` (23 edges)
- `Chainable` (23 edges)
- `aProblem()` (23 edges)
- `include` (23 edges)

## Cross-cutting flows
- CLAUDE.md engineering policy sections
- Optional telemetry and install guide docs
- ddd-drift audit and the docs it checks against code
- Audit skills governed by shared RULES.md
- UI guideline enforcement layers (eslint, vitest, cypress, audit)
- Shell-declared browser storage entries
- Copy terms merged from shared and module YAML
- admin-key module declarative config

## Index Metadata
- Provider: `claude-code`
- Model: `claude-sonnet-5-5`
- Index revision: `255e180cf933879bdcd032616202d4dc37750ea1718fe190e170d1ab89547c91`
- Indexed chunks: `2846`
- Memory entries: `0`

## Query
- Semantic query: `2brain query <repo-path> "your question" --top-k 5`
- Structure (how things connect, JSON): `2brain structure <repo-path> overview`, `find <words>`, `show <file-or-symbol>`, `path <from> <to>`
- Add durable memory: `2brain remember <repo-path> "fact/decision/runbook" --kind fact`

