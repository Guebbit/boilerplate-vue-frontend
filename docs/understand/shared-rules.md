---
type: concept
audience: [developer]
---

# Shared rules

A rule that is only **data** (a list, a map, a few names) lives in a YAML file under
`shared/rules/`, checked by a Zod schema, and `npm run regenerate` turns it into a gitignored
`as const` TypeScript file the code imports. The point is a second reader: another frontend, or a
doc, can take the YAML without taking the code.

The backend runs the same generator over its own `shared/rules/` (see the shared-rules page in its theory docs).
This page is the frontend's half.

## How a file becomes code

```mermaid
flowchart LR
  Y["shared/rules/name.yaml"] --> G["gen:shared-rules\nscripts/contracts/generate-shared-rules.ts"]
  Z["Zod schema +\ngenerate spec\n(shared-rules/rules.ts)"] --> G
  S["contracts/cookies.yaml\n(synced from the backend)"] -.-> G
  G --> T["name.generated.ts\nnext to the code that imports it"]
  G --> J["shared/rules/schemas/name.generated.schema.json"]
  T --> C["application code"]
```

- `npm run check:contracts` runs the generator with `--check`: a stale committed schema fails it. The `.generated.ts`
  files are gitignored and rebuilt by `postinstall`, so `--check` finds them fresh after any install.
- The generator writes only what the registry lists. A YAML nobody lists is dead data.
- Two shapes, the backend's: `verbatim` (dump the parsed data) and `keyed-list`
  (`{ value, description }` rows become `{ KEY: 'value' }`). Nothing here uses `keyed-list` yet.

## Today

| YAML                                                                 | Generated file                                    | Read by                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------- |
| `shared/rules/browser-storage.yaml`                                  | `src/infrastructure/browser-storage.generated.ts` | `browser-storage.ts` (names and items)                                           |
| `shared/rules/static-pages.yaml` + each module's `static-pages.yaml` | `src/infrastructure/static-pages.generated.ts`    | `static-pages.ts`                                                                |
| `shared/rules/copy-terms.yaml` + each module's `copy-terms.yaml`     | `tests/support/copy-terms.generated.ts`           | `tests/cross-cutting/copy-style.spec.ts` (the words the copy avoids, per locale) |

Not data on purpose: the route table (73 routes; the router would have to be rebuilt from data plus
a component map) and the theme palette. Both wait for a second frontend that needs them.

## Browser storage: three sources, grouped

The inventory merges three sources. The backend's cookies arrive as `contracts/cookies.yaml`
(`sync:frontend` copies it; never edit it here). The shell's own items are in
`shared/rules/browser-storage.yaml`. Each module declares the items it sets in its own
`src/modules/<module>/browser-storage.yaml`, in the same format, and the generator reads every one
that exists: a build without the module has none of its rows.

There is no central order list. A row names a `group`: `sign-in`, `choices`, `cart` or `consent`,
listed in that order. Inside a group the backend's cookies come first (they are all `sign-in`),
then the shell's rows, then each module's by folder name, each in file order. Every row carries
its `owner` (`backend`, `shell` or the module folder), and a module's privacy-table component lists
the rows whose owner is itself, so no component keeps a list of ids.

The build fails when an id is declared by two sources, when an own row reuses a backend id, or when
two rows share a stored name. Purpose and lifetime texts are not in any file: they are translation
keys under `browser-storage.rows.<id>`.

The synced file is read through a loose schema (`syncedCookiesSchema`): the backend owns the rest of
each row. It accepts only `necessity: necessary` and `setter: backend`, because the frontend's table
has no word for anything else; a backend row that says otherwise fails the build instead of showing
a wrong cell.

## Static pages: the shell's list plus module fragments

The prose pages are the shell's `shared/rules/static-pages.yaml` plus any
`src/modules/<module>/static-pages.yaml`, in the same format (`pages:`), read the way the module
browser-storage files are. The list is the shell's pages, then each module's by folder name, so a
build without the module lacks its pages and the generated `STATIC_PAGE_NAMES` stays a literal
tuple (`StaticPageName` keeps its literal type). A page listed twice, by the shell and a module or by
two modules, fails the build. A listed page still needs its route and its view's text in the
module's own `routes.ts` and locales: the list names the page, the module supplies it.

## Adding a rule

1. Write `shared/rules/<name>.yaml`, a comment on every list saying why it is shaped that way.
2. Add its schema and one row (`source`, `inputs`, `generate`) to `SHARED_RULES` in
   `scripts/contracts/shared-rules/rules.ts`.
3. `npm run regenerate`, then import the generated constant where the literal used to be.
4. Add the schema's refusals to `tests/unit/scripts/contracts/shared-rules.spec.ts`.
