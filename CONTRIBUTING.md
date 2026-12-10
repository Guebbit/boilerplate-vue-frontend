# Contributing

The house rules are in [CLAUDE.md](CLAUDE.md); the docs are in [`docs/`](docs/index.md). This page is
the short path from an idea to a merged commit. For where things live, read
[ARCHITECTURE.md](ARCHITECTURE.md).

## Before you start

1. Run it locally: [Run locally](docs/build/run-locally.md).
2. A contract change (an endpoint, an event, a schema) starts in the backend, then arrives here by
   `npm run sync:frontend`. Never edit `openapi.yaml`, `asyncapi.yaml` or `contracts/` by hand. See
   [OpenAPI workflow](docs/build/openapi-workflow.md).
3. A rule that is only data goes in `shared/rules/*.yaml`; a backend-owned rule arrives under
   `contracts/` and is never edited here. See
   [Shared rules](docs/understand/shared-rules.md).
4. Open a question first when two designs are close, or the change adds a dependency.

## Write it down

- A new dependency is listed on [Package dependencies](docs/reference/package-dependencies.md) in
  the same change. Look in `package.json` and the platform before npm.
  See [Dependency vetting](docs/build/dependency-vetting.md).
- A behaviour change ships with its test, and with its docs page if the page lists it.
- A comment follows [Code comments](docs/build/code-comments.md).

## The gate ladder

| Step            | Command                         | When                               |
| --------------- | ------------------------------- | ---------------------------------- |
| Check one slice | eslint, prettier, tests by file | while you work                     |
| Light gate      | `npm run complete:light:fix`    | before a commit or a merge         |
| Full gate       | `npm run complete`              | only when a maintainer asks for it |

The pre-commit hook fixes lint and formatting on the staged files, then runs `check`, the type-check and
the unit suite over the whole tree. A new or changed Cypress spec is run by
file before the commit.

## Commits

- Format: `type(scope): subject`, checked by the `commit-msg` hook. The scope is the module or area
  the change lands in.
- The subject says what the change does for the user or system, not which files moved.
- One commit per change: code, tests and docs together.
- Stage explicit paths and commit with them: `git add <paths>` then `git commit -m "…" -- <paths>`.
  Never `git add -A` or `git add .`, since another session may have untracked work in the tree.
- Do not use `--no-verify` unless the full gate has just passed on the current tree.
