/**
 * @module
 * The note form schema: what the create and the edit form refuse, with the bounds read from the
 * generated contract rather than restated. The status is not a form field: it has its own door.
 */
import { describe, expect, it } from 'vitest';
import { noteFormSchema } from '../schemas';
import { createNoteBodyBodyMax, createNoteBodyTitleMax } from '@api/schemas';

/** The fields a valid submission carries. */
const VALID = { title: 'A title', body: 'A body' };

describe('noteFormSchema', () => {
    it('ignores a status: the form does not carry one', () => {
        expect(noteFormSchema.parse({ ...VALID, status: 'published' })).toEqual(VALID);
    });

    it('accepts a title and a body', () => {
        expect(noteFormSchema.safeParse(VALID).success).toBe(true);
    });

    it.each(['title', 'body'])('refuses an empty %s', (field) => {
        expect(noteFormSchema.safeParse({ ...VALID, [field]: '' }).success).toBe(false);
    });

    it('accepts a title exactly at the contract’s ceiling and refuses one over it', () => {
        const atCeiling = { ...VALID, title: 'x'.repeat(createNoteBodyTitleMax) };
        const over = { ...VALID, title: 'x'.repeat(createNoteBodyTitleMax + 1) };

        expect(noteFormSchema.safeParse(atCeiling).success).toBe(true);
        expect(noteFormSchema.safeParse(over).success).toBe(false);
    });

    it('accepts a body exactly at the contract’s ceiling and refuses one over it', () => {
        const atCeiling = { ...VALID, body: 'x'.repeat(createNoteBodyBodyMax) };
        const over = { ...VALID, body: 'x'.repeat(createNoteBodyBodyMax + 1) };

        expect(noteFormSchema.safeParse(atCeiling).success).toBe(true);
        expect(noteFormSchema.safeParse(over).success).toBe(false);
    });
});
