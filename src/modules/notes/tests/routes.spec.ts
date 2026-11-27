/**
 * @module
 * Pins what every note route declares, checked by name against the module's own route records
 * rather than a resolved router. A route that quietly loses `meta.access` is indistinguishable
 * from a public one, so each expected value is written out, not derived. The one public route is
 * the other half of the point: reading a published note needs no account.
 */
import { describe, expect, it } from 'vitest';
import type { RouteRecordRaw } from 'vue-router';
import routes from '../routes';

/**
 * Looks up a route record by its name.
 *
 * @param name - The route's `name`.
 * @returns The matching record, or `undefined` if none declares that name.
 */
const byName = (name: string): RouteRecordRaw | undefined =>
    routes.find((route) => route.name === name);

describe('note route access', () => {
    it.each([
        ['NotesList', 'read'],
        ['NoteCreate', 'create'],
        ['NoteTarget', 'read'],
        ['NoteEdit', 'update']
    ])('%s needs a session and the %s permission on Note', (name, action) => {
        expect(byName(name)?.meta?.access).toBe('auth');
        expect(byName(name)?.meta?.can).toEqual([action, 'Note']);
    });

    it('serves the published note publicly', () => {
        const route = byName('NotePublished');

        expect(route).toBeDefined();
        /**
         * `not.toHaveProperty` rather than reading `.access`: the route table `satisfies`
         * `RouteRecordRaw[]`, so a key it does not declare is not readable. Absence is the assertion.
         */
        expect(route?.meta).not.toHaveProperty('access');
        expect(route?.meta).not.toHaveProperty('can');
    });

    it('fetches nothing in a route guard: each view loads its own record', () => {
        /**
         * `in` rather than reading `.beforeEnter`: the table `satisfies` `RouteRecordRaw[]`, so a key it
         * does not declare is not readable. Absence is the assertion.
         */
        expect(routes.filter((route) => 'beforeEnter' in route)).toEqual([]);
    });

    it('declares create before :id, so the word is never read as an id', () => {
        const paths = routes.map(({ path }) => path);

        expect(paths.indexOf('notes/create')).toBeLessThan(paths.indexOf('notes/:id'));
    });

    it('declares no route this file does not know about', () => {
        expect(routes.map(({ name }) => name).toSorted()).toEqual(
            ['NotesList', 'NoteCreate', 'NotePublished', 'NoteTarget', 'NoteEdit'].toSorted()
        );
    });
});
