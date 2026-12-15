---
source: src/modules/site/tests/footer-operator.spec.ts
generated_at: 2026-12-14T11:10:32.398197+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/footer-operator.spec.ts

## Purpose
Vitest unit spec for the `FooterOperator` component, the footer's operator line (e-Commerce Directive Art. 5). It checks that nothing is drawn until `GET /config` has answered, and that the legal name is then shown, with the VAT number when the operator has one.

## Key elements
- `wireModulesIntoCore()`: called at module load to set up the module wiring the component needs.
- `vi.mock('@/infrastructure/config.ts')`: replaces the config module with a plain `ref()` for `publicConfig`, a `loadConfig` mock that resolves immediately, and a `resetConfig` mock.
- `answerConfig(answer)`: sets `publicConfig.value`, simulating the config response. It uses a single `Ref<unknown>` cast because the real `publicConfig` is a readonly view of the same shape.
- `OPERATOR`: fixture with legal name, address, country and email, and no VAT number.
- `mountWithOperator(operator)`: sets the config via `configAnswer({ operator })`, mounts `FooterOperator` with the vuetify and i18n plugins, flushes promises, and resolves to the wrapper.
- `beforeEach`: resets `publicConfig` to `undefined` and loads the `en` locale.
- Test cases:
  - Not drawn before the config has loaded.
  - Not drawn when the config has no operator.
  - Drawn when the component's own `loadConfig` call is what supplies the config.
  - With a VAT number, text is `© Example S.r.l. · VAT IT12345678901`.
  - Without a VAT number, text is `© Example S.r.l.`.

All assertions target `[data-test="footer-operator"]`.

## Relationships
- `src/modules/site/components/FooterOperator.vue`: the component under test, mounted with `vuetify` and `i18n`.
- `tests/support/unit/config-answer.ts`: supplies `configAnswer`, which builds a full config response with a given `operator`.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`.

## Notes
- The spec also imports `@/i18n` and `@/ui/vuetify`, and mocks the config module (imported as `@/infrastructure/config.ts`, which provides `publicConfig`, `loadConfig` and `resetConfig`).
- `configAnswer` fills in a default operator when none is given, so the "no operator" test spreads `{ ...configAnswer(), operator: undefined }` to remove it.
- The "own request" test uses `mockImplementationOnce` on `loadConfig` so the config is set only when the component calls it.
