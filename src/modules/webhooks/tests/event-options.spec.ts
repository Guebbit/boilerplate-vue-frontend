/**
 * @module
 * The answers the forms and pages take from the event catalogue: the options with "All events"
 * first, what a pick turns the choice into, what a stored filter shows, which options are
 * pickable, and whether a stored filter locks the url and events fields.
 */
import { describe, expect, it } from 'vitest';
import type { WebhookEventCatalogEntry } from '@types';
import {
    eventOptionProps,
    eventOptions,
    isStreamLocked,
    nextEventChoice,
    shownEventTypes
} from '../domain/event-options.ts';

/** A catalogue as a manager sees it: notes readable, accounts not. */
const CATALOGUE: WebhookEventCatalogEntry[] = [
    { name: 'note.published', actions: { subscribe: true } },
    { name: 'user.updated', actions: { subscribe: false } }
];

/** A catalogue with every event readable. */
const ALL_ALLOWED = CATALOGUE.map((entry) => ({ ...entry, actions: { subscribe: true } }));

describe('eventOptions', () => {
    it('puts all events first and leaves the catalogue as it is', () => {
        expect(eventOptions(ALL_ALLOWED)).toEqual([
            { name: '*', actions: { subscribe: true } },
            ...ALL_ALLOWED
        ]);
    });

    it('disables all events when one event may not be read', () => {
        expect(eventOptions(CATALOGUE)[0]?.actions.subscribe).toBe(false);
    });

    it('disables all events while the catalogue is empty', () => {
        expect(eventOptions([])).toEqual([{ name: '*', actions: { subscribe: false } }]);
    });
});

describe('nextEventChoice', () => {
    it('all events replaces the names chosen before', () => {
        expect(nextEventChoice(['note.published'], ['note.published', '*'])).toEqual(['*']);
    });

    it('a name replaces all events', () => {
        expect(nextEventChoice(['*'], ['*', 'note.published'])).toEqual(['note.published']);
    });

    it('names add up and go away as picked', () => {
        expect(nextEventChoice(['note.published'], ['note.published', 'user.updated'])).toEqual([
            'note.published',
            'user.updated'
        ]);
        expect(nextEventChoice(['note.published', 'user.updated'], ['user.updated'])).toEqual([
            'user.updated'
        ]);
        expect(nextEventChoice(['*'], [])).toEqual([]);
    });
});

describe('shownEventTypes', () => {
    it('shows only all events when it is stored beside names', () => {
        expect(shownEventTypes(['note.published', '*'])).toEqual(['*']);
        expect(shownEventTypes(['note.published'])).toEqual(['note.published']);
    });
});

describe('eventOptionProps', () => {
    it('disables the options the caller may not subscribe to', () => {
        expect(CATALOGUE.map((entry) => eventOptionProps(entry).disabled)).toEqual([false, true]);
    });

    it('answers a chosen value that is not among the options, which arrives as its name', () => {
        expect(eventOptionProps('note.published')).toEqual({
            disabled: false,
            'aria-disabled': false
        });
    });
});

describe('isStreamLocked', () => {
    it('locks a filter naming an event the caller may not read', () => {
        expect(isStreamLocked(['note.published', 'user.updated'], CATALOGUE)).toBe(true);
    });

    it('locks `*`, which names every event', () => {
        expect(isStreamLocked(['*'], CATALOGUE)).toBe(true);
    });

    it('leaves a filter of readable events open', () => {
        expect(isStreamLocked(['note.published'], CATALOGUE)).toBe(false);
    });

    it('leaves `*` open for a caller who may read every event', () => {
        const all = CATALOGUE.map((entry) => ({ ...entry, actions: { subscribe: true } }));

        expect(isStreamLocked(['*'], all)).toBe(false);
    });

    it('does not lock before the catalogue has loaded', () => {
        expect(isStreamLocked(['*'], [])).toBe(false);
    });
});
