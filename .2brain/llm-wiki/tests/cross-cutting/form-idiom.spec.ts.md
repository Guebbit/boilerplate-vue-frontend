---
source: tests/cross-cutting/form-idiom.spec.ts
source_sha256: caba9e73e1988f9953a50a827c2dbee00b75fa482d50ffe24cf513ca010482a5
context_sha256: e1390a3a89d4e334fab2f532c27607e25ec5ec6185832b5ea5dba1c5e4007e12
generated_at: 2026-12-14T11:37:54.792732+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/form-idiom.spec.ts

## Purpose
A static-analysis Vitest spec that enforces one wiring idiom across every form in `src/modules`. It reads `.vue` sources from disk and fails if a form omits answers that `useStructureFormValidation` deliberately leaves to the call site. The omissions it targets cause no hard failure, such as a page form that never moves focus to an invalid field. Other tests can't see that, so this file is the check.

## Key elements
- `componentFiles()` lists every `.vue` file under `src/modules`, excluding anything in a `tests` directory.
- `sourceOf(file)` reads a repo-relative file as text.
- `formComponents()` returns the components whose source mentions `useStructureFormValidation`. This is the population the form rules apply to.
- `formValidationCallsOf(source)` extracts each `useStructureFormValidation(...)` call by balanced-paren scanning, not regex. This handles generic arguments and ignores a stray template `ref="formElement"`.
- `propertyNamesOf(objectLiteral)` and `optionKeysOf(call)` parse a call with the TypeScript compiler API and return the real keys of its last argument's object literal. They handle `key: value`, shorthand and method shorthand, and they skip spreads. `optionKeysOf` returns `[]` if the options are not an object literal, for example a bare variable.
- `NO_LEAVE_GUARD` is a record of one-shot account views exempt from the leave-guard rule (Login, Signup, PasswordResetRequest, PasswordResetConfirm), each with a reason.
- `formViews()` returns routed `views/` components that use `useStructureFormValidation`, `useTranslatedEntityForm` or `<TranslationTabs`.

### Tests
- **"one form idiom"**
  - Every form call supplies both `revalidateOn` and `onInvalid`.
  - Every non-dialog form (any file outside a `components/` directory) supplies `formElement` in at least one call.
  - A canary asserts at least one form exists, so an empty population can't pass the other tests.
- **"leave guard on record-editing pages"**
  - Every form view not in `NO_LEAVE_GUARD` must contain `useLeaveGuard(`.
  - A check that the form-view population is larger than the exemption list.
- **"optionKeysOf"** is a self-test confirming that:
  - all key styles are read;
  - the word `revalidateOn` in a comment or string is not counted as a key;
  - a bare-variable options argument yields `[]`.

## Relationships
The listed neighbor, `tests/unit/kernel/use-badge-refresh.spec.ts`, has no import or call link to this file. Nothing in this file's content references it. The only external code it depends on is the `typescript`, `vitest` and Node `fs`/`path`/`url` modules, plus the `.vue` files it scans.

## Notes
- The "page vs dialog" distinction is path-based: a form counts as a dialog if its path contains a `components` segment. Dialogs are deliberately exempt from the `formElement` rule.
- The leave-guard rule is a plain text check for `useLeaveGuard(`, not an AST check.
- The `formElement` rule passes if any call in the file supplies it. The `revalidateOn`/`onInvalid` rule fails if any call lacks either one.
- Options passed through a variable or a spread can't be resolved statically. A variable counts as missing keys, and a spread is ignored.
- To exempt a new one-shot view, add it to `NO_LEAVE_GUARD` with a reason.
