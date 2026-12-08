import { describe, expect, it, vi } from 'vitest';
import * as zod from 'zod';
import {
    omitNulls,
    shapeBody,
    toRequestBody,
    uploadThenClear
} from '@/infrastructure/utils/forms.ts';

/**
 * A body with the shape the generator gives a translated record: a map of locale to a nullable
 * strict object whose own fields clear with `null`. Local, because the generic rule under test
 * is the schema's shape, not any one module's body.
 */
const translated = zod.strictObject({
    translations: zod
        .record(
            zod.string(),
            zod.union([
                zod.strictObject({
                    title: zod.string().min(1).optional(),
                    description: zod.string().min(1).nullish()
                }),
                zod.null()
            ])
        )
        .optional()
});

/**
 * A PATCH body with fields that clear: a nullable one, one guarded by a pattern rather than a
 * minimum length, and plain ones. Local, like `translated`, since what is under test is the
 * schema's shape.
 */
const patchSchema = zod.strictObject({
    username: zod.string().min(1).optional(),
    phone: zod.string().min(1).nullish(),
    locale: zod
        .string()
        .regex(/^[a-z]{2}$/)
        .nullish(),
    website: zod.url().nullish()
});

/** A create body: nothing in it clears, so an emptied optional field is simply left out. */
const createSchema = zod.strictObject({
    name: zod.string().min(1),
    description: zod.string().min(1).optional()
});

/** A body whose field accepts the empty string. */
const entrySchema = zod.strictObject({ value: zod.string() });

/** A body with an array field. */
const subscriptionSchema = zod.strictObject({ eventTypes: zod.array(zod.string()).optional() });

describe('shapeBody', () => {
    /** The PATCH body schema the cases clear fields on. */
    const patch = patchSchema;

    it('spells a cleared nullable field as null', () => {
        expect(shapeBody(patch, { phone: '' })).toEqual({ phone: null });
    });

    it("spells a cleared pattern-guarded field as null too (locale refuses `''` by pattern, not minLength)", () => {
        expect(shapeBody(patch, { locale: '' })).toEqual({ locale: null });
    });

    it('omits an emptied field that has no clear spelling (a create has nothing to clear)', () => {
        expect(shapeBody(createSchema, { description: '' })).toEqual({});
    });

    it("keeps `''` where the schema accepts it", () => {
        expect(shapeBody(entrySchema, { value: '' })).toEqual({ value: '' });
    });

    it('never emits undefined keys', () => {
        expect(shapeBody(patch, { phone: undefined, website: 'https://a.test' })).toEqual({
            website: 'https://a.test'
        });
    });

    it('passes a key the schema does not know straight through', () => {
        const file = new Blob(['x']);
        expect(shapeBody(patch, { imageUpload: file }).imageUpload).toBe(file);
    });

    describe('with a baseline (PATCH)', () => {
        it('omits every field equal to the loaded record', () => {
            expect(
                shapeBody(patch, { username: 'ann', phone: '1' }, { username: 'ann', phone: '0' })
            ).toEqual({ phone: '1' });
        });

        it("reads `''`, undefined and null as one value, so an untouched empty is not a clear", () => {
            expect(
                shapeBody(patch, { phone: '', website: undefined }, { phone: null, website: '' })
            ).toEqual({});
        });

        it('sends a clear when the record had a value and the form emptied it', () => {
            expect(shapeBody(patch, { phone: '' }, { phone: '123' })).toEqual({ phone: null });
        });

        it('compares arrays deeply', () => {
            const update = subscriptionSchema;

            expect(
                shapeBody(update, { eventTypes: ['user.erased'] }, { eventTypes: ['user.erased'] })
            ).toEqual({});
            expect(
                shapeBody(
                    update,
                    { eventTypes: ['user.erased', 'user.updated'] },
                    { eventTypes: ['user.erased'] }
                )
            ).toEqual({ eventTypes: ['user.erased', 'user.updated'] });
        });
    });

    describe('nested objects', () => {
        it('keeps a removed locale as null and a nullable child spelled per its own schema', () => {
            expect(
                shapeBody(translated, { translations: { en: { title: 'a' }, it: null } })
            ).toEqual({
                translations: { en: { title: 'a' }, it: null }
            });
        });

        it('diffs a nested object against its own baseline and drops what did not change', () => {
            expect(
                shapeBody(
                    translated,
                    { translations: { en: { title: 'a' }, it: { title: 'b' } } },
                    { translations: { en: { title: 'a' }, it: { title: 'c' } } }
                )
            ).toEqual({ translations: { it: { title: 'b' } } });
        });
    });

    it('produces a body the schema itself accepts', () => {
        const body = shapeBody(patch, { username: 'ann', phone: '', locale: '', website: '' });
        expect(patch.safeParse(body).success).toBe(true);
    });
});

describe('toRequestBody', () => {
    it('loads the named schema and shapes the body against it', () =>
        expect(toRequestBody('UpdateNoteByIdBody', { title: '' })).resolves.toEqual({}));
});

describe('uploadThenClear', () => {
    it('sends one multipart request when there is nothing to clear', async () => {
        const upload = vi.fn(() => Promise.resolve('uploaded'));
        const clear = vi.fn(() => Promise.resolve('cleared'));

        await expect(uploadThenClear({ a: 'x', b: 1 }, upload, clear)).resolves.toBe('uploaded');

        expect(upload).toHaveBeenCalledWith({ a: 'x', b: 1 });
        expect(clear).not.toHaveBeenCalled();
    });

    it('takes the nulls out of the multipart and sends them after, as their own request', async () => {
        const upload = vi.fn(() => Promise.resolve('uploaded'));
        const clear = vi.fn(() => Promise.resolve('cleared'));

        await expect(uploadThenClear({ a: 'x', phone: null }, upload, clear)).resolves.toBe(
            'cleared'
        );

        expect(upload).toHaveBeenCalledWith({ a: 'x' });
        expect(clear).toHaveBeenCalledWith({ phone: null });
    });

    it('does not send the clears when the upload failed, and surfaces that failure', async () => {
        const clear = vi.fn(() => Promise.resolve('cleared'));

        await expect(
            uploadThenClear({ phone: null }, () => Promise.reject(new Error('boom')), clear)
        ).rejects.toThrow('boom');

        expect(clear).not.toHaveBeenCalled();
    });
});

describe('omitNulls', () => {
    it('keeps a non-null value among the given keys', () => {
        expect(omitNulls({ weight: 100, imageUrl: 'x', other: 1 }, ['weight', 'imageUrl'])).toEqual(
            { weight: 100, imageUrl: 'x' }
        );
    });

    it('drops a null value among the given keys', () => {
        expect(omitNulls({ weight: null, imageUrl: 'x' }, ['weight', 'imageUrl'])).toEqual({
            imageUrl: 'x'
        });
    });

    it('ignores a key outside the given list, null or not', () => {
        expect(omitNulls({ weight: 100, other: null }, ['weight'])).toEqual({ weight: 100 });
    });
});
