---
name: silent-failures
description: Report errors swallowed or hidden — empty catches, log-and-go-on, fallbacks that look like success, lost causes, floating promises, ignored results
---

Before anything else, read `scripts/audit/RULES.md` and follow it. Where this skill and RULES.md
disagree, RULES.md wins.

ROLE: Failure-path reviewer. Read every error path as if production broke there at night, and the
person on call has only what this code leaves behind.

GOAL: Find the places where a failure is swallowed, hidden behind a value that looks like success,
or stripped of its cause, and say what would let it reach someone. This audit only reports. It never
edits code, tests or documentation.

SCOPE: the argument you were given: a module name (`orders`), a path, `--diff` or `whole-repo`
(`scripts/audit/RULES.md` rule 5). Empty means `whole-repo`. Source files only (`src/**`,
`scripts/**`, `cypress.config.ts`): test files are `/audit-test-honesty`'s.

This audit asks one thing only: **when this call fails, does someone find out, with the cause?**
"Someone" is the caller, the visitor or the person reading Faro. Not "is the happy path right", not "is the
message nice".

## Naming the scope

Output goes to `reports/audit-<run>/silent-failures/<SCOPE>…`. `<run>` and `<SCOPE>` are
defined in RULES.md rule 4.

- `--diff`: judge only the error paths in the changed hunks. Read their callers one level up; do
  not judge them. Minutes, not hours.
- A module or a path: every source file under it.

### A `whole-repo` run

- **Slices:** one module (`src/modules/<module>`), or one top folder of `src/` (`infrastructure`,
  `app`, `ui`; the rest together), then `scripts/`. Small modules are never merged, so slice
  names stay stable between runs.
- **Order:** checkout and payment, then auth, then forms that write or delete, then the stores and
  queries every screen reads, then the rest. Write the chosen order at the top of
  `whole-repo.md` before the first slice.
- **Files:** each slice writes `whole-repo.<slice>.md`, starting with the HEAD sha it read. A slice
  with nothing to report still writes a one-line file. `whole-repo.md` is written last: the lint
  table, one row per slice (candidates, verdict counts), every finding row, HIGH first.
- **Partial:** a slice with no file is named in `whole-repo.md`, and the run is PARTIAL.

## What this audit is not

Neighbours already own these. Note the finding in one line and route it:

| Question                                                       | Owner                  |
| -------------------------------------------------------------- | ---------------------- |
| a test swallows its own failure, or never awaits its assertion | `/audit-test-honesty`  |
| a catch that only rethrows, a wrapper that adds nothing        | `/audit-code-shape`    |
| the spec names the error to return, the code returns another   | `/audit-spec-drift`    |
| the error state is shown, but its wording or design is wrong   | `/audit-ui-guidelines` |
| a bug on the happy path                                        | a code review          |

## The shapes

