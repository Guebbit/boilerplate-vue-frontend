---
source: tests/cross-cutting/form-idiom.spec.ts
generated_at: 2026-12-24T23:23:26.336946+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/form-idiom.spec.ts

## Purpose
A static-analysis Vitest spec that enforces one consistent form idiom across every module's `.vue` files. It exists because missing options on forms (for example `formElement`) cause no hard failure and are invisible to other tests. A form without `formElement` still shows errors but never moves focus, so screen-reader users get no cue about which field to fix. The spec scans `src/modules` source text and fails if a form omits any of the required answers.

## Key elements
- `componentFiles()`: lists every `.vue` file under `src/modules`, excluding any path with a `tests` segment.
- `sourceOf(file)`: reads a repo-relative file as text.
- `formComponents()`: the component files that mention `useStructureFormValidation`. This is the population for the form rules.
- `formValidationCallsOf(source)`: extracts each `useStructureFormValidation(...)` call by matching balanced parentheses, not a regex. This avoids false passes from a leftover `ref="formElement"` in the template, and it copes with generic arguments such as `<{ email?: string }>`.
- `propertyNamesOf(objectLiteral)`: returns the statically known property names of a TypeScript AST object literal. It counts `key: value`, shorthand and method shorthand, and skips spreads.
- `optionKeysOf(call)`: parses a call snippet with the `typescript` compiler API and returns the keys of its last argument, if that is an object literal. It returns `[]` otherwise, such as for an omitted argument or a bare variable. This replaces substring checks that comments or strings could fool.
- `NO_LEAVE_GUARD`: a map from route-view path to reason for one-shot forms exempt from `useLeaveGuard`. The entries are Login, Signup, PasswordResetRequest and PasswordResetConfirm under `src/modules/account/views/`.
- `formViews()`: files under a `views` directory that use `useStructureFormValidation`, `useTranslatedEntityForm` or `<TranslationTabs`.
- Test groups:
  - `one form idiom`:
    - Every call supplies `revalidateOn` and `onInvalid`.
    - Every page form (a path not inside a `components` directory) has at least one call with `formElement`.
    - A canary asserts that `formComponents()` is non-empty.
  - `leave guard on record-editing pages`:
    - Every form view not in `NO_LEAVE_GUARD` contains `useLeaveGuard(`.
    - A canary asserts that `formViews()` is non-empty.
  - `optionKeysOf — real keys, not a substring match`: unit tests of the helper. They cover mixed key styles with a spread, a word in a comment or string that must not count, and a bare-variable options argument.

## Relationships
The spec has no import-graph edges to the neighbor files. It reads `src/modules/**/*.vue` from disk at test time and imports only `typescript` and Node built-ins.
- `scripts/audit/ui-guidelines/register.yaml`, `tests/unit/kernel/use-badge-refresh.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` show no direct interaction in this file's content.

## Notes
- The page-form check treats any path with a `components` directory segment as a dialog and exempts it. Only files outside such directories need `formElement`.
- The `formElement` rule passes if any one call in the file supplies it. The `revalidateOn`/`onInvalid` rule fails if any call lacks either.
- A call whose options are a bare variable yields no keys, so it fails the rules.
- The canary tests use a floor of "greater than 0" rather than the current form count. This keeps deleting a domain from also deleting the check.
- The check for a leave guard is a plain substring match on `useLeaveGuard(`.
- The `aria-invalid` focus-finding mechanism (`fieldErrorProps`) is mentioned only in the header comment. It is not tested here.
