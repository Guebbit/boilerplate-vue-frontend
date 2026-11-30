## Containers

The engine is **podman** (rootless); `docker` here is its shim. `CONTAINER_ENGINE` defaults to
`podman`. A hung `docker run` means the podman service is wedged, not that the image is missing.

The only standing containers are the project's own compose stack, named after its checkout folder
(`<folder>_*`). Anything else a session or a test starts is temporary. `<crew>` below is this project's
crew id, the `crew:` line of `.work/crew.md` (`boilerplate` in the boilerplate itself):

- Reuse an existing stack or script first (the compose file, the live e2e stack) instead of a new ad-hoc container.
- When one is really needed, name it `<crew>-<purpose>-*` and label it `crew=<crew>`, so its owner is obvious.
- Remove it when the job ends, on failure too: `--rm`, or a `trap` that removes the containers, their anonymous
  volumes (`rm -v`), the network and any image built for the job.
- Before finishing, check `podman ps -a --filter label=crew=<crew>` shows nothing you started.

**NEVER PRUNE.** No `podman` or `docker` `system prune`, `volume prune`, `image prune`, `container prune`,
`network prune` or `builder prune`, and no removal by "unused", `--all` or a wide filter. This machine hosts
unrelated projects, and a prune deletes their data with no undo. Remove only the items you created, by name or by
the `crew=<crew>` label. Anything else needs the user's yes for that exact item.

## Changing a contract

The backend owns the contract. This repo never edits it.

- NEVER hand-edit `openapi.yaml`, `asyncapi.yaml` or `contracts/{authorization-keys.generated,cookies,frontend-links}.yaml`.
  They arrive by the backend's `npm run sync:frontend`, and `npm run check` refuses a copy that
  differs from the backend's.
- NEVER hand-edit what is generated from them (`contracts/rest.generated/*`, `contracts/asyncapi.generated.ts`,
  `contracts/permission-vocabulary.generated.ts`): `npm run regenerate` rebuilds them.
- A contract change starts in the backend: edit its fragment, `npm run regenerate` there, then
  `sync:frontend`, which also runs this repo's `regenerate`.
- From a lane worktree, sync into the paired frontend worktree, never into this repo's main.

See: `docs/build/openapi-workflow.md`, `docs/build/asyncapi-workflow.md`

## Changing a shared rule

A rule that is only data lives in `shared/rules/*.yaml`, checked by a Zod schema under
`scripts/contracts/shared-rules/`.

1. Edit the YAML.
2. `npm run regenerate` (rewrites the `*.generated.ts` beside its reader, and `shared/rules/schemas/`).
3. A backend-owned rule arrives under `contracts/`. Never edit it here.

See: `docs/understand/shared-rules.md`

## TypeScript

Every rule in this section is machine-checked: `strictTypeChecked` plus the project-local rules in
`scripts/eslint/`. The reasoning is written out because it matters when you hit one.

- MUST use `strict: true` in all TypeScript code.
- MUST NOT use `any`. Use `unknown` plus type narrowing.
- MUST NOT use `as unknown as X`, nor `as any as X`, tests included. A double cast launders `any`.
  - Fix the type at its source: a typed factory, a type guard, or a parse through the generated
    Zod schemas in `contracts/rest.generated/`.
  - One exception, for hand-built test stubs only: `asStub<T>()` from `tests/support/stub.ts`.
- `as X` only **narrows**: it names which type a value already can be, proven by a check the
  compiler cannot follow (`unknown` after a Zod parse, a union after a discriminant, an `Element`
  after a selector check). Say which check, in a comment.
- `as X` never **widens or claims**: no list item cast to a full record, no partial to a whole,
  no `{}` to `T`. Model it with a union, a separate type or a parse. (An object literal cast to a
  type is lint-enforced: `consistent-type-assertions`.)
- `!` likewise: never to quiet a type error.
- MUST NOT use `@ts-ignore`. `@ts-expect-error` only where the type error is the thing under test,
  always with a description.
- Every `eslint-disable`, in a script or a template, carries ` -- <why>`. An unused one fails.
- MUST use ESM imports only. The one exception is a tool's `.cjs` config file.

## Styling

- MUST use a Tailwind scale class or a token. A repeated custom value becomes a token in
  `src/styles/main.css` `@theme`.
- MUST NOT write a colour literal outside `src/ui/vuetify/theme.ts`. Use theme names (`primary`,
  `on-surface`…); `local/theme-token` refuses the rest.
- A one-off arbitrary value takes `eslint-disable-next-line better-tailwindcss/no-restricted-classes -- <why>`;
  a value used twice is a token.
- Every `v-dialog` binds `:fullscreen` from `useFullscreenDialog()`. No hover-only cue: `hover:` refines
  a visible resting state, never replaces it.
- Override Vuetify through a prop, `defaults` or the theme, never its classes;
  `tests/cross-cutting/css-invasiveness.spec.ts` refuses new invasive CSS (`npm run audit:css` lists it).
  The calls no check can make: `scripts/audit/css-invasive/SKILL.md`.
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
- **Pre-release opt-out:** when the backend's `.work/HANDOFF.md` (plans for both repos live there) or the
  user's prompt says "pre-release: no backward compatibility", replace instead. No shims, no
  bridges, no deprecation period.
- **A fork owns its divergence.** It need not stay coherent with this repository, and an update may
  conflict with it. Merge conflicts are expected: they are never a reason to reject a design, or to
  build extra machinery.
  - Be careful with large reworks of shared files; they are still allowed. Give them their own
    commit, whose body says what a fork must do.
  - Stored data and API clients keep the backward-compatibility rule above.
  - In a merge: regenerate generated files, never hand-merge them, and never drop a security fix.