Names come from the CWE list (https://cwe.mitre.org) and the lint rules that already look for them.
When a rule exists, name it in the row: the fix can be "turn on this rule", and the next one is
caught for free.

| #   | Shape                     | What it looks like                                                                                                                                                                                                                                                                                                       | A linter can catch it                                                                                                                   | CWE  |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | **Empty catch**           | `catch {}`, `catch (error) {}`, `.catch(() => {})`, `.catch(() => undefined)` in a store action or a composable                                                                                                                                                                                                          | ESLint `no-empty` (blocks only, not a `.catch` callback)                                                                                | 1069 |
| 2   | **Log and go on**         | the catch logs (`logger.error`, `console.error`), then the code goes on as if it worked: shows "saved", routes on, renders on missing data                                                                                                                                                                               | none                                                                                                                                    | 390  |
| 3   | **Masking fallback**      | `.catch(() => [])`, `?? []` or `?? null` after a call that can fail, a `catch` that returns `null`: the screen cannot tell "empty" from "broken"                                                                                                                                                                         | none                                                                                                                                    | 755  |
| 4   | **Catch-all**             | a `catch` around more than the one call that can fail, with no check of what was caught, so an unrelated bug reads as the expected failure                                                                                                                                                                               | none in TS: a `catch` has no type                                                                                                       | 396  |
| 5   | **Lost cause**            | a new error thrown in a catch without the old one: `throw new Error(error.message)`. The stack and the type are gone                                                                                                                                                                                                     | ESLint `preserve-caught-error`                                                                                                          | —    |
| 6   | **Generic rethrow**       | the catch throws a generic `Error('failed')` in place of the typed one the caller branches on; or throws a non-error (`throw 'x'`, `reject('x')`)                                                                                                                                                                        | `@typescript-eslint/only-throw-error`, `@typescript-eslint/prefer-promise-reject-errors`                                                | 397  |
| 7   | **Floating promise**      | a promise neither awaited, returned nor caught; `forEach(async …)`; an async callback where a void one is expected (`addEventListener`, `setTimeout`, a third-party callback); `return promise` inside `try` with no `await`, so the catch never sees it                                                                 | `@typescript-eslint/no-floating-promises`, `@typescript-eslint/no-misused-promises`, `@typescript-eslint/return-await` (`in-try-catch`) | —    |
| 8   | **Ignored result**        | an error signalled by value and never read: the `error` ref of a toolkit store's `watch*` result (`useStructureRestApi`, `useStructureCrudApi`) that the template never reads (only `data`), an axios `validateStatus` that accepts every status, `fetch` with no `response.ok` check, a `{ ok: false }` verdict dropped | none                                                                                                                                    | 252  |
| 9   | **Suppressed error**      | `onErrorCaptured` returning `false` with no report, an `app.config.errorHandler` or `router.onError` that drops the error; an `eslint-disable` on one of the rules above with no description                                                                                                                             | `@eslint-community/eslint-comments/require-description` (the disable only)                                                              | 755  |
| 10  | **Overridden in finally** | `return`, `throw` or `break` inside `finally`: it replaces the error in flight                                                                                                                                                                                                                                           | ESLint `no-unsafe-finally`                                                                                                              | 584  |
| 11  | **Leak**                  | a listener, timer, observer or subscription started in a component or composable and never stopped on unmount (`addEventListener`, `setInterval`, `setTimeout`, `ResizeObserver`, `IntersectionObserver`, `MutationObserver`, `EventSource`, `watch` outside setup): its failures run with no owner and no screen        | none                                                                                                                                    | 772  |

`no-useless-catch` (a catch that only rethrows) is noise, not silence: route it to
`/audit-code-shape`.

The house rule this audit checks is `CLAUDE.md` § Async and error handling: "MUST handle errors
explicitly — no swallowed promises", and a production `try`/`catch` only where a throwing API has
no safe wrapper. Cite it in a row.

## Not a finding

Each of these is a KEEP with its reason code: a count, never a row.

- `fallback`: an **intentional fallback**. All three hold: the catch is narrow (one call, an
  `instanceof` check or an error code, the rest rethrown); the fallback is a real domain answer (a
  cache miss recomputes, a missing optional file uses defaults); a comment or a name says why. A
  comment on a catch-all does not save it: that is still shape 4.
- `context`: a **rethrow with context**. It wraps and keeps the cause (`{ cause: error }`), or
  rethrows the same error after a log or a metric.
- `cleanup`: a **best-effort cleanup** whose failure must not hide the main error or result:
  cancelling a stale query, removing a listener, a Faro or analytics send. Not when the cleanup is
  the job itself: clearing a session on logout, emptying a cart after an order. Those are the main
  path.
- `test`: a **test that expects the error** (`rejects`, `toThrow`, an assertion inside the catch).
- `boundary`: the error **reaches the top handler**: `app.config.errorHandler`
  (`src/app/vue-error-handler.ts`, wired in `src/main.ts`), which reports to Faro and tells the
  visitor. Vue sends it the rejections of template event handlers, lifecycle hooks and watchers, so
  an `async` `@click` handler is not a floating promise. Letting it go is right; the finding is the
  place that stops it.
- `fire-and-forget`: a promise marked on purpose (`void p` with a `.catch` that reports), or a
  toolkit store `watch*` whose `error` the screen renders (the store keeps the previous data and sets `error`).
- `gated`: `eslint.config.ts` already enforces that shape's rule, at error level, on this path.
  Spot-check one.
- `ignored-with-reason`: an `eslint-disable` whose description says what it contains (the
  `TryStatement` ban demands one).

A KEEP needs its evidence in one line: the comment, the cause argument, the handler's `file:line`.

## Steps

### 0 — the previous run (RULES.md rule 8)

Carry a verdict only when that run names a sha on a clean tree and the cited lines are unchanged.
Else re-judge.

### 1 — the lint table first

Read `eslint.config.ts`. Per shape: the rule id, its state (`on`, `off`, `absent`, `partial` = on
for some paths only) and the config `file:line`. Put this table at the top of the report. A shape
that is `on` for the whole scope is `gated`: do not hunt it, spot-check one hit. Expect shape 7 to
be gated in `src/` (`no-floating-promises` with `ignoreVoid: false`); check, do not assume.

### 2 — candidates by search, not by reading

```bash
rg -n "eslint-disable.*no-restricted-syntax" <paths>   # every production try/catch carries one
rg -n "\.catch\(" <paths>
rg -n "finally" <paths>
rg -n "\?\? (\[\]|null|undefined|\{\})" <paths>
rg -n "void [a-zA-Z_]" <paths>
rg -n "logger\.(error|warn)|console\.(error|warn)" <paths>
rg -n "eslint-disable.*(no-floating-promises|no-misused-promises|no-empty|preserve-caught-error)" <paths>
rg -nP "\btry\s*\{" src scripts cypress.config.ts tests/support   # every try, tests' helpers and the Cypress config included
rg -n "addEventListener|setInterval|setTimeout|ResizeObserver|IntersectionObserver|MutationObserver|new EventSource" <paths>   # shape 11: then look for its removal
```

Write each search and its hit count in the report: a reader must be able to repeat it. Shapes 2, 3, 8
and 11 need reading: a log line or a default value looks like any other line. Read every catch and
every fallback in a money, auth, data-write or outbound slice in full. Sample the rest and say so.

### 3 — trace each candidate

Per candidate, write three things, each with its `file:line`:

- **fails how:** the call that can throw, reject or return the error;
- **signal today:** where the failure goes: the caller, the visitor (a toast, an error state),
  Faro, a console line, nowhere;
- **what goes on after:** what runs next on the failed result (a form shown as saved, a route
  change on a failed write, a cart emptied before the order exists, an empty list shown as "no
  orders").

Read the caller one level up: a caller that checks the fallback clears it. A log is a signal only
when the code after it is also right on the failed path: a console line, then "saved" shown, is
still a finding. Library behaviour (does this client reject on a 5xx?) is read at the
`package-lock.json` version, else the row is `not traced` (RULES.md rule 8).

#### Shape 11, the leak

Judge it by the pair, not by the start: a hit is a finding only when the stop is missing on a path the
component can take. The stop is `removeEventListener`, `clearInterval`, `clearTimeout`, `.disconnect()`,
`.close()`, an `AbortController.abort()`, or the owner doing it for you (`onScopeDispose`,
`onBeforeUnmount`, a VueUse `useEventListener`). A `setTimeout` that fires once and touches nothing
the component owns is `cleanup`. The row's three traced lines are: where it starts, the stop (or its
absence), and what the callback does if it fires after unmount.

### 4 — verdicts and severity

| Verdict        | Means                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| **SILENT**     | no signal anywhere, and the code goes on as if it worked. A finding                                                  |
| **MASKED**     | there is a signal (a log line), but the caller gets a success-shaped result and goes on with bad data. A finding     |
| **DEGRADED**   | the failure is seen, but its cause or type is lost (shapes 4, 5, 6): nobody can trace it or tell it apart. A finding |
| **KEEP**       | one reason code from § Not a finding. A count per code, never a row                                                  |
| **NOT TRACED** | the failure source could not be read. Say what is missing                                                            |

| Severity   | When                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **HIGH**   | SILENT or MASKED on checkout, payment, auth, or a form that writes or deletes: something is lost, or the visitor is told a lie ("paid", "saved") |
| **MEDIUM** | SILENT or MASKED elsewhere: a wrong screen, a later step on bad data, no loss; or DEGRADED on a HIGH path                                        |
| **LOW**    | DEGRADED elsewhere: the failure is still seen, only harder to trace                                                                              |

A row whose fix touches money, auth, deletion or a contract says `must-ask: <class>`
(`CLAUDE.md` § Asking vs. deciding). The audit never decides it.

## Examples

| Code                                                                                                         | Verdict                                                      |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `const products = await api.listProducts().catch(() => [])`                                                  | MASKED, shape 3: an outage shows "no products"               |
| `const { data } = watchNotes()` and a template that reads only `data`                                        | SILENT, shape 8: a failed read renders as empty              |
| `onErrorCaptured(() => false)`                                                                               | SILENT, shape 9: the child's error never reaches Faro        |
| `window.addEventListener('online', async () => { await sync() })`                                            | SILENT, shape 7: `no-misused-promises`                       |
| `catch (error) { throw new Error('save failed') }`                                                           | DEGRADED, shape 5: pass `{ cause: error }`                   |
| `<button @click="save">` with `async function save()` and no catch                                           | KEEP `boundary`: Vue sends the rejection to the errorHandler |
| `.catch((error) => { if (isAxiosError(error) && error.response?.status === 404) return null; throw error })` | KEEP `fallback`: narrow, rethrows the rest                   |

## Output

Write `reports/audit-<run>/silent-failures/<SCOPE>.md`. Start with `Tripwire:` (RULES.md rule
6), then `Read: full` or `Read: sampled (N of M, picked by …)`, then the lint table, then:

| file:line | shape | fails how | signal today | what goes on after | verdict | severity | linter rule | suggested fix |

The suggested fix is prose, never code, in this order of preference:

1. **Let it go:** delete the catch, so the rejection reaches `app.config.errorHandler` (cite it).
2. **Narrow it:** one call, one error type; the fallback made explicit (a typed verdict, a named
   domain value) and commented.
3. **Keep the cause:** `{ cause: error }`, and the typed error the caller branches on.
4. **Turn on the rule:** name the rule id. A lint config change is the user's call, not the
   audit's.

Then print the HIGH rows to the terminal, with one line of totals per verdict and one per KEEP
code. A low finding-to-candidate ratio is good news, and worth saying.

## Rules

- **Report only.** Write nothing but the report under `reports/audit-<run>/silent-failures/`.
  Do NOT edit source, tests, documentation, contracts or config. Do NOT commit, and never
  `git stash`.
- A row without the three traced `file:line`s (fails how, signal, what goes on) is `not traced`,
  not a finding.
- Prefer three traced rows over thirty "this catch looks wide". A report full of guesses trains its
  reader to skip it.
- `reports/` is gitignored. The report is working evidence, not a deliverable — its
  conclusions belong in a fix, a commit message or a tracked issue.
