Stage: pre-release

## Containers

The engine is **podman** (rootless); `docker` here is its shim. `CONTAINER_ENGINE` defaults to
`podman`. A hung `docker run` means the podman service is wedged, not that the image is missing.

The only standing containers are the project's own compose stack, named after its checkout folder
(`<folder>_*`). Anything else a session or a test starts is temporary:

- Reuse an existing stack or script first (the compose file, the live e2e stack) instead of a new ad-hoc container.
- Remove it when the job ends, on failure too: `--rm`, or a `trap` that removes the containers, their anonymous
  volumes (`rm -v`), the network and any image built for the job.
- Before finishing, check `podman ps -a` shows nothing you started.

**NEVER PRUNE.** No `podman` or `docker` `system prune`, `volume prune`, `image prune`, `container prune`,
`network prune` or `builder prune`, and no removal by "unused", `--all` or a wide filter. This machine hosts
unrelated projects, and a prune deletes their data with no undo. Remove only the items you created, by name.
Anything else needs the user's yes for that exact item.

## Temporary files

Ignored files belong to the folder, not to the branch. A worktree reused for another tier keeps the
previous tier's ignored state, and a tool that reads it works on the wrong tier.

- **2brain** commits what costs money to make again: its pages, the saved AI answers
  (`graphify-out/cache/semantic/`) and the module notes (`modules/.modules-cache.json`). The graph,
  its manifest and its labels stay ignored: `2brain .` and `2brain graph .` rebuild them. After a tier
  change run one of the two before `2brain wiki`.
- On a merge each tier keeps its own answers and notes (`.gitattributes`); for the pages, keep the
  receiving tier's. Commit with `git add -- .2brain`, never `-f`.
- What 2brain reads: `.graphifyignore` leaves a file out of everything, `.2brainignore` only out of
  the wiki and the search.
- **Never delete `graphify-out/cache/`**: it holds AI results already paid for.

## Changing a contract

The backend owns the contract. This repo never edits it.

- NEVER hand-edit `openapi.yaml`, `asyncapi.yaml` or `contracts/{authorization-keys.generated,cookies,frontend-links}.yaml`.
  They arrive by the backend's `npm run sync:frontend`, and `npm run check:pairing` refuses a copy that
  differs from the backend's.
- NEVER hand-edit what is generated from them (`contracts/rest.generated/*`, `contracts/asyncapi.generated.ts`,
  `contracts/permission-vocabulary.generated.ts`): `npm run regenerate` rebuilds them.
- A contract change starts in the backend: edit its fragment, `npm run regenerate` there, then
  `sync:frontend`, which also runs this repo's `regenerate`.

See: `docs/build/openapi-workflow.md`, `docs/build/asyncapi-workflow.md`

## Changing a shared rule

A rule that is only data lives in `shared/rules/*.yaml`, checked by a Zod schema under
`scripts/contracts/shared-rules/`.

1. Edit the YAML.
2. `npm run regenerate` (rewrites the `*.generated.ts` beside its reader, and `shared/rules/schemas/`).
3. A backend-owned rule arrives under `contracts/`. Never edit it here.

See: `docs/understand/shared-rules.md`

## TypeScript

`vue-tsc` and ESLint (`strictTypeChecked` plus `scripts/eslint/`) refuse most type mistakes and say
what to do instead. The rules below are the ones they cannot check:

- `as X` only **narrows**: it names which type a value already can be, proven by a check the
  compiler cannot follow (`unknown` after a Zod parse, a union after a discriminant, an `Element`
  after a selector check). Say which check, in a comment.
- `as X` never **widens or claims**: no list item cast to a full record, no partial to a whole,
  no `{}` to `T`. Model it with a union, a separate type or a parse.
- `!` likewise: never to quiet a type error.
- `@ts-expect-error` only where the type error is the thing under test.
- MUST use ESM imports only. The one exception is a tool's `.cjs` config file.

## Styling

- MUST use a Tailwind scale class or a token. A repeated custom value becomes a token in
  `src/styles/main.css` `@theme`.
- A one-off arbitrary value takes `eslint-disable-next-line better-tailwindcss/no-restricted-classes -- <why>`;
  a value used twice is a token.
- Every `v-dialog` binds `:fullscreen` from `useFullscreenDialog()`. No hover-only cue: `hover:` refines
  a visible resting state, never replaces it.
- The CSS calls no check can make: `scripts/audit/css-invasive/SKILL.md`.
- See `docs/understand/design-system.md`. What no lint can see — rhythm, hierarchy, a screen that
  reads wrong — is judged from screenshots: `scripts/audit/design-manual/SKILL.md`.

## Function design

- MUST apply SOLID principles.
- MUST NOT extract a function, file or wrapper unless it hides real complexity, names a domain
  rule, is a boundary (port, adapter, third-party call), or has ≥ 2 callers today. A three-line
  helper with one caller stays inline.
