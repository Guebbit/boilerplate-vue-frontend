/**
 * `scripts/eslint/img-dimensions` reports an `<img>` without `width` + `height` and a `<v-img>`
 * without an `aspect-ratio` or both.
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

import { imgDimensions } from '../../../../scripts/eslint/img-dimensions';

/** A `.vue` file with one template. */
const sfc = (template: string) => ({ code: `<template>${template}</template>`, filename: 'a.vue' });

tester.run('img-dimensions', imgDimensions as never, {
    valid: [
        sfc('<img src="a.png" width="10" height="10" />'),
        sfc('<img src="a.png" :width="w" :height="h" />'),
        sfc('<v-img src="a.png" aspect-ratio="1" />'),
        sfc('<v-img src="a.png" :aspect-ratio="r" />'),
        sfc('<v-img src="a.png" width="10" height="10" />'),
        sfc('<VImg src="a.png" aspect-ratio="1" />'),
        sfc('<img v-bind="attrs" />'),
        sfc('<picture />')
    ],
    invalid: [
        { ...sfc('<img src="a.png" />'), errors: [{ messageId: 'imgSize' }] },
        { ...sfc('<img src="a.png" width="10" />'), errors: [{ messageId: 'imgSize' }] },
        { ...sfc('<img src="a.png" height="10" />'), errors: [{ messageId: 'imgSize' }] },
        { ...sfc('<v-img src="a.png" />'), errors: [{ messageId: 'vImgSize' }] },
        { ...sfc('<v-img src="a.png" width="10" />'), errors: [{ messageId: 'vImgSize' }] },
        { ...sfc('<VImg src="a.png" />'), errors: [{ messageId: 'vImgSize' }] }
    ]
});
