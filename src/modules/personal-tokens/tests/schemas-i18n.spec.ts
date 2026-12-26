/**
 * @module
 * The mint form's messages follow the active locale: the module's schema and dictionaries agree.
 * The mechanism itself is proven in `tests/cross-cutting/schemas-i18n.spec.ts`.
 */
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { nextTick } from 'vue';
import { loadLocale } from '@/i18n';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { personalTokenCreateSchema } from '../schemas.ts';
import enMessages from '../locales/en.json';
import itMessages from '../locales/it.json';

/** Switches the active locale and waits for the reactivity to settle. */
const setLocale = (locale: string) => loadLocale(locale).then(() => nextTick());

const schema = personalTokenCreateSchema(() => '2099-01-01T00:00:00.000Z');

/** Every message the schema produces for a value, in the active locale. */
const messagesOf = (value: unknown) =>
    schema.safeParse(value).error?.issues.map(({ message }) => message) ?? [];

describe('personal-tokens schema messages', () => {
    beforeAll(() => {
        wireModulesIntoCore();
        return setLocale('en');
    });
    afterEach(() => setLocale('en'));

    it('reads an untouched form as the required messages, in both languages', () => {
        const expected = (messages: typeof enMessages) => [
            messages['personal-tokens-form']['name-required'],
            messages['personal-tokens-form']['permissions-required'],
            messages['personal-tokens-form']['expires-at-required']
        ];
        expect(messagesOf({})).toEqual(expected(enMessages));

        return setLocale('it').then(() => {
            expect(messagesOf({})).toEqual(expected(itMessages));
        });
    });

    it('says why a past or too-far expiry is refused', () => {
        const base = { name: 'a script', permissions: ['read:Account'] };

        expect(messagesOf({ ...base, expiresAt: '2020-01-01T00:00' })).toEqual([
            enMessages['personal-tokens-form']['expires-at-past']
        ]);
        expect(messagesOf({ ...base, expiresAt: '2150-01-01T00:00' })).toEqual([
            enMessages['personal-tokens-form']['expires-at-too-far']
        ]);
    });
});
