/**
 * @module
 * The entity-translations editor's rules: the save body (a blank field clears, never drops), and
 * what the screen shows after a save that may or may not have been stored.
 */
import { describe, expect, it } from 'vitest';
import { reconcileDrafts, toUpdateEntityTranslationsBody } from '../domain';

describe('toUpdateEntityTranslationsBody', () => {
    it('sends null for a blank field so the stored value is cleared', () => {
        expect(
            toUpdateEntityTranslationsBody({ it: { title: 'Ciao', description: '' } }, ['it'])
        ).toEqual({
            it: { fields: { title: 'Ciao', description: null }, origin: 'human' }
        });
    });

    it('keeps a stored locale whose every field was emptied, as all-null fields', () => {
        expect(
            toUpdateEntityTranslationsBody({ it: { title: '', description: '' } }, ['it'])
        ).toEqual({
            it: { fields: { title: null, description: null }, origin: 'human' }
        });
    });

    it('sends null for a removed locale', () => {
        expect(toUpdateEntityTranslationsBody({ it: null }, ['it'])).toEqual({ it: null });
    });

    it('drops a locale opened now and left all blank', () => {
        expect(
            toUpdateEntityTranslationsBody({ it: { title: 'Ciao' }, es: { title: '' } }, ['it'])
        ).toEqual({ it: { fields: { title: 'Ciao' }, origin: 'human' } });
    });

    it('keeps a locale opened now once one of its fields is filled', () => {
        expect(
            toUpdateEntityTranslationsBody({ es: { title: 'Hola', description: '' } }, [])
        ).toEqual({ es: { fields: { title: 'Hola', description: null }, origin: 'human' } });
    });
});

describe('reconcileDrafts', () => {
    const start = { it: { title: 'Ciao' } };

    it('drops a closed tab once the server has no row', () => {
        const shown = { it: null };
        expect(reconcileDrafts({}, start, [shown], shown)).toEqual({});
    });

    it('keeps a closed tab marked for removal while the server has its row', () => {
        const shown = { it: null };
        expect(reconcileDrafts(start, start, [shown], shown)).toEqual({ it: null });
    });

    it('keeps a new tab left blank', () => {
        const shown = { ...start, fr: { title: '' } };
        expect(reconcileDrafts(start, start, [shown], shown)).toEqual(shown);
    });

    it('takes the server’s row where it holds what is shown, blank being no value', () => {
        const shown = { it: { title: 'Salve ', subtitle: '' } };
        expect(reconcileDrafts({ it: { title: 'Salve' } }, start, [shown], shown)).toEqual({
            it: { title: 'Salve' }
        });
    });

    it('keeps words typed since a press that was stored', () => {
        const sent = { it: { title: 'Salve' } };
        const shown = { it: { title: 'Salve a tutti' } };
        expect(reconcileDrafts(sent, start, [sent], shown)).toEqual(shown);
    });

    it('gives up on a language a colleague added', () => {
        expect(
            reconcileDrafts({ ...start, fr: { title: 'Salut' } }, start, [start], start)
        ).toBeUndefined();
    });

    it('gives up on a sent value the person has since put back', () => {
        const sent = { it: { title: 'Salve' } };
        expect(reconcileDrafts(sent, start, [sent], start)).toBeUndefined();
    });
});
