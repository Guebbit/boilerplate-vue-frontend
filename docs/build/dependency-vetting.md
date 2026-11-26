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
    - a usable licence,
    - a sane dependency tree.
3. **Only then write it ourselves**, and say why in one line.

When a choice is close, present the options and the trade-off.

## Where it gets written down

A new dependency gets its group and purpose in
[Package Dependencies](../reference/package-dependencies.md) in the same change.
A library only one module imports goes in that module's page under `docs/modules/`, in a
`## Libraries` section.
