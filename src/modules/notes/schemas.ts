/**
 * @module
 * In any module: Zod schemas validate a form, with i18n-thunked messages resolved at parse time.
 * Bounds come from the generated contract schemas, never restated.
 * Here: one schema for create and edit, because the status is not a form field; the cover is
 * picked on the edit form only.
 * @see docs/understand/request-flow.md
 */
import { z } from 'zod';
import { translate } from '@/i18n';
import { imageUploadSchema } from '@/infrastructure/utils/uploads.ts';
import { createNoteBodyBodyMax, createNoteBodyTitleMax } from '@api/schemas';

/**
 * A title: required, and no longer than the contract allows.
 */
const noteTitleSchema = z
    .string({ error: () => translate('note-form.title-required') })
    .min(1, { error: () => translate('note-form.title-required') })
    .max(createNoteBodyTitleMax, { error: () => translate('note-form.title-too-long') });

/**
 * A body: required, and no longer than the contract allows. A deployment may set a lower ceiling,
 * which only the server knows; its 422 reaches the field through `applyServerErrors`.
 */
const noteBodySchema = z
    .string({ error: () => translate('note-form.body-required') })
    .min(1, { error: () => translate('note-form.body-required') })
    .max(createNoteBodyBodyMax, { error: () => translate('note-form.body-too-long') });

/**
 * Creating or editing a note: a title and a body. A new note is always a draft, and the
 * status moves through its own door, so the one form has no status field.
 */
export const noteFormSchema = z.object({
    title: noteTitleSchema,
    body: noteBodySchema,
    imageUpload: imageUploadSchema
});
