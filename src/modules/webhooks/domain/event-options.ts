/**
 * @module
 * The events field and what may be picked in it: the catalogue's entries, plus "All events" (`*`).
 * What may be picked is read off `actions.subscribe` (the server decides it: the caller holds the
 * event's read rule). No client re-derives the rule.
 */

import type { WebhookEventCatalogEntry } from '@types';

/**
 * One option of the events field: a catalogue entry, or the one for `*`, which the catalogue (real
 * events only) does not hold.
 */
export type EventOption =
    WebhookEventCatalogEntry | { name: '*'; actions: WebhookEventCatalogEntry['actions'] };

/**
 * The options of the events field: `*` first, then the catalogue. `*` may be picked only when every
 * event may be; an empty catalogue (not landed yet) says nothing about that, so it refuses.
 *
 * @param catalogue - the catalogue as this caller sees it
 */
export const eventOptions = (catalogue: readonly WebhookEventCatalogEntry[]): EventOption[] => [
    {
        name: '*',
        actions: {
            subscribe: catalogue.length > 0 && catalogue.every((entry) => entry.actions.subscribe)
        }
    },
    ...catalogue
];

/**
 * What the events field holds after a pick: `*` excludes names, and a name excludes `*`.
 *
 * @param shown - what the field held before the pick
 * @param picked - what the select now emits
 */
export const nextEventChoice = (shown: readonly string[], picked: readonly string[]): string[] => {
    if (!shown.includes('*')) return picked.includes('*') ? ['*'] : [...picked];
    const nameAdded = picked.some((name) => !shown.includes(name));
    return nameAdded ? picked.filter((name) => name !== '*') : [...picked];
};

/**
 * What the form and the pages show of a stored filter: a `*` stored beside names stands alone, as
 * it already covers them.
 *
 * @param stored - the subscription's stored `eventTypes`
 */
export const shownEventTypes = (stored: readonly string[]): string[] =>
    stored.includes('*') ? ['*'] : [...stored];

/**
 * Vuetify `item-props` for the events multiselect: an event the caller may not read is shown but
 * cannot be picked, as GitHub does for a permission an App lacks. Vuetify's list item greys a
 * disabled option and does not say so to a screen reader, hence `aria-disabled`.
 *
 * @param entry - one option, or the bare name of a chosen value that is not among the options (any
 *  event name before the catalogue lands): Vuetify asks about those too
 */
export const eventOptionProps = (
    entry: EventOption | string
): { disabled: boolean; 'aria-disabled': boolean } => {
    const disabled = typeof entry !== 'string' && !entry.actions.subscribe;
    return { disabled, 'aria-disabled': disabled };
};

/**
 * Whether a stored filter names an event the caller may not read (`*` names them all). The server
 * refuses a change of url or events on such a subscription (403 `WEBHOOK_EVENT_READ_REQUIRED`), so
 * the form locks those two fields instead of offering a save that fails.
 *
 * @param stored - the subscription's stored `eventTypes`
 * @param catalogue - the catalogue as this caller sees it
 */
export const isStreamLocked = (
    stored: readonly string[],
    catalogue: readonly WebhookEventCatalogEntry[]
): boolean =>
    catalogue.some(
        (entry) => !entry.actions.subscribe && (stored.includes('*') || stored.includes(entry.name))
    );
