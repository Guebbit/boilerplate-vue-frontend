---
source: scripts/audit/code-shape/scripts/shallow-candidates.ts
source_sha256: a4efa95f47e9fee4b9c3c64b1a2e1c1d15832488c6eaa3e59dc41594de90ee29
context_sha256: cd9888560de10f68b33a1c39df9fd2e6ffd1c13631788496ad37c9b432d0f643
generated_at: 2026-12-14T07:38:08.063397+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/scripts/shallow-candidates.ts

## Purpose
Counts the facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It produces counts only; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off objects written `{ fn }`, and destructured names each resolve to the one function they name. Self-calls are not counted as uses. It is Vue-aware: `.vue` scripts appear in the program as virtual sources, and `relativeOf` reports them under their real `.vue` name.

## Key elements
- **Thresholds**
  - `SMALL_BODY_LINES` = 3 body lines.
  - `FEW_USERS` = 2.
  - `FEW_EXPORTS` = 2.
- **Path patterns**
  - `BARREL` matches module barrels (`src/modules/<m>/index.ts`), which are the published surface.
  - `NEVER_A_CANDIDATE` matches module tests, `tests/`, generated code, `contracts/` and `src/types/`. These files are never candidates but still count as users.
  - `LAID_OUT_FILE` matches the per-role files the module layout asks for, plus every `.vue` file. These are never lazy files.
- **`FunctionFacts`** (exported) records one function:
  - location and `bodyLines`;
  - `references` and `referencedFrom`;
  - `forwardsTo`, when the body only forwards its own parameters in order;
  - `optionalNeverPassed`;
  - `published`.
- **`FileFacts`** (exported) records one file: `exports`, `importedBy` (dynamic `import()` included), and `published`.
- **`ShallowReport`** (exported) holds four candidate lists: `smallAndRare`, `passThroughs`, `optionalNeverPassed`, `lazyFiles`.
- **`Usage`** (internal) tracks per-function references, files, and the argument count of each direct call (`Infinity` for a spread).
- **`NamedFunction`** (internal) is a function declaration, or a variable holding an arrow or function expression, with a body.
- **`PLUMBING`** is the set of import/export syntax kinds that are not uses.
- **Symbol resolution helpers**
  - `targetOf` resolves an identifier to its ultimate symbol. It follows import aliases, shorthand properties, and properties of `{ fn }` objects.
  - `slotValueOf` and `followProperty` map an object-literal slot back to the function it holds.
  - `destructuredTargetOf` handles `const { fn } = svc` and destructuring of an `import()` result.
- **Other helpers**
  - `callArgumentsOf` returns the argument count of the call an identifier is the callee of, including `svc.fn(x)`.
  - `projectFiles` filters out declaration files and external-library files.
  - `namedFunctionOf` extracts a `NamedFunction` from a node. It skips overload signatures.
  - `isBoundToLocal` is true when an object literal is the value of an unexported, untyped local variable. Its `{ fn }` slots are then treated as plumbing.

The prompt cuts off partway through the next helper, which decides whether an identifier is plumbing in a `{ fn }` object. The code for building the report isn't visible here.

## Relationships
- `generate-shallow-candidates.ts` is the generator. According to the module doc, it builds the TypeScript program, including the virtual Vue script sources, that this module analyses.
- `tests/unit/scripts/audit/shallow-candidates.spec.ts` is the unit test for this module.

## Notes
- **Limit:** `obj.fn` on an interface-typed object is not followed. The `{ fn }` slot counts as a use instead.
- **`{ fn }` slots:** In an unexported, untyped local object the slot is plumbing. In a call argument, or in a returned, exported or interface-typed object, it is a use, because that is how handlers get registered.
- **Library choice:** The header states that TypeScript's find-references and knip both miss `obj.fn`, which is why this module resolves symbols itself.
- **Small bodies:** "Small" is measured in lines, not statements, because a single statement can be a long promise chain.