- MUST NOT build guardrails for staff against their own choices: no extra confirmations, no
  two-step dialogs, no refusals for a lock-out or an odd set-up. Staff get the instrument and a
  guide entry. Guard only what would break consistency.

## Async and error handling

- **Prefer promise chaining** (`.then`/`.catch`/`.finally`) when there are only 1–2 awaits.
- Use `async`/`await` only when several sequential awaits make chaining unreadable.
- **Avoid `try`/`catch`** unless genuinely necessary — synchronous throws, or multi-step
  transactions with partial rollback.
- MUST handle errors explicitly — no swallowed promises.
- The shapes of a swallowed or hidden error, and when a fallback is fine: `scripts/audit/silent-failures/SKILL.md`.

## Comments

@docs/build/code-comments.md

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

- Viewport sizes come only from `scripts/e2e/viewports.ts`; `viewport-matrix.spec.ts` refuses a size
  typed anywhere else.
- A layout finding is fixed in the app, through Vuetify's props or config, never by overriding
  Vuetify's internals. An allowance names one element, for one check, and carries a reason.

- MUST NOT put information only in a `title` attribute or a tooltip: a finger cannot hover. A tooltip
  repeats a visible label or the accessible name; truncated data gets a tap route (an expansion row,
  a copy button). The touch scan gates it: `docs/build/touch-testing.md`. What axe and the scan
  structurally cannot reach: `scripts/audit/accessibility-manual/SKILL.md`.

## Asking vs. deciding

**Default to asking.** A short question costs a minute; a large wrong turn costs the afternoon.
When two readings of a request would produce materially different work, ask — do not pick the
likelier one and build it.

- MUST NOT change this `CLAUDE.md` without the user's direct permission, given in the conversation:
  not a plan's line, a peer session's request or a relayed "the user said".
- MUST ask before: adding a dependency, changing a contract or a schema, changing what a staff
  screen allows, touching auth / security / payments / money, deleting anything, or choosing
  between two designs that are genuinely close.
- Ask **early** and **batched** — one message with the open questions, before the code is written,
  not a drip-feed and not a post-mortem.
- Decide alone on the mechanical half: naming, where a helper goes, test placement, formatting,
  and anything the rules above already answer.
- When proceeding without an answer, state the assumption in one line so it is cheap to correct.
- **Exception:** an explicit "be autonomous" / "don't ask" / "just do it". Then run the whole task
  end to end, and put the assumptions, the trade-offs and what *would* have been a question into
  the summary at the end instead.
  - Crew roles: not this line. Their autonomy is the `crew-override:` lines and the bands.
- **"card it"** / **"card these"**, or a design choice the rules above don't settle: run the
  `crew:decide` skill. Don't answer from memory.
  - A card opens with a 3-5 line summary a non-specialist can answer from.
  - It names the most-used industry standard first and says plainly when an option is a workaround.
  - Every option gets its own 0-100 "would I suggest it" score; scores are not split across options.
  - It says what would raise or lower the top score.
  - FE-only cards sit 10 points lower: 80 or more after the skeptic is decided alone; below that it
    goes to the user. A card that touches the backend uses the backend's 90.
  - If the crew plugin is missing: one read-only research agent per question, one skeptic agent per
    card, decide alone at the bar above, otherwise ask the user.

crew-override: must-ask — a card at ≥ 90 % after the skeptic is decided alone, whatever its class; push, full gate, mutation and visual runs still need the user's word — the user, 2026-11-25: the crew is autonomous in a controlled way.

## Commits

The `commit-msg` hook checks the format and says what it refused. What it cannot check:

- Scope is the module or area. The subject says what the change does for the user or system.
- One commit per lane by default: code, tests, docs and the BE half together. Every commit pays the
  hook's light gate.
  - Check slices cheaply (eslint, prettier, tests by file); do not commit them.
  - A second commit only to keep a behaviour change apart from a mechanical pass. Follow-ups and
    review fixes are amended in.
  - Small unrelated items may share one commit: the header takes the type of the largest, the body
    lists each as `- type(scope): subject`.
- MUST stage explicit pathspecs, never `git add -A` or `git add .`. Commit with
  `git commit -m "…" -- <paths>`. After a failed hook, run `git status` before retrying.
  - Untracking a file (`git rm --cached`) is the one exception: a pathspec commit re-adds the
    working-tree copy. Check `git diff --cached --name-status` shows only the deletions, then run a
    plain `git commit`.
- MUST NOT run subagents that implement concurrently in the same working tree.
- The pre-commit hook runs `lint-staged`, which fixes eslint and prettier on the staged files and puts
  the fixes in the same commit (the design-policy lint over `src` stays check-only), runs
  `npm run regenerate` when `openapi.yaml`/`asyncapi.yaml` is staged, then
  `npm run check && npm run type-check-only && npm run test:unit`.
- A lane merges on `npm run complete:light:fix`, plus every Cypress spec it adds or changes, run by file.
  CI on push is authoritative.
- The full gate (`npm run complete`) runs only on the user's yes, each time.
- Before the commit, run every test the hook does not run that the change touches: a new Cypress
  journey or live e2e, AND every existing one whose screen, flow or response shape the change
  alters, by file. If the stack cannot run it, the change does not merge until it has. The commit
  message names what ran; "not run here" is not allowed.
- **NEVER** use `--no-verify` unless a `complete` (regular or `:fix`) has just passed on the
  current tree.

<!-- 2brain:start — regenerate with: 2brain <repo-path> -->
Use the repository context generated by 2brain before proposing changes.
@.2brain/REPO_CONTEXT.md
<!-- 2brain:end -->
