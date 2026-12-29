---
type: task
audience: [developer]
---

# Dependency Vetting

What earns a place in `package.json`. The short rule lives in `CLAUDE.md`; the judging lives here.
The paired backend keeps the same page, with the measuring rules added: its
[Dependency Vetting](https://github.com/Guebbit/boilerplate-node-backend/blob/main/docs/build/dependency-vetting.md).

## Look before you build

Open source first. In this order:

1. **Already in the repo.** Read `package.json` first, `@guebbit/*` toolkits included.
2. **A maintained library.** Judge it on support, not stars:
    - released in the last ~12 months,
    - issues answered,
    - typed (or has `@types/*`),
    - a usable licence ([the licence report](./dependency-audit.md#licence-report) lists what needs a look),
    - a sane dependency tree.
3. **Only then write it ourselves**, and say why in one line.

When a choice is close, present the options and the trade-off.

## Where it gets written down

A new dependency gets its group and purpose in
[Package Dependencies](../reference/package-dependencies.md) in the same change.
A library only one module imports goes in that module's page under `docs/modules/`, in a
`## Libraries` section.

## Exceptions with no fix yet

A known-vulnerable package with no installable fix stays in the lockfile only with a written reason and a date to look again.

| Package                                                                                                                                                                   | Advisory                                                                                                                      | Why it is acceptable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Review by  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `ajv` 5.5.2, 6.5.2 (`@asyncapi/modelina`); `glob` 13.0.7 (`@vue/test-utils` → `js-beautify`); `minimatch` 10.2.6 (`@stryker-mutator/core`, `js-beautify`, `editorconfig`) | ajv: GHSA-v88g-cgmw-v5xw, GHSA-2g4f-4pwh-qvx6; glob: GHSA-qxr8-q827-836c; minimatch: GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 | Build and test tools only, outside the production audit. `ajv`: neither copy is ever loaded (`parserapiv2` declares the RAML libraries that hold them and imports neither). `js-beautify`, `editorconfig`: `wrapper.html()` uses `js-beautify` as a library, which loads no `glob`, `editorconfig` or `minimatch`; only its command line does, and nothing here runs it. `@stryker-mutator/core`: g3hv needs a crafted pattern, and ours come from our Stryker settings; c859 needs `escape()`, which it never calls. Ends when the parents ask for a repaired copy. | 2027-03-10 |

An accepted alert is also closed on GitHub ("dismissed", tolerable risk) with a link to its row; it does not come back by
itself, the row's date does.
