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

- **First contact with an unfamiliar codebase** → `.2brain/llm-wiki/OVERVIEW.md` for orientation, then `.2brain/modules/target-repo_INDEX.md` for the module map.
- **Editing or reading a source file** → read `.2brain/llm-wiki/<path>.md` first (page path = source path + `.md`). It carries the file's purpose, key elements, graph neighbours, and gotchas not in the source.
- **"How is this structured?" / "where does X live?"** → `.2brain/arch/overview.md`, then the component page it points to.
- **"How do I run / build / test / deploy this?"** → `.2brain/EXECUTION.md`.
- **"How does X reach Y?" / "what depends on X?"** → `2brain structure <repo-path> path <fileA> <fileB>` or `show <file>` (JSON, from the dependency graph).
- **Anything else, or you don't know which file** → `2brain query <repo-path> "question"`.

Artifacts describe commit `d80f8749cb7d9c4b072fdde51ae798daba3fbff8`. Before relying on a wiki page, check its source: `git diff --quiet d80f8749cb7d9c4b072fdde51ae798daba3fbff8 -- <file>` (and `git status` for uncommitted edits). Changed → prefer the source for that file and say so. Unchanged → trust the page.

## Most-used code
Change these with care — widely depended on:
- `wireModulesIntoCore()` (101 edges)
- `error()` (85 edges)
- `asStub()` (80 edges)
- `scripts` (68 edges)
- `file()` (60 edges)
- `aProblem()` (51 edges)
- `orvalMutator()` (50 edges)
- `parseOrvalFixture()` (47 edges)
- `useAccountProfileStore` (34 edges)
- `key()` (31 edges)

## Cross-cutting flows
- Workflows that report a red streak via the notify-failure action
- Paired backend contract sync and verification
- Hardened production image: compose, Dockerfile, CI smoke test, image scan
- Rule, permission set and role authorization model
- Step-up gated credential and role changes
- Consent-gated Faro and Umami telemetry
- File Glossary reference pages
- Contract-first codegen and pairing flow
- E2E journey harness flow
- Module system documentation cluster
- Design system and review documentation
- Request lifecycle: flow, strategies, security and routing
- Guebbit favicon and brand icon set
- Audit skills governed by RULES.md
- Web defence open findings and third-party scripts
- Audit skills sharing RULES.md and the mutation report
- Core-tier module manifests
- Browser-storage declarations joined by regenerate

## Index Metadata
- Provider: `claude-code`
- Model: `claude-sonnet-5-5`
- Index revision: `641271a49ed6331d3104091d9f0b325a47e6308f3c71954228fa7ddac556a8dd`
- Indexed chunks: `7517`
- Memory entries: `0`

## Query
- Semantic query: `2brain query <repo-path> "your question" --top-k 5`
- Structure (how things connect, JSON): `2brain structure <repo-path> overview`, `find <words>`, `show <file-or-symbol>`, `path <from> <to>`
- Add durable memory: `2brain remember <repo-path> "fact/decision/runbook" --kind fact`

