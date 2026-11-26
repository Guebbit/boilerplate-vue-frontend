// requires-module: account, products, users
/**
 * Property-based tests — `src/infrastructure/utils/uploads.ts`, split from
 * `formatters.property.spec.ts` because the accepted types are the generated contract's
 * (`@api/upload-types`), which only the modules that upload a file put there: a build without
 * them has no type to generate from. Same two rules as that file: a fixed seed, and a
 * counterexample becomes an ordinary case.
 */
import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { ACCEPTED_UPLOAD_TYPES } from '@api/upload-types';
import {
    MAX_UPLOAD_BYTES,
    isAcceptedImageType,
    isWithinUploadSizeLimit
} from '@/infrastructure/utils/uploads';
import { asStub } from '../../../support/stub.ts';

/** The seed every property here runs with, so a failure reproduces. */
const RUN = { seed: 20_260_808, endOnFailure: true } as const;

/** A File whose `type` and `size` are the only fields the upload predicates read. */
const makeFile = (type: string, size: number) => asStub<File>({ type, size });

describe('upload predicates', () => {
    it('accepts a type if and only if it is on the shared list', () =>
        fc.assert(
            fc.property(fc.string(), fc.nat(), (type, size) => {
                expect(isAcceptedImageType(makeFile(type, size))).toBe(
                    (ACCEPTED_UPLOAD_TYPES as readonly string[]).includes(type)
                );
            }),
            RUN
        ));

    it('is case-sensitive about the mime type, matching the backend', () =>
        fc.assert(
            fc.property(fc.constantFrom(...ACCEPTED_UPLOAD_TYPES), (type) => {
                /**
                 * Documented rather than assumed: the backend's fileFilter compares verbatim, so
                 * a client-side check that lowercased first would accept files the server then
                 * rejects — a worse experience than rejecting early.
                 */
                expect(isAcceptedImageType(makeFile(type.toUpperCase(), 1))).toBe(false);
            }),
            RUN
        ));

    it('treats the size limit as inclusive, on both sides of the boundary', () =>
        fc.assert(
            fc.property(fc.nat(), (size) => {
                expect(isWithinUploadSizeLimit(makeFile('image/png', size))).toBe(
                    size <= MAX_UPLOAD_BYTES
                );
            }),
            RUN
        ));

    /*
     * The exact boundary — `MAX_UPLOAD_BYTES` and one byte over — is NOT asserted here. It is
     * already an example in `uploads.spec.ts` ("accepts a file of exactly the limit and rejects
     * one byte more"), and restating it was a straight duplicate. The property above covers the
     * whole range; that one pins the single value `fc.nat()` would only reach by luck.
     */
});
