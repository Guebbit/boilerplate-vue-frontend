---
source: src/modules/site/tests/footer-operator.spec.ts
source_sha256: 179544909945bbd44ea10c6af95fc1812a3f2d0b0e31039ba67a572c20c60677
context_sha256: 689793b5ea8f72c7f8140f220add4fb45e82819ad9b7802ee52a93a9765fefd2
generated_at: 2026-12-15T05:22:47.328386+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/footer-operator.spec.ts

## Purpose
Vitest unit spec for the `FooterOperator` component, the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing renders until `GET /config` has answered, and that the legal name is then shown, followed by the VAT number when the operator has one.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces the config module with a plain `publicConfig` ref, a `loadConfig` mock that resolves immediately, and a `resetConfig` mock.
- **`answerConfig(answer)`**: sets `publicConfig.value`. A single cast to `Ref<unknown>` bridges the mock's plain ref and the real readonly view.
- **`OPERATOR`**: fixture with legal name, street, city, zip, country and email.
- **`mountWithOperator(operator)`**: sets the config answer to `configAnswer({ operator })`, mounts `FooterOperator` with the vuetify and i18n plugins, flushes promises, and resolves to the wrapper.
- **`beforeEach`**: resets the config to `undefined` and loads the `en` locale.
- **Test cases**, all located through `[data-test="footer-operator"]`:
  - It is not drawn before the config loads.
  - It draws nothing when the config has no operator.
  - It is drawn when the component's own `loadConfig` call is what supplies the config.
  - With a VAT number, the text is `© Example S.r.l. · VAT IT12345678901`.
  - Without a VAT number, the text is `© Example S.r.l.`.

## Relationships
- **`src/modules/site/components/FooterOperator.vue`**: the component under test, mounted in every case.
- **`tests/support/unit/config-answer.ts`**: provides `configAnswer()`, which builds a config response. It fills in a default operator when none is given.
- **`tests/support/unit/wire-modules.ts`**: provides `wireModulesIntoCore()`, which is called at import time before the mocks are set up.

## Notes
- The "no operator" test uses `{ ...configAnswer(), operator: undefined }` because `configAnswer` would otherwise substitute its default operator.
- The third test uses `mockImplementationOnce` on `loadConfig` to set the config during the component's own load call. This covers the case where the component's request is what populates the config.
- The tests return promises instead of using `async`/`await`.
