---
source: scripts/audit/code-shape/scripts/shallow-candidates.ts
source_sha256: a4efa95f47e9fee4b9c3c64b1a2e1c1d15832488c6eaa3e59dc41594de90ee29
context_sha256: 6cc77fd04a4db9ee07c6d5d75fdbe59dab9fb498926b1fc3d499d8c76eed9f16
generated_at: 2026-12-14T09:25:52.580308+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/scripts/shallow-candidates.ts

## Purpose
Computes the raw facts the `code-shape` audit uses to judge shallow code: small functions with one or two users, pure forwarders, optional parameters no caller passes, and files with one or two importers. It only counts; every verdict belongs to the audit (`scripts/audit/code-shape/SKILL.md`). It is built on the TypeScript checker rather than text search, so import aliases, re-exports, `obj.fn` reads off `{ fn }` objects and destructured names each resolve to the one function they name. Vue SFCs are handled through virtual sources the generator builds.

## Key elements
- **Thresholds**: `SMALL_BODY_LINES` (3), `FEW_USERS` (2) and `FEW_EXPORTS` (2) define "small", "rarely used" and "lazy".
- **File classification regexes**:
  - `BARREL` matches module barrels (`src/modules/<m>/index.ts`), which are published surface.
  - `NEVER_A_CANDIDATE` matches module tests, `tests/`, generated code, `contracts/` and `src/types/`. These are never candidates but still count as users.
  - `LAID_OUT_FILE` matches files the module layout asks for, plus every `.vue` file. These are never lazy files.
- **`FunctionFacts`** (exported): per-function record with `file`, `line`, `name`, `bodyLines`, `references`, `referencedFrom`, optional `forwardsTo`, `optionalNeverPassed` and `published`.
- **`FileFacts`** (exported): per-file record with `file`, `exports`, `importedBy` (dynamic `import()` included) and `published`.
- **`ShallowReport`** (exported): the four candidate lists `smallAndRare`, `passThroughs`, `optionalNeverPassed` and `lazyFiles`.
- **`Usage`** (internal): per-symbol reference count, referencing files, and argument count per direct call (`Infinity` for spread calls).
- **`NamedFunction`** (internal): a function declaration, or a variable holding an arrow or function expression.
- **`PLUMBING`**: the set of import and export syntax kinds that are not counted as uses.
- **`targetOf`**: resolves an identifier to its final symbol. It follows import aliases, shorthand properties and `{ fn }` slots.
- **`slotValueOf` / `followProperty`**: map an object-literal property (`{ fn }` or `{ x: fn }`) back to the function it holds.
- **`destructuredTargetOf`**: resolves `const { fn } = svc` and destructuring of an `import()` result.
- **`callArgumentsOf`**: returns the argument count when an identifier is a callee, including `svc.fn(x)`.
- **`projectFiles`**: the program's source files, excluding declaration files and external libraries.
- **`namedFunctionOf`**: extracts the name, body and parameters from a node. Overload signatures without a body are skipped.
- **`isBoundToLocal`**: true when an object literal initialises an unexported, untyped local variable, looking through parentheses, `as` and non-null `!` wrappers.

## Relationships
- `generate-shallow-candidates.ts` builds the TypeScript program, including the virtual Vue sources, and is the consumer this module is written for. The module header refers to "the program the generator builds".
- `tests/unit/scripts/audit/shallow-candidates.spec.ts` is the unit test for this module.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` is related through the dependency graph. It is a module test, which `NEVER_A_CANDIDATE` excludes from candidacy while still counting it as a user.

## Notes
- A self-call is not a use. A `{ fn }` slot is plumbing only when the object is bound to an unexported, untyped local variable. In a call argument, a returned or exported object, or an interface-typed object, it counts as a use.
- Known limit: `obj.fn` on an interface-typed object is not followed, so its `{ fn }` slot counts instead. The header says TypeScript find-references and knip both miss `obj.fn`, which is why no library is used.
- `relativeOf` reports virtual SFC sources under their real `.vue` name.
- `optionalNeverPassed` is reported only when every use of the function is a direct call.
