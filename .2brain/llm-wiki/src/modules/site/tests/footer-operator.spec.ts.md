---
source: src/modules/site/tests/footer-operator.spec.ts
generated_at: 2026-12-14T08:28:09.060613+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/footer-operator.spec.ts

## Purpose
Vitest unit spec for the `FooterOperator` component, which renders the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing is drawn until `GET /config` has answered, and that once it has, the line shows the legal name, plus the VAT number when the operator has one.

## Key elements
- `wireModulesIntoCore()`: called at module load to set up module wiring for the test.
- `vi.mock('@/infrastructure/config.ts', ...)`: replaces the config module. `publicConfig` becomes a plain `ref()`, `loadConfig` becomes a `vi.fn` resolving immediately, and `resetConfig` becomes a `vi.fn`.
- `answerConfig(answer)`: sets `publicConfig.value`. It casts the ref to `Ref<unknown>` because the real `publicConfig` is a readonly view.
- `OPERATOR`: fixture with `legalName`, address fields, `country` and `email`, with no VAT number.
- `mountWithOperator(operator)`: sets the config via `configAnswer({ operator })`, mounts `FooterOperator` with the `vuetify` and `i18n` plugins, flushes promises and resolves to the wrapper.
- `beforeEach`: resets the config to `undefined` and awaits `loadLocale('en')`.
- Test cases:
  - Not drawn before the config loads.
  - Nothing drawn when the config has no operator.
  - Line drawn when the component's own `loadConfig` call is what supplies the config (via `mockImplementationOnce`).
  - With a VAT number, the text is `© Example S.r.l. · VAT IT12345678901`.
  - Without a VAT number, the text is `© Example S.r.l.`.

All assertions locate the element with `[data-test="footer-operator"]`.

## Relationships
- `src/modules/site/components/FooterOperator.vue`: the component under test, mounted in every case.
- `tests/support/unit/config-answer.ts`: supplies `configAnswer`, which builds a config response around the given `operator`.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`, called before the mock is declared.
- Also imports the config module (mocked), `@/i18n` and `@/ui/vuetify`, which are not among the listed graph neighbors.

## Notes
- `configAnswer()` fills in a default operator when none is given. The "no operator" test therefore spreads the result and overrides `operator: undefined`.
- The "not drawn until loaded" test is synchronous and does not flush promises. The other tests use `flushPromises()`.
