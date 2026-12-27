/**
 * @module
 * Turns the entity-translations editor's drafts into the PATCH body the API merges.
 */
import { TranslationOrigin } from './enums.ts';
import type { UpdateEntityTranslationsRequest } from '@types';

/**
 * The editor's draft shape: one entry per open locale, an object of field values to save, or
 * `null` for a tab marked for removal.
 */
export type TranslationDrafts = Record<string, Record<string, string> | null>;

/**
 * Builds the merge-patch body for a save.
 *
 * A blank field goes out as `null`, which the API reads as "clear it": dropping it instead
 * would keep the stored value, so a cleared description would silently come back. A tab opened
 * now and left all blank has nothing to keep or clear, and is not sent: a required field sent
 * blank would have the whole save refused.
 *
 * @param drafts - Every open locale's field values, or `null` for a removed one.
 * @param storedTags - The locales that had a row at the last read.
 * @returns A body for `PATCH /locales/translations/{entityType}/{id}`.
 */
export const toUpdateEntityTranslationsBody = (
    drafts: TranslationDrafts,
    storedTags: readonly string[]
): UpdateEntityTranslationsRequest => {
    const worthSending = Object.entries(drafts).filter(
        ([tag, fields]) =>
            storedTags.includes(tag) || Object.values(fields ?? {}).some((value) => value !== '')
    );
    return Object.fromEntries(
        worthSending.map(([tag, fields]) => [
            tag,
            fields === null
                ? null
                : {
                      fields: Object.fromEntries(
                          Object.entries(fields).map(([name, value]) => [
                              name,
                              value === '' ? null : value
                          ])
                      ),
                      origin: TranslationOrigin.human
                  }
        ])
    );
};
