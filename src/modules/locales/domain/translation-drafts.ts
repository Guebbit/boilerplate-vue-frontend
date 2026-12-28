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

/** A field as the server keeps it: trimmed, and blank is no value. */
const valueOf = (drafts: TranslationDrafts, tag: string, name: string) =>
    drafts[tag]?.[name]?.trim() || null;

/**
 * The drafts to show after a save that may or may not have been stored, or `undefined` when a row
 * moved under the words on screen. A server value is the person's own, not moved, when it is the
 * one read before, the one shown, or one a press sent while they still have the field changed.
 *
 * @param stored - The drafts as the read after the save built them.
 * @param start - The drafts as the last read that was taken built them.
 * @param attempts - The drafts each press sent, since the server's text last moved.
 * @param shown - The drafts on screen now.
 * @returns A new set of drafts, or `undefined`: keep the screen, and save nothing over it.
 */
export const reconcileDrafts = (
    stored: TranslationDrafts,
    start: TranslationDrafts,
    attempts: readonly TranslationDrafts[],
    shown: TranslationDrafts
): TranslationDrafts | undefined => {
    const all = [stored, start, shown, ...attempts];
    const tags = [...new Set(all.flatMap((drafts) => Object.keys(drafts)))];
    const foreign = tags.some((tag) =>
        [...new Set(all.flatMap((drafts) => Object.keys(drafts[tag] ?? {})))].some((name) => {
            const server = valueOf(stored, tag, name);
            const before = valueOf(start, tag, name);
            const now = valueOf(shown, tag, name);
            if (server === before || server === now) return false;
            return now === before || attempts.every((sent) => valueOf(sent, tag, name) !== server);
        })
    );
    if (foreign) return undefined;

    return Object.fromEntries(
        tags.flatMap((tag): [string, TranslationDrafts[string]][] => {
            const server = stored[tag];
            const now = shown[tag];
            // Closed: still to be removed, if the server has it.
            if (!now) return server ? [[tag, tag in shown ? null : cloneDeep(server)]] : [];
            const asStored =
                server &&
                Object.keys({ ...server, ...now }).every(
                    (name) => valueOf(stored, tag, name) === valueOf(shown, tag, name)
                );
            return [[tag, asStored ? cloneDeep(server) : now]];
        })
    );
};
