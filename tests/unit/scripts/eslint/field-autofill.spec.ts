/**
 * `scripts/eslint/field-autofill` reports a text field that does not declare `autocomplete` and
 * `name`, or whose token does not match its `type`, `inputmode` and `spellcheck`.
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

import { fieldAutofill } from '../../../../scripts/eslint/field-autofill';

/** A `.vue` file with one template. */
const sfc = (template: string) => ({ code: `<template>${template}</template>`, filename: 'a.vue' });

tester.run('field-autofill', fieldAutofill as never, {
    valid: [
        sfc('<v-text-field name="q" autocomplete="off" />'),
        sfc('<v-text-field name="mail" autocomplete="email" type="email" spellcheck="false" />'),
        sfc('<VTextField name="mail" autocomplete="email" type="email" spellcheck="false" />'),
        sfc('<v-text-field name="phone" autocomplete="tel" type="tel" />'),
        sfc(
            '<v-otp-input name="code" autocomplete="one-time-code" inputmode="numeric" spellcheck="false" />'
        ),
        sfc('<v-text-field name="u" autocomplete="username" spellcheck="false" />'),
        sfc(
            '<v-otp-input name="c" autocomplete="one-time-code" inputmode="decimal" spellcheck="false" />'
        ),
        sfc(
            '<v-otp-input name="c" autocomplete="one-time-code" :inputmode="mode" :spellcheck="check" />'
        ),
        sfc('<v-autocomplete name="c" autocomplete="off" />'),
        sfc('<v-combobox name="c" autocomplete="off" />'),
        sfc('<input name="q" autocomplete="off" />'),
        // A bound token or type cannot be read: the checks that need it stay quiet.
        sfc('<v-text-field name="m" :autocomplete="token" />'),
        sfc('<v-text-field name="m" autocomplete="email" :type="kind" spellcheck="false" />'),
        // Not text: a checkbox, a file, a hidden field and a date have no autofill story.
        sfc('<input type="checkbox" />'),
        sfc('<input type="file" />'),
        sfc('<input type="hidden" />'),
        sfc('<input type="date" />'),
        // A spread may carry any attribute.
        sfc('<v-text-field v-bind="props" />'),
        sfc('<div />')
    ],
    invalid: [
        {
            ...sfc('<v-text-field name="q" />'),
            errors: [
                {
                    messageId: 'missingAutocomplete',
                    suggestions: [
                        {
                            messageId: 'addAutocompleteOff',
                            output: '<template><v-text-field name="q" autocomplete="off" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-text-field autocomplete="off" />'),
            errors: [{ messageId: 'missingName' }]
        },
        {
            ...sfc('<input />'),
            errors: [
                {
                    messageId: 'missingAutocomplete',
                    suggestions: [
                        {
                            messageId: 'addAutocompleteOff',
                            output: '<template><input autocomplete="off" /></template>'
                        }
                    ]
                },
                { messageId: 'missingName' }
            ]
        },
        {
            ...sfc('<v-text-field name="m" autocomplete="email" spellcheck="false" />'),
            errors: [
                {
                    messageId: 'emailType',
                    suggestions: [
                        {
                            messageId: 'addType',
                            data: { type: 'email' },
                            output: '<template><v-text-field name="m" autocomplete="email" spellcheck="false" type="email" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-text-field name="p" autocomplete="tel" />'),
            errors: [
                {
                    messageId: 'telType',
                    suggestions: [
                        {
                            messageId: 'addType',
                            data: { type: 'tel' },
                            output: '<template><v-text-field name="p" autocomplete="tel" type="tel" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-otp-input name="c" autocomplete="one-time-code" spellcheck="false" />'),
            errors: [
                {
                    messageId: 'codeInputmode',
                    suggestions: [
                        {
                            messageId: 'addInputmode',
                            output: '<template><v-otp-input name="c" autocomplete="one-time-code" spellcheck="false" inputmode="numeric" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-text-field name="u" autocomplete="username" />'),
            errors: [
                {
                    messageId: 'spellcheck',
                    suggestions: [
                        {
                            messageId: 'addSpellcheck',
                            output: '<template><v-text-field name="u" autocomplete="username" spellcheck="false" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-text-field name="m" autocomplete="section-a email" type="text" />'),
            errors: [
                {
                    messageId: 'emailType'
                },
                {
                    messageId: 'spellcheck',
                    suggestions: [
                        {
                            messageId: 'addSpellcheck',
                            output: '<template><v-text-field name="m" autocomplete="section-a email" type="text" spellcheck="false" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            // A wrong value is reported without a fix: appending would write the attribute twice.
            ...sfc(
                '<v-otp-input name="c" autocomplete="one-time-code" inputmode="text" spellcheck="false" />'
            ),
            errors: [{ messageId: 'codeInputmode' }]
        },
        {
            ...sfc('<v-text-field name="u" autocomplete="username" spellcheck="true" />'),
            errors: [{ messageId: 'spellcheck' }]
        }
    ]
});
