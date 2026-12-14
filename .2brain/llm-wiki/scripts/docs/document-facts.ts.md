---
source: scripts/docs/document-facts.ts
source_sha256: 562d490d4cf6b5d371bf4ef36e1e7890e65cdbeb5fc4e1fb3241ab60f57e7407
context_sha256: 106866f5a7364f0fe84ace06a3101260800a29c76dc93bc7d877661d4072cbef
generated_at: 2026-12-14T07:46:05.227255+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/document-facts.ts

## Purpose

Pure, text-in/findings-out checks for facts that docs pages state about `package.json` scripts, installed dependencies, the generated API contract, and page front-matter. It has no git or filesystem access: callers supply page text and name lists, so each rule can be driven by a fixture in a spec. It is kept separate from the file-path sweep for that reason.

## Key elements

- `DocumentPage` (`{ path, text }`): the unit each check runs over.
- `FactFinding` (`{ page, problem }`): one failed claim, with a one-line description.
- `npmScriptsCited(text)`: distinct `npm run <name>` script names cited inline or in fences. A trailing `--` argument list is excluded.
- `missingScripts(pages, known)`: findings for cited scripts not in the `known` set.
- `listedPackages(text)`: package names from code spans in the **second cell** of markdown table rows. It only accepts names that look like `vue` or `@scope/name`.
- `staleListings(page, installed)`: findings for listed packages that are not in the `installed` set.
- `fencedContractImports(text)`: `{ from, name }` for each name in a code-fence `import { … } from '@api'` or `'@api/schemas'`. It drops `type` markers and `as` aliases.
- `unknownContractImports(pages, exportsOf)`: findings for imported names missing from `exportsOf[from]`.
- `exportedNames(source)`: regex-extracts exported names from a generated TypeScript file. It matches `export [declare] const|function|type|interface|enum|class Name` at column zero.
- `missingFrontMatter(pages)`: requires a front-matter block with a valid `type` and a non-empty `audience` list. `docs/index.md` is exempt.

## Relationships

- `check-references.ts` is the caller. It supplies the pages, the script names, the installed package names and the contract export sets, and reports the findings returned here.
- `tests/unit/scripts/document-facts.spec.ts` tests these functions directly with fixtures.
- `scripts/lighthouse/evaluate.ts` is a graph neighbor, but nothing in this file's content shows an interaction with it.

## Notes

- Front-matter is parsed with the `yaml` package's `parse`. A block that is not a mapping is treated as `{}`, which yields `type` and `audience` findings. A page with no `---` block gets a single "no front-matter block" finding.
- Allowed `type` values: `concept`, `task`, `reference`, `troubleshooting`. Allowed `audience` values: `staff`, `owner`, `developer`, `architect`, `operator`, `anyone`. `audience` must be an array, not a bare string.
- `exportedNames` depends on orval's output format. Indented or re-export forms such as `export { … }` are not matched.
- `unknownContractImports` indexes `exportsOf[from]` directly. The caller must provide entries for both `@api` and `@api/schemas`.
- Only single-quoted `from '@api'` imports are detected.