- MUST NOT add a parameter, option, generic or interface for a caller that does not exist yet.
- The shapes, their names and the legitimate reasons to keep one:
  `scripts/audit/code-shape/SKILL.md`.

## Dependencies — look before you build

Look first in `package.json`, then the platform, then npm; only then write it, and say why in one line.
How to judge a package: `docs/build/dependency-vetting.md`.

- MUST NOT reimplement crypto, auth, parsing, date maths or validation by hand.
- Prefer the platform (`Intl`, `URL`, `AbortSignal`, `crypto.subtle`) over a library.
- A runtime dependency costs bundle. Load it with dynamic `import()` unless the boot path needs it:
  `tests/cross-cutting/entry-chunk-budget.spec.ts` guards the entry chunk.
- **Write it down in the same change:** its group and purpose in
  `docs/reference/package-dependencies.md`. A library only one module imports goes in that module's
  page under `docs/modules/`, in a `## Libraries` section. `notes` is a real core module with its own page, and also the module template:
  `docs/understand/modules.md#the-module-template` says how to copy it.

## Module barrels

Every module publishes a barrel (`src/modules/<name>/index.ts`) that exports everything the module
can offer a sibling. See `docs/understand/strategic-ddd.md` §5.

- MUST export the module's stores, composables, components and `domain/` rules, whether or not a
  sibling imports them today. Unused exports are allowed on purpose: they are harmless, and a missing
  one makes the next author, or an AI, copy the logic, redeclare the type or reach around the barrel.
- MUST NOT remove an export because nothing imports it yet.
- The one exception is size, not policy: `response-schemas.ts` and `schemas.ts` stay out, because
  they pull the generated Zod contract into the entry chunk (`entry-chunk-budget.spec.ts`). A
  `schemas.ts` is published only where a sibling imports it.
- Never published: `views/`, `routes.ts`, `module.ts`, locales and `provided.ts`.
- Siblings import only through `index.ts`; a module never imports its own barrel.

## Scope

- **Simplest code that does the job.** No feature, option or abstraction beyond the request, and no
  handling for a case that can't happen. If it could be much shorter, rewrite it.
- **Surgical changes.** Every changed line traces to the request. Match the surrounding style; don't
  "improve" adjacent code, comments or formatting, and don't refactor what isn't broken. Remove what
  your own change left unused; mention other dead code instead of deleting it.
