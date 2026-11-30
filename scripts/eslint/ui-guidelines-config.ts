/**
 * @module
 * The UI-guideline rules that are plain configuration: shared rule ids, the Vue style guide and
 * the locale-format ban. The `local/*` rules they sit beside are in `scripts/eslint/`, and the
 * register of every check is `scripts/audit/ui-guidelines/register.yaml`.
 *
 * A shared rule id (`no-restricted-syntax`, `no-restricted-properties`) is never frozen in
 * `eslint-suppressions.json`: a hit takes a reasoned `eslint-disable-next-line`.
 *
 * @see docs/build/design-lint.md
 */
import type { Linter } from 'eslint';

/**
 * Layout reads inside `computed()`: a computed re-runs in the render pass, so a measurement
 * there forces a reflow on every update. Measure in an observer or `onMounted`, or let
 * flex/grid do the work. WIG:87, WIG:116 (Vercel Web Interface Guidelines, `command.md`).
 * Shared by every `src/**` block that sets `no-restricted-syntax`, which does not merge.
 */
export const bannedLayoutReads = [
    {
        selector:
            "CallExpression[callee.name='computed'] CallExpression:matches([callee.name='getComputedStyle'], [callee.property.name='getBoundingClientRect'], [callee.property.name='getComputedStyle'])",
        message:
            'A layout read inside `computed()` forces a reflow on every render. Measure in a ResizeObserver or `onMounted`, or use flex/grid.'
    },
    {
        selector:
            "CallExpression[callee.name='computed'] MemberExpression[property.name=/^(?:offset|client|scroll)(?:Width|Height|Top|Left)$/]",
        message:
            'A layout read inside `computed()` forces a reflow on every render. Measure in a ResizeObserver or `onMounted`, or use flex/grid.'
    }
];

/**
 * A translated sentence glued from pieces: `t('a') + x`, `` `${t('a')}: ${x}` ``. The order and the
 * punctuation are then fixed in code, so a translator cannot reorder them. Put the whole sentence
 * in one message with named arguments. Source: impeccable `clarify`
 * (https://github.com/pbakaus/impeccable, v4.11.0); vue-i18n named interpolation.
 * Shared by every `src/**` block that sets `no-restricted-syntax`, and by the template ban below.
 */
export const bannedGluedTranslations = [
    "BinaryExpression[operator='+']",
    'TemplateLiteral'
].flatMap((glue) =>
    ['callee.name', 'callee.property.name'].map((callee) => ({
        selector: String.raw`${glue} > CallExpression[${callee}=/^\$?t$/]`,
        message:
            'A translated sentence glued from pieces cannot be reordered by a translator. Put the whole sentence in one message with named arguments.'
    }))
);

/**
 * Hand-rolled locale formatting: dates, numbers, lists and units are formatted by the doors in
 * {@link LOCALE_FORMAT_DOORS}, which read the user's locale. WIG:126-127.
 * `Collator`, `Segmenter`, `PluralRules`, `Locale` and the like format nothing: not listed.
 */
const LOCALE_FORMATTING = {
    intl: [
        'DateTimeFormat',
        'NumberFormat',
        'RelativeTimeFormat',
        'ListFormat',
        'DurationFormat',
        'DisplayNames'
    ],
    methods: [
        'toLocaleString',
        'toLocaleDateString',
        'toLocaleTimeString',
        'toFixed',
        'toPrecision'
    ]
};

/** What the locale-format ban says, once. */
const LOCALE_FORMAT_MESSAGE =
    'Format a number, date, list or unit through `src/infrastructure/utils/formatters.ts` (or `money.ts`): they follow the user\u2019s locale. A machine format (a chart source, an input value) takes `eslint-disable-next-line <rule> -- <why>`.';

/** The only files that may format for display: the doors the ban is written around. */
const LOCALE_FORMAT_DOORS = [
    'src/infrastructure/utils/formatters.ts',
    'src/infrastructure/utils/money.ts',
    'src/i18n/**'
];

/** `no-restricted-properties` entries for the ban, in scripts. */
const bannedLocaleProperties = [
    ...LOCALE_FORMATTING.intl.map((property) => ({
        object: 'Intl',
        property,
        message: LOCALE_FORMAT_MESSAGE
    })),
    ...LOCALE_FORMATTING.methods.map((property) => ({ property, message: LOCALE_FORMAT_MESSAGE }))
];

