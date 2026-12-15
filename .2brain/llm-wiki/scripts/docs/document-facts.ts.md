---
source: scripts/docs/document-facts.ts
source_sha256: 562d490d4cf6b5d371bf4ef36e1e7890e65cdbeb5fc4e1fb3241ab60f57e7407
context_sha256: 106866f5a7364f0fe84ace06a3101260800a29c76dc93bc7d877661d4072cbef
generated_at: 2026-12-14T09:33:47.579448+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/document-facts.ts

## Purpose
Pure, text-in/findings-out checks for facts a docs page states about `package.json` and the generated API contract. It needs no git tree, only a page's markdown and lists of known names, so each rule is a plain function that a spec can drive with fixtures. The caller supplies pages and name sets and reports the findings.

## Key elements
- `DocumentPage` (`{ path, text }`) and `FactFinding` (`{ page, problem }`): the input and output shapes shared by every check.
- `npmScriptsCited(text)`: distinct `npm run <name>` script names in a page, inline or fenced. A trailing `--` argument list is not part of the name.
- `missingScripts(pages, known)`: findings for cited scripts absent from the `known` set.
- `listedPackages(text)`: package names from code spans in the second cell of markdown table rows. Only `vue` or `@scope/name`-shaped spans count.
- `staleListings(page, installed)`: findings for listed packages that are not in the `installed` set.
- `fencedContractImports(text)`: `{ from, name }` for each name imported from `@api` or `@api/schemas` inside code fences. It drops `type` markers and `as` aliases.
- `unknownContractImports(pages, exportsOf)`: findings for imported names that the contract does not export. `exportsOf` is a record of export-name sets keyed by specifier.
- `exportedNames(source)`: reads a generated TS file by regex and returns names from `export [declare] const|function|type|interface|enum|class Name` at line start.
- `missingFrontMatter(pages)`: requires a leading `---` block with a `type` from `concept`, `task`, `reference` or `troubleshooting`. It also requires `audience` to be a non-empty list drawn from `staff`, `owner`, `developer`, `architect`, `operator` or `anyone`. `docs/index.md` is exempt.

## Relationships
- `scripts/docs/check-references.ts`: the consumer. Its header names it as the supplier of pages, files, and known-name sets, and as the reporter of the findings returned here.
- `tests/unit/scripts/document-facts.spec.ts`: the unit spec for these functions, driven by fixtures.
- `scripts/lighthouse/evaluate.ts`: linked in the dependency graph. Nothing in this file shows a direct interaction.
- Depends on the `yaml` package (`parse`) for front-matter.

## Notes
- `exportedNames` assumes orval's output style (plain `export <kind> Name` at column zero). Exports written any other way would be missed, and imports of them would be flagged as unknown.
- `unknownContractImports` indexes `exportsOf[from]` directly. The record must have entries for both `@api` and `@api/schemas`.
- `listedPackages` reads only the second cell of each table row (`line.split('|', 3)[2]`), so prose or other columns cannot count as a package listing.
- In front-matter, a block that parses to a non-mapping counts as `{}`, so it reports missing `type` and `audience`. A page with no block gets a single "no front-matter block" finding.
