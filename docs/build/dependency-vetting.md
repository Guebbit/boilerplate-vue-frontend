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

| Package                                                      | Advisory                                                                                                                                                                                                                       | Why it is acceptable                                                                                                                                                                          | Review by  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `vite` 5.4.21, `esbuild` 0.21.5 (both via `vitepress` 1.6.4) | GHSA-4w7w-66w2-5vf9, GHSA-9jrq-w75r-8gcw, GHSA-rq7h-c2jc-7f22, GHSA-fx2h-pf6j-xcff, the `launch-editor` ones: GHSA-v6wh-96g9-6wx3, GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw, GHSA-587h-7wmj-h5pm; esbuild: GHSA-67mh-4wv8-2f99 | The docs site's local dev server only; a devDependency, outside the production audit. `vitepress` 1.6.4 is the latest stable and asks for `vite ^5.4.14`. Drop it when vitepress 2 is stable. | 2027-03-10 |
