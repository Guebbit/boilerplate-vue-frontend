---
source: src/modules/site/tests/operator-identity-block.spec.ts
source_sha256: 12ab7ce2c49124e4c26dc74ec3e9f5fd0bfb557856f9e17b930ad464cdb9d42f
context_sha256: 608cbaed72b7d32cfbc812025a0b19de1cc0bf4dd0b60e283a0a0c7deaf5fcfc
generated_at: 2026-12-14T11:10:56.010786+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/operator-identity-block.spec.ts

## Purpose
Vitest spec for the `OperatorIdentityBlock` component, which shows the provider identity that e-Commerce Directive Art. 5 requires on the site. It checks that nothing renders until the config loads, that the required operator fields render afterwards, and that the phone, VAT number, trade register and registration number appear only when the operator has them.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces the config module with a plain `ref()` for `publicConfig`, plus stubbed `loadConfig` (resolves) and `resetConfig`.
- **`wireModulesIntoCore()`**: called at module level to set up module wiring for the tests.
- **`answerConfig(answer)`**: sets `publicConfig.value`, using one cast to bridge the mock's plain ref and the real readonly shape.
- **`REQUIRED`**: the required operator fields (legal name, street, city, zip, country `IT`, email).
- **`operatorAnswers(extra)`**: calls `answerConfig(configAnswer({ operator: { ...REQUIRED, ...extra } }))`.
- **`renderedText()`**: mounts the component with the `vuetify` and `i18n` plugins, awaits `flushPromises`, and returns the text of `[data-test="operator-identity"]`.
- **`beforeEach`**: resets the config to `undefined` and loads the `en` locale.
- **Test cases**:
  - Renders nothing while the config is unknown.
  - Renders nothing when the config has no operator.
  - Shows name, address (`Via Roma 1, 20100 Milano, Italy`) and email.
  - Shows phone, VAT number, trade register and registration number when set.
  - Omits the rows for optional values the operator lacks.

## Relationships
- **`src/modules/site/components/OperatorIdentityBlock.vue`**: the component under test, found through its `data-test="operator-identity"` hook.
- **`tests/support/unit/config-answer.ts`**: `configAnswer` builds a full config response with a default operator. The test overrides or removes the operator through it.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore` is invoked once at load time.
- It also imports `publicConfig` (mocked), `i18n`/`loadLocale` and the `vuetify` plugin from `@/` aliases.

## Notes
- `configAnswer` fills in a default operator when none is given, so the "no operator" test spreads its result and sets `operator: undefined`.
- The "leaves out" test first asserts that the `Operator` label renders. This ensures the `not.toContain` checks for `Phone`, `VAT number`, `Trade register` and `Registration number` could actually fail.
- Assertions depend on English labels, so the locale is loaded in `beforeEach`.
