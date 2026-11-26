/**
 * `scripts/eslint/navigation-is-a-link` reports a click whose only job is `router.push` or
 * `router.replace`, inline or through a same-file function, and suggests `:to` for the inline form.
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

import { navigationIsALink } from '../../../../scripts/eslint/navigation-is-a-link';

/** A `.vue` file with one template and an optional `<script setup>`. */
const sfc = (template: string, script = '') => ({
    code: `<template>${template}</template>${script && `<script setup lang="ts">${script}</script>`}`,
    filename: 'a.vue'
});

tester.run('navigation-is-a-link', navigationIsALink as never, {
    valid: [
        sfc('<v-btn :to="\'/x\'" />'),
        sfc('<v-btn @click="save" />', 'const save = () => api.save();'),
        // More than a navigation: it saves first.
        sfc('<v-btn @click="() => { save(); router.push(\'/x\'); }" />'),
        sfc('<v-btn @click="go" />', 'const go = () => { save(); router.push("/x"); };'),
        sfc('<v-btn @click="router.back()" />'),
        sfc('<v-btn @click="other.push(1)" />'),
        sfc('<v-btn @click="go" />', 'const go = () => router.back();'),
        sfc('<v-btn @click="unknown" />'),
        sfc('<v-btn />')
    ],
    invalid: [
        {
            ...sfc('<v-btn @click="router.push(\'/x\')" />'),
            errors: [
                {
                    messageId: 'useLink',
                    data: { method: 'push' },
                    suggestions: [
                        {
                            messageId: 'addTo',
                            output: '<template><v-btn :to="\'/x\'" /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-btn @click="$router.replace({ name: \'home\' })" />'),
            errors: [
                {
                    messageId: 'useLink',
                    data: { method: 'replace' },
                    suggestions: [
                        {
                            messageId: 'addTo',
                            output: '<template><v-btn :to="{ name: \'home\' }" replace /></template>'
                        }
                    ]
                }
            ]
        },
        {
            ...sfc('<v-btn @click="() => router.push(\'/x\')" />'),
            errors: [{ messageId: 'useLink', data: { method: 'push' }, suggestions: [] }]
        },
        {
            ...sfc('<v-btn @click="go" />', 'const go = () => router.push("/x");'),
            errors: [{ messageId: 'useLink', data: { method: 'push' }, suggestions: [] }]
        },
        {
            ...sfc('<v-btn @click="go" />', 'async function go() { await router.push("/x"); }'),
            errors: [{ messageId: 'useLink', data: { method: 'push' }, suggestions: [] }]
        },
        {
            ...sfc('<v-btn @click="go" />', 'const go = () => { return router.replace("/x"); };'),
            errors: [{ messageId: 'useLink', data: { method: 'replace' }, suggestions: [] }]
        }
    ]
});
