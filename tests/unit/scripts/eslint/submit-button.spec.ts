/**
 * `scripts/eslint/submit-button` reports a button greyed out by `isValid`; a button disabled while
 * sending or while nothing changed stays allowed.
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

import { submitButton } from '../../../../scripts/eslint/submit-button';

/** A `.vue` file with one template. */
const sfc = (template: string) => ({ code: `<template>${template}</template>`, filename: 'a.vue' });

tester.run('submit-button', submitButton as never, {
    valid: [
        sfc('<v-btn type="submit" />'),
        sfc('<v-btn type="submit" :loading="loading" />'),
        sfc('<v-btn type="submit" :disabled="loading" />'),
        sfc('<v-btn type="submit" :disabled="!isDirty" />'),
        sfc('<v-btn type="submit" disabled />'),
        sfc('<v-text-field :disabled="!isValid" />')
    ],
    invalid: [
        {
            ...sfc('<v-btn type="submit" :disabled="!isValid" />'),
            errors: [{ messageId: 'disabledOnValidity' }]
        },
        {
            ...sfc('<v-btn :disabled="loading || !isValid" />'),
            errors: [{ messageId: 'disabledOnValidity' }]
        },
        {
            ...sfc('<v-btn :disabled="!form.isValid.value" />'),
            errors: [{ messageId: 'disabledOnValidity' }]
        },
        {
            ...sfc('<button :disabled="isValid === false">x</button>'),
            errors: [{ messageId: 'disabledOnValidity' }]
        }
    ]
});
