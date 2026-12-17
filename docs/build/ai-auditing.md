---
type: reference
audience: [developer]
---

# AI Auditing

Every other instrument in this repo compares the system **to itself**: component to snapshot, mutant
to suite, response to generated schema. That is what makes them deterministic, and it is also their
ceiling. Stryker cannot read `docs/understand/domain-layer.md`. axe cannot read a task. orval cannot
notice that the docs promise a rule the contract never encodes.

**Prose ↔ code is the gap**, and it is the one place a language model beats a program rather than
approximating one. This repo has many files under `docs/` stating rules no schema enforces.

`scripts/audit/` holds the prompts that live in exactly that gap, among them `test-honesty`, which asks
whether a test can fail at all. They are plain markdown, run by hand against an LLM, and they write
reports — never code. The rules every audit shares (read-only, where the report goes, what the scope
names mean, the tripwire) live in
[`scripts/audit/RULES.md`](https://github.com/Guebbit/boilerplate-vue-frontend/blob/main/scripts/audit/RULES.md), which each prompt reads first.

## The one rule

> The model proposes. A deterministic oracle disposes.

```mermaid
flowchart LR
    A["LLM proposes<br/>a hypothesis"] --> B{"Deterministic<br/>gate"}
    B -->|survives| C["Finding<br/>with a citation"]
    B -->|dies| D["Discarded<br/>silently"]
    C --> E["Human reads it,<br/>decides, writes a test"]
```

- **Nothing AI-generated gates CI.** A red build must be reproducible by re-running it. An LLM verdict is not, so these report and never block.
- **A finding without a citation is not a finding.** Either a `file:line` in the spec, or nothing.

## The prompts

| File                                          | Asks                                                                                                                                                                                                                                                                                                                                                          | Writes to                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `scripts/audit/spec-drift/SKILL.md`           | Which tests assert what the **code** does rather than what the **spec** says?                                                                                                                                                                                                                                                                                 | `reports/audit-<run>/spec-drift/`           |
| `scripts/audit/spec-gaps/SKILL.md`            | Which business rules and security boundaries have **zero** coverage?                                                                                                                                                                                                                                                                                          | `reports/audit-<run>/spec-gaps/`            |
| `scripts/audit/suite-bloat/SKILL.md`          | Which tests cost CI time and discriminate nothing?                                                                                                                                                                                                                                                                                                            | `reports/audit-<run>/suite-bloat/`          |
| `scripts/audit/test-honesty/SKILL.md`         | Which tests stay green when the behaviour they claim to check is broken? See [below](#test-honesty-a-test-is-innocent-once-it-has-failed).                                                                                                                                                                                                                    | `reports/audit-<run>/test-honesty/`         |
| `scripts/audit/accessibility-manual/SKILL.md` | Which of the 55 WCAG 2.2 A and AA criteria, each with its owner, live in the ~60–70% axe/eslint/keyboard.cy.ts structurally can't reach — see [Accessibility Testing](./accessibility-testing.md)?                                                                                                                                                            | `reports/audit-<run>/accessibility-manual/` |
| `scripts/audit/design-manual/SKILL.md`        | Which design defects do the screenshots show that no automated check can? See [Design Review](./design-review.md).                                                                                                                                                                                                                                            | `reports/audit/design-manual/`              |
| `scripts/audit/ui-guidelines/SKILL.md`        | Which UI and UX guidelines (Vercel's Web Interface Guidelines, Nielsen, Baymard, GOV.UK, [content style](../understand/content-style.md)) does the interface break that no lint rule, spec or sweep gates? Its `register.yaml` lists every check of the group, and says which audit owns each concern. See [Design Lint](./design-lint.md#the-ui-guidelines). | `reports/audit-<run>/ui-guidelines/`        |
| `scripts/audit/css-invasive/SKILL.md`         | Which CSS answers a question Vuetify or Tailwind already answer, beyond the hits `npm run audit:css` gates? See [Design Lint](./design-lint.md#the-invasive-css-scan).                                                                                                                                                                                        | `reports/audit-<run>/css-invasive/`         |
| `scripts/audit/unused-locale-keys/SKILL.md`   | Which locale keys does nothing in the app read? A report-only scan (`npm run audit:locale-keys`), then a judgement on each candidate.                                                                                                                                                                                                                         |
| `scripts/audit/ddd-drift/SKILL.md`            | Where do the strategic-DDD claims (module labels, barrels, who decides a rule) and the code disagree, beyond what the module lint and the specs see? Mirrors `../boilerplate-node-backend/scripts/audit/ddd-drift/SKILL.md`; F2 (FE) and C1 (BE) are one rule seen from each side.                                                                            | `reports/audit-<run>/ddd-drift/`            |
| `scripts/audit/code-shape/SKILL.md`           | Which code does not earn its place: shallow functions, pass-throughs, lazy files, speculative generality, large classes, repeated switches, dead code (`knip`) and copy-paste (`jscpd`)? Counters run first (`npm run audit:shallow`, `audit:unused`, `audit:duplicates`); `.vue` callers are counted.                                                        | `reports/audit-<run>/code-shape/`           |
| `scripts/audit/silent-failures/SKILL.md`      | Which errors are swallowed or hidden — an empty catch, a log and go on, a fallback that looks like success, a query error the screen never shows, a floating promise? Each shape names the lint rule that could catch it.                                                                                                                                     | `reports/audit-<run>/silent-failures/`      |
| `scripts/audit/comments/SKILL.md`             | Which comments are missing, in the wrong form, wrong, bloated or unlinked, judged against [Code comments](./code-comments.md)? A copy of the backend's, with the Vue file rules added.                                                                                                                                                                        | `reports/audit-<run>/comments/`             |
| `scripts/audit/cast-honesty/SKILL.md`         | Which `as X`, `!` and `@ts-expect-error` claim a type instead of narrowing a value, in code and in tests (`asStub<Order>({ id })` included)? The rules are `CLAUDE.md` § TypeScript, which no tool checks.                                                                                                                                                    | `reports/audit-<run>/cast-honesty/`         |

Every prompt takes the scope [`RULES.md` rule 5](https://github.com/Guebbit/boilerplate-vue-frontend/blob/main/scripts/audit/RULES.md) names: a module, a path, `--diff` or `whole-repo`, and an empty
argument means `whole-repo`. `design-manual` adds `shell` (the app-level sweep) as a scope; `ui-guidelines` adds `flow:<journey id>` (`flow:cu1`, or the alias `cart`, `checkout` or `account`); a
whole-app run starts with a ~45 minute capture, so it prints the command and waits for a person.
`css-invasive` takes the same scopes, defaults to the whole app, and reads source only: it starts
from `npm run audit:css -- --json` and judges what the scanner cannot.

### Each repo keeps the prompts its own stack needs

The two repos do **not** hold one set. `accessibility-manual`,
`design-manual`, `ui-guidelines` and `css-invasive` audit UI/UX judgement calls with no backend equivalent; the backend's own
`boilerplate-node-backend/scripts/audit/reachability/SKILL.md` and
`boilerplate-node-backend/scripts/audit/rate-limit-keys/SKILL.md` reason about a mounted Express request
path and have no counterpart here.

`code-shape` is a port of the backend's, made Vue-aware (its shallow counter reads each SFC's script) with two extra shapes. Only `spec-drift`, `spec-gaps`, `suite-bloat`, `test-honesty`, `comments` and `cast-honesty` exist on both sides, because what
they ask — does the test agree with the spec, is anything uncovered, is anything redundant, can the
test fail at all — is about specs and suites rather than about a runtime. `silent-failures` is one
file copied from the backend, changed only in its examples (Vue, the toolkit stores, axios).

Nothing keeps even those six in step, and nothing should try. (The rules every audit shares, `RULES.md`,
and the tripwire, `check-clean.ts`, are the exception: `npm run check:pairing` compares them with the backend's, minus
the lines marked `per-repo`.) None is in `SHARED_FILES`, whose
rule is that a shared file must be owned by one side and regenerated. Improve one where you find
it; carry the improvement across when it applies, and expect the two to drift in between. Reading
an audit prompt as a spec for its sibling is the mistake to avoid — it is a prompt, and the copy in
the other repo has its own history.

**There is deliberately no compliance prompt here.** The registry
(`boilerplate-node-backend/scripts/audit/compliance-rules.yaml`) and both prompts that read it live
in the backend, once — `boilerplate-node-backend/scripts/audit/compliance-backend/SKILL.md` audits that
repo, and `boilerplate-node-backend/scripts/audit/compliance-frontend/SKILL.md` runs from there against
**this** checkout. So a rule spanning both repos, like the mandatory signup-consent checkbox, has
exactly one home and no second copy to drift from. To audit this repo's compliance half, run
`/audit-compliance-frontend` from the backend.
It reads this repo at `../boilerplate-vue-frontend` — the main checkout. A worktree branch is not
what it sees: check the branch out there, or merge it, before running it.

This page is per-repo in the same way. It names this repo's own tools and its own findings, so the backend's copy is _expected_ to differ and must not be reconciled.

### Naming the scope

`scripts/audit/RULES.md` rules 4 and 5 own the report folder (`reports/audit-<run>/<audit>/`) and the `<SCOPE>` names.

| Argument     | `<SCOPE>`                                      |
| ------------ | ---------------------------------------------- |
| a module     | the module name, `cart`                        |
| a path       | slugged, `src/` dropped                        |
| `--diff`     | the current branch name, slugged               |
| `whole-repo` | `whole-repo`; an empty argument means the same |

### The tripwire

An audit is read-only. `npm run audit:check-clean` snapshots both repos (HEAD, refs, the stash list, `git status --ignored`, the index hashes) before the run and diffs them after, ignoring the run's own report folder. It also hashes the content of what git cannot show changing: the gitignored generated outputs (`contracts/rest.generated/`, `*.generated.ts`), the report roots, `.work/`, every untracked file and every tracked file already edited, so a regenerate or a second edit shows. It reports a write after the fact; it does not stop one. A peer session in the same worktree shows up as a change, and the reader judges.

### Tier parity

`npm run audit:tier-parity` is a script, not a prompt: it lists the files outside `src/modules/` that differ
between the tier branches (`main`, `core`, `demo-shop`), minus the differences
`scripts/audit/tier-parity/tier-parity.yaml` allows with a reason. It reports and exits 0. The `ddd-drift`
audit runs it and cites the output.

### The reports are disposable

`reports/` is gitignored on purpose. A report is working evidence: once its conclusions land as a fixed test, a commit message or a tracked issue, the file has done its job. The prompts are the durable asset, not their output.

This repo's delta: the report folder is `reports/audit-<run>/`, not `tmp/reports`. `design-manual` is the exception and keeps one fixed folder, `reports/audit/design-manual/`.

## The two-pass method

`spec-drift` is the audit whose ordering is the method. Spec drift is a test and an implementation sharing one wrong reading of the spec: CI is green and the test only agrees with the code.

```mermaid
flowchart TD
    S["Pass 1: spec only<br/>openapi.yaml, docs/"] --> F["Freeze expectations to a file,<br/>one row per behaviour"]
    F --> I["Pass 2: open the code and the tests"]
    I --> C{"spec says X, code does Y,<br/>test asserts Y"}
    C -->|yes| M["MISMATCH: spec drift"]
    C -->|no| O["OK, or spec-silent"]
```

Write the expectations down before opening `src/`: that file is the uncontaminated control. If a pass-1 row turns out wrong, add a pass-2 row saying so; never rewrite the control.

## How to run one

Each prompt is an [Agent Skill](https://agentskills.io): a folder holding a `SKILL.md` an AI reads and follows. In Claude Code, `/audit-spec-drift cart` or `/audit-code-shape --diff` passes the argument through as the scope. In any other tool: "Read `scripts/audit/spec-drift/SKILL.md` and follow it, scope `cart`." The tool must be able to read the repo.

The pointer's `allowed-tools` only skips prompts; what keeps an audit read-only is rule 1 of `RULES.md`. Use a long-context model for `spec-drift` and `spec-gaps`: small local models invent `file:line` citations.

This repo's delta: `design-manual` needs a model that can read images; the screenshots go only into the reviewing session's own context, and nothing is uploaded to an image service. The mutation report that `test-honesty` reads is `reports/mutation/mutation.json`.

## `test-honesty`: a test is innocent once it has failed

A test that stays green whatever the code does is the fear this answers: coverage padding, a mocked subject, a swallowed failure, a title that lies, an input that cannot discriminate. The model writes what each suspect test's title claims and the smallest `src/` change that would break it, then looks that change up in Stryker's report (`reports/mutation/mutation.json`), which records per mutant which tests ran and which failed.

| Verdict      | Meaning                                                              |
| ------------ | -------------------------------------------------------------------- |
| `CONFIRMED`  | the mutant survived this test                                        |
| `CLEAN`      | a test killed it; dropped silently                                   |
| `LIAR-TITLE` | the title names a rule `src/` does not have; reported even if clean  |
| `UNVERIFIED` | no mutator can make the break; listed with a reason tag, not counted |

This repo's delta:

- Two blind spots are marked `UNVERIFIED` because Stryker cannot see them: Cypress specs and
  Lighthouse (`(suite skipped)`), and logic inside `.vue` files or any file outside
  `stryker.config.json`'s `mutate` (`(not mutated)`, a tag the backend does not have).
- A whole-component `toMatchSnapshot()` is a named shape, the "snapshot dump"; `wrapper.vm.*` reads
  are "The Inspector".
- The first cut is `npm run audit:test-candidates`, which also lists a test whose only assertion is
  `expect(<x>.exists())` (Vue Test Utils puts `exists()` inside the `expect`).

## Reading the output

### `spec-drift`'s verdicts

The verdict table lives in `scripts/audit/spec-drift/SKILL.md` (`## Verdicts`): one home.
Only `MISMATCH-CODE` and `TAUTOLOGY` are findings; `SPEC-CONFLICT` says prose is the stale layer.

`TAUTOLOGY` is the quiet one. `expect(f(x)).toEqual(g(x))` where `g` is a sibling export, an
expectation recomputed with the very schema the view uses, or a clamp asserted against the module's
own `MIN_*` constant, is a test that cannot fail and therefore proves nothing. Stryker finds some of
these; the audit finds the rest.

### `design-manual`'s verdicts

The same four verbs, plus the verifier's own:

| Verdict                              | Means                                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| **ISSUE**                            | A design defect with an anchor: a precedent, a named rule, or a task that fails.              |
| **OK**                               | Checked and fine, with what was looked at.                                                    |
| **NOT-APPLICABLE**                   | The item does not apply to that screen, reason given.                                         |
| **NEEDS-DEVICE-CHECK**               | A static Chromium screenshot cannot settle it: safe areas, the soft keyboard, scroll physics. |
| **CONFIRMED / REFUTED / DOWNGRADED** | The verifier's answer to a proposed ISSUE: it held, it did not, or the severity was too high. |

### Two steps: capture, then judge

A model cannot open a browser, but it can read a PNG and a `.vue` file. So `design-manual` is two
steps with a program in the middle:

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 40, 'rankSpacing': 50}}}%%
flowchart LR
    S["npm run audit:design:capture<br/><i>a program: PNG tiles + manifest</i>"] --> R["reviewers<br/><i>LLM reads PNG + .vue</i>"]
    R --> F["findings.md<br/><b>frozen</b>"]
    F --> V["verifier<br/><i>a second LLM pass,<br/>tries to refute</i>"]
    V --> C{"audit:design:check<br/><i>citations resolve?</i>"}
    C -->|yes| O["report row"]
    C -->|no| D["dropped, counted"]

    classDef prog fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef ai fill:#ede9fe,stroke:#7c3aed,color:#111827;
    classDef gate fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef out fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef dead fill:#fee2e2,stroke:#dc2626,color:#111827;
    class S prog;
    class R,V ai;
    class F,C gate;
    class O out;
    class D dead;
```

The capture, the matrix, the tile size and the checklist are on [Design Review](./design-review.md).

### `accessibility-manual`'s verdicts

A different four, since this one isn't comparing a spec to a test — it's judging whether a
residual, unautomatable WCAG concern actually holds:

| Verdict                       | Means                                                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **ISSUE**                     | A real defect in the residual tier, with the WCAG criterion cited.                                               |
| **OK**                        | Checked, meets the criterion — with what was checked stated.                                                     |
| **NOT-APPLICABLE**            | The criterion doesn't apply to this app/scope (e.g. no timed content exists at all), reason cited.               |
| **NEEDS-MANUAL-VERIFICATION** | Code reading genuinely cannot resolve it — most often whether a real screen reader announces something sensibly. |

`NEEDS-MANUAL-VERIFICATION` is this audit's own honest ceiling, the same way `SPEC-SILENT` is
`spec-drift`'s: a row that names exactly what a human with a screen reader should go check, rather
than a guess dressed up as a verdict.

The counter-case matters as much: a value generated **from** the contract — an orval enum, a
generated Zod schema — is an independent anchor, not a tautology. Check where a value is born before
calling it one.

### Read `SPEC-SILENT` as the headline, not as a pass

A row the audit could not grade is not a row that passed. Where the spec is silent, code and test
always agree — there is nothing to drift from — so those rows are precisely where drift hides.

The first frontend batch made this concrete: 396 rows over the HTTP layer, roughly 381 of them
`SPEC-SILENT`, because URL parsing, route-table matching, env config and refresh/retry policy are
frontend mechanics the OpenAPI contract never speaks to. "One defect in 396 rows" would be a
flattering misreading. Report the answerable denominator instead — and when it collapses like that,
the finding is that **the contract is the thin layer**, which is worth more than any single
mismatch.

## Does it work?

Four scopes ran on this side — the HTTP layer and response validation, the payments store, login-view
i18n, and the cart quantity domain — plus the frontend half of a cross-repo differential against
`boilerplate-node-backend`.

It produced fixes, not a report nobody read:

- `ResponseReject.errors` was typed and asserted as `string[]`; the contract's `ErrorResponse.errors`
  is an `ErrorItem[]` of `{code, message}` objects. Type and every fixture corrected.
- A payments decline test stubbed an undefined response and asserted only `rejects.toThrow()` — it
  passed identically for a 404, a 500, or a real decline. Now pinned to `409 PAYMENT_DECLINED`.
- A login i18n test computed its expected message with the same schema the view uses, so a wrong
  dictionary string would have kept both sides agreeing. Now anchored to the literal locale string.
- Quantity floor-clamp tests asserted against `MIN_LINE_QUANTITY`, a sibling export of the module
  under test, instead of the contract's literal `minimum: 1`.
- The login fixture mocked a shape the contract did not declare for the answer — the auth tests
  would have passed against a server violating the contract.

Run them before a refactor, after a contract change, or when a module's docs and tests have drifted
apart — not on a schedule.

---

## Footnote: the tools we evaluated, and why none were adopted

No LLM-mutation or review-bot tool is adopted: the LLM-mutant tools (Mutahunter, LLMorpheus) are dead or archived, coverage-gated test generators agree with the code by construction (the defect `spec-drift` hunts), and review bots duplicate `/code-review` and `/security-review`. If that changes, these prompt files are what would be replaced.

## Related

- [Mutation Testing](./mutation-testing.md) — the deterministic instrument this one complements
- [Unit Testing](./unit-testing.md) — where a finding usually lands as a real assertion
- [Testing & Docs](./testing-and-docs.md) — every layer, and which question each answers