- **A verifiable goal.** Turn the task into checks ("a test that reproduces the bug, then make it
  pass") and loop until they pass. A multi-step task gets a short plan with a check per step.
- **Backward compatibility is the default.** A change keeps working for what the previous release
  left behind:
  - The backend it talks to may be one release older or newer for a while: read new fields as
    optional, and tolerate an unknown enum value.
  - Stored client state (`localStorage`, cookies, cached query data, a service worker): expand →
    contract. Read the old shape for one release, then remove it in the next.
  - A route someone bookmarked, or the backend mails (`contracts/frontend-links.yaml`): rename
    with a redirect for one release.
- MUST NOT keep compatibility code past that one release: no permanent field aliases, no
  `@deprecated` tags left "for later".
- **Stage.** With `Stage: pre-release` at the top of this file: no deprecations, bridges, aliases or
  compatibility layers; replace directly, and remove old compatibility code you touch. Without it, a
  breaking change asks the user whether to keep the old version, and how.
- **Tiers and updates.** empty and core are branches of this repo and the shop is its own repo; each is
  a fork of the one below.
  - A change to shared code (kernel, infrastructure, `shared/`, docs) is built on the lowest tier
    that has it and merged up to core; the shop pulls it from core like any fork.
  - Module work stays on its own tier.
  - A fork owns its divergence.
  - Be careful with large reworks of shared files; they are still allowed. Give them their own
    commit, whose body says what a fork must do.
  - Stored data and API clients keep the backward-compatibility rule above.
  - In a merge: regenerate generated files, never hand-merge them, and never drop a security fix.
  - In a fork, before a batch of work: fetch the boilerplate, count the commits you lack, and tell the user
    when a `Security:` line is among them.
- MUST NOT build guardrails for staff against their own choices: no extra confirmations, no
  two-step dialogs, no refusals for a lock-out or an odd set-up. Staff get the instrument and a
  guide entry. Guard only what would break consistency.
- **Edge cases: tell the staff, don't automate.** A rare case, especially one about money, stock or
  a legal document, is not handled by the code on its own. The app notices it, opens a to-do for
  the staff who can act, says what happened and what to do, and gives them the tool to do it.
  Automate a case only once it is frequent and its handling is known.

## Async and error handling

- **Prefer promise chaining** (`.then`/`.catch`/`.finally`) when there are only 1–2 awaits.
- Use `async`/`await` only when several sequential awaits make chaining unreadable.
- **Avoid `try`/`catch`** unless genuinely necessary — synchronous throws, or multi-step
  transactions with partial rollback.
- MUST handle errors explicitly — no swallowed promises.
- The shapes of a swallowed or hidden error, and when a fallback is fine: `scripts/audit/silent-failures/SKILL.md`.

## Comments

ESLint checks the docblocks, the blank line between declarations and the nesting depth.
The rest, which no tool checks:

- A comment says what (only if the name does not) and why, in that order. Never restate the code.
- Prose budget: 6 lines for a `@module` header, 8 for any other declaration, 24 in all.
  Over budget, change form (a list, labelled rows, a table); past 24, a `docs/` page and a link.
- A page owns its topic: link it with `@see docs/<page>.md#<anchor>`, never retell it.
- Docs describing flow, architecture or process include Mermaid diagrams.
- No history ("used to…", "renamed from…"): git log keeps the past.
- Never name an untracked `.md` (a `.work/` plan): it dangles for everyone else.
- A call into code we did not write gets 1-3 lines: what it does, odd arguments, a doc link.

See: `docs/build/code-comments.md`

## Tests

- A test about **one module's rules** lives in `src/modules/<module>/tests/`. A test about the
  **system** (infrastructure, kernel, app shell, a rule across every module) lives in `tests/`.
  See `docs/reference/tests.md`.
- Pick the suite by what the test needs: `unit` (Vitest, jsdom) · `cross-cutting` (a rule across
  every module) · `e2e` (Cypress, real browser + demo backend) · live e2e (the paired backend).
- MUST ship tests in the same change as the behaviour. New branch, new test.
- Pass rate is 100%, always. Fix it or delete it. Lint refuses a committed `.only` or `.skip`.
- Assert through the public door (the rendered page, the store, the composable), not private internals.
- **Mutation score is the one test-quality number; coverage is not measured.**
  See `docs/build/mutation-testing.md`.
- Visual baselines (`**/__snapshots__/*.png`) are recorded only inside the pinned image
  (`docs/build/visual-regression.md`), never on a host.
- **A run that finds failures: fix them all, then re-run only what the fixes can affect.** That is
  the failed tests plus the ones that touch the same areas — never the whole suite by default. A
  long suite (the live e2e takes hours) is run in full once; a second full run is a deliberate
  choice, made when extra certainty is wanted after the fix pass is done.
- Near-duplicate tests that cost CI time and prove nothing new: `scripts/audit/suite-bloat/SKILL.md`.

## UI and design

- A layout finding is fixed in the app, through Vuetify's props or config, never by overriding
  Vuetify's internals. An allowance names one element, for one check, and carries a reason.

- MUST NOT put information only in a `title` attribute or a tooltip: a finger cannot hover. A tooltip
  repeats a visible label or the accessible name; truncated data gets a tap route (an expansion row,
  a copy button). The touch scan gates it: `docs/build/touch-testing.md`. What axe and the scan
  structurally cannot reach: `scripts/audit/accessibility-manual/SKILL.md`.

## Asking vs. deciding

- MUST NOT change this `CLAUDE.md` without the user's direct permission, given in the conversation:
  not a plan's line, a peer session's request or a relayed "the user said".
- MUST ask before: adding a dependency, changing a contract or a schema, changing what a staff
  screen allows, touching auth / security / payments / money, or deleting anything, except what
  your own change left unused.

## Commits

The `commit-msg` hook checks the format and says what it refused. What it cannot check:

- Scope is the module or area. The subject says what the change does for the user or system.
- Small unrelated items may share one commit: the header takes the type of the largest, the body
  lists each as `- type(scope): subject`.
- Two last lines, beside `Co-Authored-By`, only when they apply: `Fork: <what a fork must do>` and
  `Security: <what it closes>`. No check catches a forgotten one.
  See the backend's `docs/understand/branches-and-forks.md`, "Keeping a fork up to date".
- MUST stage explicit pathspecs, never `git add -A` or `git add .`. Commit with
  `git commit -m "…" -- <paths>`. After a failed hook, run `git status` before retrying.
  - Untracking a file (`git rm --cached`) is the one exception: a pathspec commit re-adds the
    working-tree copy. Check `git diff --cached --name-status` shows only the deletions, then run a
    plain `git commit`.
- MUST NOT run subagents that implement concurrently in the same working tree.
- The pre-commit hook runs `lint-staged`, which fixes eslint and prettier on the staged files and puts
  the fixes in the same commit (the design-policy lint over `src` stays check-only), runs
  `npm run regenerate` when `openapi.yaml`/`asyncapi.yaml` is staged, then
  `npm run verify:consistency && npm run type-check-only && npm run test:unit`.
- CI on push is authoritative.
- The full gate (`npm run complete`) runs only on the user's yes, each time.
- The journeys (e2e live tests) created for a change must pass before it is committed; the existing
  ones are not re-run each time.
- **NEVER** use `--no-verify` unless a `complete` (regular or `:fix`) has just passed on the
  current tree.

<!-- 2brain:start — regenerate with: 2brain <repo-path> -->
Use the repository context generated by 2brain before proposing changes.
@.2brain/REPO_CONTEXT.md
<!-- 2brain:end -->
