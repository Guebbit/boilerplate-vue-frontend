/**
 * `scripts/eslint/no-number-input` reports `type="number"` and suggests a text field with a
 * numeric keypad; `v-number-input` is allowed.
 */
import { describe, it } from 'vitest';
import { RuleTester } from 'eslint';
import * as tsParser from '@typescript-eslint/parser';
import vueParser from 'vue-eslint-parser';

// RuleTester finds its test runner on these statics; vitest has no globals.
RuleTester.describe = describe;
RuleTester.it = it;

/** RuleTester over `.vue` sources, so the template is parsed. */
const tester = new RuleTester({
    languageOptions: {
        parser: vueParser,
        parserOptions: { parser: tsParser, ecmaVersion: 'latest', sourceType: 'module' }
    }
});

import { noNumberInput } from '../../../../scripts/eslint/no-number-input';

/** A `.vue` file with one template. */
const sfc = (template: string) => ({ code: `<template>${template}</template>`, filename: 'a.vue' });

tester.run('no-number-input', noNumberInput as never, {
    valid: [
        sfc('<v-text-field type="text" inputmode="numeric" />'),
        sfc('<input type="email" />'),
        sfc('<v-text-field :type="kind" />'),
        // Vuetify renders it as a text field with inputmode="decimal", not type="number".
        sfc('<v-number-input />'),
        sfc('<div type="number" />')
    ],
    invalid: [
        {
            ...sfc('<input type="number" />'),
            errors: [
                {
                    messageId: 'numberInput',
                    suggestions: [
                        {
                            messageId: 'useNumericText',
                            output: '<template><input type="text" inputmode="numeric" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-text-field label="x" type="number" inputmode="decimal" />'),
            errors: [
                {
                    messageId: 'numberInput',
                    suggestions: [
                        {
                            messageId: 'useNumericText',
                            output: '<template><v-text-field label="x" type="text" inputmode="decimal" /></template>'
                        }
                    ]
                }
            ]
        }
    ]
});
