---
source: src/modules/site/tests/footer-operator.spec.ts
source_sha256: 179544909945bbd44ea10c6af95fc1812a3f2d0b0e31039ba67a572c20c60677
context_sha256: 689793b5ea8f72c7f8140f220add4fb45e82819ad9b7802ee52a93a9765fefd2
generated_at: 2026-12-24T23:43:03.464343+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/footer-operator.spec.ts

## Purpose
Vitest unit spec for the `FooterOperator` component, the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing renders until `GET /config` has answered, and that the line then shows the legal name, plus the VAT number when the operator has one.

## Key elements
- `wireModulesIntoCore()`: called at the top of the file to set up module wiring for the test environment.
- `vi.mock('@/infrastructure/config.ts')`: replaces the config module. `publicConfig` becomes a plain `ref()`, `loadConfig` a `vi.fn` that resolves, and `resetConfig` a `vi.fn`.
- `answerConfig(answer)`: sets `publicConfig.value` to simulate the config being loaded or not loaded. It uses a single `Ref<unknown>` cast, because the real `publicConfig` is a readonly view.
- `OPERATOR`: fixture with `legalName`, address fields, and `email`, and no VAT number.
- `mountWithOperator(operator)`: calls `answerConfig(configAnswer({ operator }))`, mounts the component with the `vuetify` and `i18n` plugins, flushes promises, and resolves to the wrapper.
- `beforeEach`: resets the config to `undefined` and loads the `en` locale.
- Test cases, selecting on `[data-test="footer-operator"]`:
  - Not drawn before the config has loaded.
  - Nothing drawn when the config has no operator.
  - The line is drawn when the component's own `loadConfig` call is what supplies the config, via `mockImplementationOnce`.
  - With a VAT number, the text is `© Example S.r.l. · VAT IT12345678901`.
  - Without a VAT number, the text is `© Example S.r.l.`.

## Relationships
- `src/modules/site/components/FooterOperator.vue`: the component under test, mounted with `vuetify` and `i18n`.
- `tests/support/unit/config-answer.ts`: supplies `configAnswer()`, which builds a config response. It fills in a default operator when none is given.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore()`, called at module load.

## Notes
- The "no operator" test removes the operator with `{ ...configAnswer(), operator: undefined }`. `configAnswer` would otherwise fill in its default operator.
- The tests that drive the component through `mountWithOperator` or `flushPromises` return promises instead of using `async`/`await`.
- The config module (imported as `@/infrastructure/config.ts`), `@/i18n` and `@/ui/vuetify` are imported through the `@` alias. The config module is mocked, with `loadConfig` also spied on. The i18n and Vuetify plugins are the real ones, installed on every mount.