/** `vue/no-restricted-syntax` entries for the same ban, in templates (`{{ }}` and bound attributes). */
const bannedLocaleSyntax = [
    ...LOCALE_FORMATTING.intl.map((property) => ({
        selector: `MemberExpression[object.name='Intl'][property.name='${property}']`,
        message: LOCALE_FORMAT_MESSAGE
    })),
    ...LOCALE_FORMATTING.methods.flatMap((method) => [
        { selector: `MemberExpression[property.name='${method}']`, message: LOCALE_FORMAT_MESSAGE },
        {
            selector: `MemberExpression[computed=true][property.value='${method}']`,
            message: LOCALE_FORMAT_MESSAGE
        }
    ])
];

/**
 * The flat-config blocks: the guideline rules, the locale-format ban and its doors.
 *
 * @param localPlugin - The one `local` plugin object, shared with `eslint.config.ts` (flat config
 * refuses two different objects under one plugin key).
 */
export const uiGuidelinesConfig = (
    localPlugin: NonNullable<Linter.Config['plugins']>[string]
): Linter.Config[] => [
    /**
     * The UI guidelines the templates can be read for (the register is
     * `scripts/audit/ui-guidelines/register.yaml`). Today's hits of the `local/*` rules are frozen
     * in `eslint-suppressions.json`; the rest of the block is shared rule ids and the Vue
     * style-guide set, which are never frozen.
     *
     * - `local/field-autofill`, `local/no-number-input`: a text field says what it is. WIG:39-48, GOV.UK.
     * - `local/submit-button`: no button greyed out by `isValid`. WIG:45.
     * - `local/navigation-is-a-link`: a click that only navigates is a link. WIG:19, WIG:98.
     * - `local/img-dimensions`: an image reserves its box. WIG:80.
     * - `vue/no-restricted-v-on`: never block paste. WIG:41.
     * - `vue/no-restricted-html-elements`: a `v-select`, not a native `<select>`. WIG:122.
     * - The Vue style guide, priority B and C, the non-layout rules (Prettier owns layout).
     */
    {
        files: ['src/**/*.vue'],
        ignores: ['src/**/tests/**'],
        plugins: { local: localPlugin },
        rules: {
            'local/field-autofill': 'error',
            'local/no-number-input': 'error',
            'local/submit-button': 'error',
            'local/navigation-is-a-link': 'error',
            'local/img-dimensions': 'error',
            'vue/no-restricted-v-on': [
                'error',
                {
                    argument: 'paste',
                    modifiers: ['prevent'],
                    message:
                        'Never block paste: it breaks password managers and a phone\u2019s own paste. Validate the value instead.'
                }
            ],
            'vue/no-restricted-html-elements': [
                'error',
                {
                    element: 'select',
                    message:
                        'A native `<select>` ignores the theme. Use `<v-select>` (or `v-autocomplete` for a long list).'
                }
            ],
            'vue/attribute-hyphenation': 'error',
            'vue/component-definition-name-casing': 'error',
            'vue/html-end-tags': 'error',
            'vue/no-template-shadow': 'error',
            'vue/one-component-per-file': 'error',
            'vue/prop-name-casing': 'error',
            'vue/require-explicit-emits': 'error',
            'vue/require-prop-types': 'error',
            'vue/v-bind-style': 'error',
            'vue/v-on-event-hyphenation': 'error',
            'vue/v-on-style': 'error',
            'vue/v-slot-style': 'error',
            'vue/no-lone-template': 'error',
            'vue/no-multiple-slot-args': 'error',
            'vue/no-required-prop-with-default': 'error',
            'vue/attributes-order': 'error',
            'vue/this-in-template': 'error'
        }
    },

    /**
     * The locale-format ban (WIG:126-127): scripts through `no-restricted-properties`, templates
     * through `vue/no-restricted-syntax`, both from {@link LOCALE_FORMATTING}. Tests are out of
     * scope: they compute the expected value with the very call under test.
     */
    {
        files: ['src/**/*.{ts,mts,tsx,vue}'],
        ignores: ['src/**/__tests__/**', 'src/**/tests/**', 'src/**/*.spec.ts'],
        rules: {
            'no-restricted-properties': ['error', ...bannedLocaleProperties],
            'vue/no-restricted-syntax': ['error', ...bannedLocaleSyntax, ...bannedGluedTranslations]
        }
    },

    /** The doors: they format with `Intl` on purpose. */
    {
        files: LOCALE_FORMAT_DOORS,
        rules: { 'no-restricted-properties': 'off', 'vue/no-restricted-syntax': 'off' }
    }
];
