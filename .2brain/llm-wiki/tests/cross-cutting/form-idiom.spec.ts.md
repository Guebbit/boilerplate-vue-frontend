---
source: tests/cross-cutting/form-idiom.spec.ts
source_sha256: cd7ea7b82c9322bb9811c776108b6efff3b2934e27de8ba8d0401b9030d42e28
context_sha256: 6cc61c38925229054ef1c3a190af435a89d24636e6c860c0cb12e7138b090a48
generated_at: 2026-12-19T04:34:06.622137+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/form-idiom.spec.ts

## Purpose
A Vitest spec that enforces one uniform way of wiring forms across `src/modules`. Call sites supply the answers directly to `useStructureFormValidation` (there is no wrapper composable), and this file checks that they do. The failures it catches are silent. For example, a form with no `formElement` still shows its errors but never moves focus, so screen-reader users get no cue about which field to fix. No other test in the suite would notice this.

## Key elements
- **`componentFiles()`**: lists every `.vue` file under `src/modules`, excluding paths that contain a `tests` directory.
- **`sourceOf(file)`**: reads a repo-relative file as text.
- **`formComponents()`**: the component files whose source mentions `useStructureFormValidation`. This is the population for the form rules.
- **`formValidationCallsOf(source)`**: extracts each `useStructureFormValidation(...)` or `useStructureFormValidation<...>(...)` call by balanced-parenthesis scanning. A regex would be fooled by a leftover template `ref="formElement"` or by generic arguments.
- **`propertyNamesOf(objectLiteral)`**: returns the statically known property names of a TypeScript AST object literal. It handles `key: value`, shorthand and method shorthand, and skips spreads.
- **`optionKeysOf(call)`**: parses a call snippet with the `typescript` compiler API and returns the key names of its last argument if that is an object literal. Otherwise it returns `[]`. Comments and strings can't fool it.
- **`NO_LEAVE_GUARD`**: a record of four one-shot account views (Login, Signup, PasswordResetRequest, PasswordResetConfirm), each with a reason, that are exempt from the leave-guard rule.
- **`formViews()`**: component files under a `views` directory that use `useStructureFormValidation`, `useTranslatedEntityForm` or `<TranslationTabs`.

Test suites:
- **"one form idiom"**:
  - Every call must supply both `revalidateOn` and `onInvalid`.
  - Every form outside a `components/` directory (a page form, not a dialog) must have at least one call with `formElement`.
  - A canary test asserts the form population is non-empty.
- **"leave guard on record-editing pages"**: every form view not in `NO_LEAVE_GUARD` must contain `useLeaveGuard(`. A second test asserts the population is non-empty.
- **"optionKeysOf"**: unit tests showing that it reads all key styles and skips spreads. They also show that it ignores the word in comments or strings, and returns `[]` for a bare-variable options argument.

## Relationships
The listed neighbors, `tests/unit/kernel/use-badge-refresh.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts`, are other spec files. This file doesn't import them or share helpers with them. It imports only `vitest`, Node built-ins and `typescript`. It works by statically reading `.vue` sources under `src/modules`, so it has no runtime dependency on the app code.

## Notes
- The checks are static: they read source text and the AST, and nothing is mounted or executed.
- A call whose options are passed as a variable, or omitted, yields no keys. It therefore fails the `revalidateOn`/`onInvalid` check.
- The `formElement` rule treats any file whose path contains `components/` as a dialog and exempts it. The dialog exemption is by directory, not by inspecting the component.
- The leave-guard check is a plain substring test for `useLeaveGuard(`.
- The canary tests assert only `> 0`, not a specific count. This is deliberate, so removing a domain doesn't also remove the canary.
