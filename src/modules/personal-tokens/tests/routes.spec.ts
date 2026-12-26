/**
 * @module
 * Pins the `meta.access`/`meta.can` every personal-tokens route declares, checked by name against
 * the module's own route records. A route that quietly loses `meta.access` is indistinguishable
 * from a public one, which is why each expected value is written out.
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

describe('personal-tokens route access', () => {
    it.each([
        ['PersonalTokensList', 'account/personal-tokens', 'read'],
        ['PersonalTokenCreate', 'account/personal-tokens/create', 'create'],
        ['PersonalTokensAll', 'personal-tokens', 'readAll']
    ])('%s is at %s, for a session with %s:PersonalToken', (name, path, action) => {
        expect(byName(name)?.path).toBe(path);
        expect(byName(name)?.meta?.access).toBe('auth');
        expect(byName(name)?.meta?.can).toEqual([action, 'PersonalToken']);
    });

    it('declares no route this file does not know about', () => {
        // Catches a new route added without an access decision being made for it.
        expect(routes.map(({ name }) => name).toSorted()).toEqual(
            ['PersonalTokenCreate', 'PersonalTokensAll', 'PersonalTokensList'].toSorted()
        );
    });
});
