---
source: src/modules/site/tests/operator-identity-block.spec.ts
source_sha256: 12ab7ce2c49124e4c26dc74ec3e9f5fd0bfb557856f9e17b930ad464cdb9d42f
context_sha256: 608cbaed72b7d32cfbc812025a0b19de1cc0bf4dd0b60e283a0a0c7deaf5fcfc
generated_at: 2026-12-14T08:28:32.076991+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/operator-identity-block.spec.ts

## Purpose
Vitest spec for the `OperatorIdentityBlock` component, which shows the provider identity required by e-Commerce Directive Art. 5. It checks that nothing renders until the config loads (or when the config has no operator). Once an operator is present, it checks that the required fields render, and that the optional phone, VAT number, trade register and registration number render only when set.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces the config module with a plain `publicConfig` ref plus stubbed `loadConfig` (resolves immediately) and `resetConfig`.
- **`wireModulesIntoCore()`**: called at module level to wire the modules into core (see Relationships).
- **`answerConfig(answer)`**: sets `publicConfig.value`, simulating the `GET /config` result. It uses one cast to `Ref<unknown>` because the real `publicConfig` is a readonly view.
- **`REQUIRED`**: an operator with only the required fields (legalName, street, city, zip, country `IT`, email).
- **`operatorAnswers(extra)`**: calls `answerConfig` with `configAnswer({ operator: { ...REQUIRED, ...extra } })`.
- **`renderedText()`**: mounts the component with the `vuetify` and `i18n` plugins, awaits `flushPromises`, and returns the text of `[data-test="operator-identity"]`.
- **`beforeEach`**: resets the config to `undefined` and loads the `en` locale.
- **Test cases**:
  - Renders nothing while the config is unknown.
  - Renders nothing when the config has no operator.
  - Shows name, address (`Via Roma 1, 20100 Milano, Italy`) and email.
  - Shows phone, VAT number, trade register and registration number when set.
  - Leaves out the optional rows when they have no value.

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: the component under test. The spec relies on its `data-test="operator-identity"` hook and its English labels ("Operator", "Phone", "VAT number", "Trade register", "Registration number").
- **`tests/support/unit/config-answer.ts`**: provides `configAnswer()`, which builds a full config answer with a default operator. Tests override or strip the operator on top of it.
- **`tests/support/unit/wire-modules.ts`**: provides `wireModulesIntoCore()`, called once at the top of the file.
- Also imports `publicConfig` (mocked), `i18n`/`loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.

## Notes
- The "no operator" test spreads `configAnswer()` and sets `operator: undefined`, because `configAnswer` fills in a default operator when none is given.
- The "leaves out" test first asserts that the `Operator` label is present, so the `not.toContain` checks for the optional labels cannot pass on empty output.
- The "config unknown" test is synchronous and does not flush promises. The other tests await `flushPromises()` before asserting.
