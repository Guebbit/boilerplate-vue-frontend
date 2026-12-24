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
- `file()` (56 edges)
- `asStub()` (51 edges)
- `error()` (36 edges)
- `setupNodeEvents()` (28 edges)
- `ViewportName` (24 edges)
- `include` (23 edges)
- `Chainable` (22 edges)
- `value()` (21 edges)
- `wireModulesIntoCore()` (21 edges)

## Cross-cutting flows
- Workflows reporting red streaks through notify-failure
- Workflows that check out the paired backend
- Module registration and boot chain
- Design system and review docs
- Audit skills governed by shared RULES.md
- Browser storage declarations joined by regenerate
- Copy terms merged from shared and module YAML
- Guebbit favicon and brand icon set
- Backend-owned contract files synced into this repo
- Scheduled workflows that run main and core on a staggered cron
- Modules carried by the empty tier
- Frontend observability stack
- Consent-gated telemetry docs
- Backend-owned contract and pairing check
- Module architecture documentation set
- Request, routing and access documentation flow
- ddd-drift audit and the docs it checks against code
- UI guideline enforcement layers (eslint, vitest, cypress, audit)
- admin-key module declarative config

## Index Metadata
- Provider: `claude-code`
- Model: `claude-sonnet-5-5`
- Index revision: `e3d356644add2567b8b7777055fd914102d7fdc5640e0ee65f8dc4500ec837ea`
- Indexed chunks: `5374`
- Memory entries: `0`

## Query
- Semantic query: `2brain query <repo-path> "your question" --top-k 5`
- Structure (how things connect, JSON): `2brain structure <repo-path> overview`, `find <words>`, `show <file-or-symbol>`, `path <from> <to>`
- Add durable memory: `2brain remember <repo-path> "fact/decision/runbook" --kind fact`

