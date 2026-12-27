/**
 * @module
 * The save body sent for the entity-translations editor: a blank field clears, never drops.
 */
import { describe, expect, it } from 'vitest';
import { toUpdateEntityTranslationsBody } from '../domain';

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
