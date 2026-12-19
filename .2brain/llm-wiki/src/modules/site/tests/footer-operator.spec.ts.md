---
source: src/modules/site/tests/footer-operator.spec.ts
generated_at: 2026-12-19T06:22:26.551580+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/footer-operator.spec.ts

## Purpose
Vitest unit spec for the `FooterOperator` component, which renders the footer's operator line (e-Commerce Directive Art. 5). The line must not appear until `GET /config` has answered. After that it shows the operator's legal name, plus the VAT number if the operator has one.

## Key elements
- `wireModulesIntoCore()`: called at module load to register modules before the tests run.
- `vi.mock('@/infrastructure/config.ts')`: replaces the infrastructure config module, imported via the `@/` alias. `publicConfig` becomes a plain `ref()`, `loadConfig` becomes a `vi.fn` that resolves, and `resetConfig` becomes a `vi.fn`.
- `answerConfig(answer)`: sets `publicConfig.value`, with a single `Ref<unknown>` cast. The real `publicConfig` is a readonly view of the same shape.
- `OPERATOR`: fixture with `legalName`, address fields, and `email`, and no VAT number.
- `mountWithOperator(operator)`: sets the config answer to `configAnswer({ operator })`, mounts the component with the `vuetify` and `i18n` plugins, then resolves to the wrapper after `flushPromises()`.
- `beforeEach`: resets `publicConfig` to `undefined` and awaits `loadLocale('en')`.
- Test cases, all selecting `[data-test="footer-operator"]`:
  - Not rendered before the config has loaded.
  - Not rendered when the config has no operator.
  - Rendered when the component's own `loadConfig` call is what supplies the answer, using `mockImplementationOnce`.
  - With a VAT number, the text is `© Example S.r.l. · VAT IT12345678901`.
  - Without a VAT number, the text is `© Example S.r.l.`.

## Relationships
- `src/modules/site/components/FooterOperator.vue`: the component under test, mounted with Vuetify and i18n.
- `tests/support/unit/config-answer.ts`: supplies `configAnswer()`, which builds a full `/config` response. The "no operator" test spreads its result and sets `operator: undefined`, because `configAnswer` fills in a default operator when none is given.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore()`.

## Notes
- The expected text uses the English locale, which is why `loadLocale('en')` runs before each test.
- The tests that wait for config use `flushPromises()`. The first test mounts without flushing and asserts the line is absent.
- The spec also imports `@/i18n` and `@/ui/vuetify` through the `@/` alias, and mocks the config module the component reads from.
