---
source: tests/cross-cutting/form-idiom.spec.ts
source_sha256: cd7ea7b82c9322bb9811c776108b6efff3b2934e27de8ba8d0401b9030d42e28
context_sha256: e1390a3a89d4e334fab2f532c27607e25ec5ec6185832b5ea5dba1c5e4007e12
generated_at: 2026-12-14T08:39:33.230605+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/form-idiom.spec.ts

## Purpose
A Vitest spec that enforces a single form-wiring idiom across every module's `.vue` files by statically reading their source. It exists because forms that omit a required option (for example `formElement`, which only affects focus movement after a failed submit) still show their errors and fail no other test, so the omission is invisible to screen-reader users and to the rest of the suite.

## Key elements
- `componentFiles()` — lists every `.vue` file under `src/modules`, excluding paths containing a `tests` segment.
- `sourceOf(file)` — reads a repo-relative file as text.
- `formComponents()` — the component files whose source mentions `useStructureFormValidation`. This is the population for rules 1 and 2.
- `formValidationCallsOf(source)` — extracts each `useStructureFormValidation(...)` call by balanced-parenthesis matching, not by regex. This avoids false passes from a stray `ref="formElement"` in the template and handles generic arguments such as `<{ email?: string }>`.
- `propertyNamesOf(objectLiteral)` — returns the statically known property names of a TypeScript AST object literal. It covers `key: value`, shorthand, and method shorthand, and skips spreads.
- `optionKeysOf(call)` — parses a call snippet with the `typescript` compiler API and returns the key names of its last argument. It returns `[]` if that argument is not an object literal (for example a bare variable).
- `NO_LEAVE_GUARD` — a map of one-shot views exempt from the leave guard, each with a reason: Login, Signup, PasswordResetRequest and PasswordResetConfirm under `src/modules/account/views/`.
- `formViews()` — routed views (path contains a `views` segment) that use `useStructureFormValidation`, `useTranslatedEntityForm` or `<TranslationTabs`.
- Test groups:
  - `one form idiom`:
    - every call supplies `revalidateOn` and `onInvalid`;
    - every non-`components/` (page) form supplies `formElement` in at least one call;
    - a canary asserts the form population is non-empty.
  - `leave guard on record-editing pages`: every form view not in `NO_LEAVE_GUARD` must contain `useLeaveGuard(`, plus a non-empty-population check.
  - `optionKeysOf` unit tests, using inline snippets:
    - it reads all key styles and skips spreads;
    - it is not fooled by keys in comments or strings;
    - it returns `[]` for a bare-variable options argument.

## Relationships
The listed neighbor, `tests/unit/kernel/use-badge-refresh.spec.ts`, is not imported or referenced here. It appears only as a related spec in the dependency graph. This file reads `.vue` sources under `src/modules` from disk and depends on `vitest`, `node:fs`, `node:path`, `node:url` and `typescript`.

## Notes
- All checks are static text/AST analysis. No component is mounted.
- Dialogs are exempt from the `formElement` rule on the grounds that a dialog already traps focus. The exemption is any file whose path contains a `components` directory segment.
- The leave-guard check is a plain substring test for `useLeaveGuard(`.
- The population checks use a floor of "greater than 0", not the current form count, so deleting a domain does not delete the canary.
- The rule 1 and 2 checks parse the options object, so an options argument passed as a variable yields no keys and counts as missing.
