/**
 * @module
 * Turns the entity-translations editor's drafts into the PATCH body the API merges, and keeps
 * what was typed while that PATCH travelled.
 */
import { cloneDeep, isEqual } from 'lodash-es';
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

/**
 * The drafts to show once a save has landed: the server's text wherever nothing changed since the
 * press, the person's words and tabs wherever something did.
 *
 * @param stored - The drafts as the read after the save built them.
 * @param sent - The drafts as they were at the press.
 * @param shown - The drafts on screen now.
 * @returns A new set of drafts; a tab closed since the press stays marked for removal.
 */
export const keepTypedSince = (
    stored: TranslationDrafts,
    sent: TranslationDrafts,
    shown: TranslationDrafts
): TranslationDrafts => {
    const tags = new Set(Object.keys({ ...stored, ...sent, ...shown }));
    return Object.fromEntries(
        [...tags].flatMap((tag): [string, TranslationDrafts[string]][] => {
            const server = stored[tag];
            const then = sent[tag];
            const now = shown[tag];
            // Untouched since the press: what the server holds, or no tab when it holds none.
            if (isEqual(now, then)) return server ? [[tag, cloneDeep(server)]] : [];
            // Closed since: still to be removed, if the server has it.
            if (!now) return server ? [[tag, null]] : [];
            // Opened or reopened since: all of it is the person's.
            if (!then) return [[tag, now]];
            const typed = Object.entries(now).filter(([name, value]) => value !== then[name]);
            return [[tag, { ...server, ...Object.fromEntries(typed) }]];
        })
    );
};
