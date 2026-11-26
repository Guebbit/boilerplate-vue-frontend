/**
 * @module
 * The `localeOverrides` the `locales` module hands `infrastructure/locale-overrides.ts`: the two
 * reads, with the boot timeout passed on, the app named, and the dictionary unwrapped from
 * `messages`. The consumer's own specs register a fake with the same mapping, so this is the one
 * place the real mapping is checked.
 */
import { describe, expect, it, vi } from 'vitest';
import { getLocaleMessages, listLocales } from '@api';
import localesModule from '../module';

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listLocales: vi.fn(),
    getLocaleMessages: vi.fn()
}));

/** The declared source, which a build without this module would not have. */
const source = localesModule.localeOverrides;

describe('locales module — localeOverrides', () => {
    it('passes the boot timeout on to GET /locales and answers its manifest', () => {
        const manifest = { locales: [], default: 'en', fallback: 'en' };
        vi.mocked(listLocales).mockResolvedValue(manifest);

        return source.listLocales(1500).then((answer) => {
            expect(listLocales).toHaveBeenCalledExactlyOnceWith({ timeout: 1500 });
            expect(answer).toBe(manifest);
        });
    });

    it('asks GET /locales/{locale}/messages for the named app and answers its messages', () => {
        vi.mocked(getLocaleMessages).mockResolvedValue({
            locale: 'it',
            revision: 1,
            messages: { greeting: 'Ciao' }
        });

        return source.getLocaleMessages('it', 'demo-fe').then((messages) => {
            expect(getLocaleMessages).toHaveBeenCalledExactlyOnceWith('it', { app: 'demo-fe' });
            expect(messages).toEqual({ greeting: 'Ciao' });
        });
    });
});
