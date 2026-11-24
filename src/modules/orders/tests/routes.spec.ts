/**
 * @module
 * Vitest spec asserting each orders route record's declared `meta.access` against a hard-coded
 * table, checked by name via a lookup helper — a route that quietly loses its `meta.access` is
 * indistinguishable from a public one, and nothing else in the suite would say so.
 *
 * Lives with the module because these are facts about THIS domain — held in one table in a
 * platform spec, deleting a domain would break that spec, see `docs/understand/modules.md`. The
 * router spec proves enforcement is *attached*; this proves the declarations are *there*.
 *
 * Asserted against the module's own route records rather than a resolved router, so it needs
 * neither the locale prefix nor the rest of the app.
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

describe('orders route access', () => {
    it.each([
        ['OrdersList', 'auth', undefined, undefined],
        ['SalesOrders', 'auth', 'display', 'Order'],
        ['OrderCreate', 'auth', 'create', 'Order'],
        ['OrderTarget', 'auth', undefined, undefined],
        ['OrderEdit', 'auth', 'update', 'Order'],
        ['HeldAccounts', 'auth', 'read', 'PurchaseHold']
    ])('%s declares access %s, permission %s %s', (name, access, action, subject) => {
        expect(byName(name)).toBeDefined();
        expect(byName(name)?.meta?.access).toBe(access);
        expect(byName(name)?.meta?.can).toEqual(action ? [action, subject] : undefined);
    });

    it('lets only the staff action on orders onto the staff page', () => {
        // `read:Order` would admit a customer, who holds it for their own orders.
        expect(byName('SalesOrders')?.meta).toMatchObject({
            access: 'auth',
            can: ['display', 'Order']
        });
        expect(byName('OrdersList')?.meta?.can).toBeUndefined();
    });

    it('gives each of the two list routes its scope', () => {
        expect(byName('OrdersList')?.props).toEqual({ scope: 'mine' });
        expect(byName('SalesOrders')?.props).toEqual({ scope: 'all' });
    });

    it('declares no route this file does not know about', () => {
        // Catches a new route added without an access decision being made for it.
        expect(routes.map(({ name }) => name).toSorted()).toEqual(
            [
                'OrdersList',
                'SalesOrders',
                'OrderCreate',
                'OrderTarget',
                'OrderEdit',
                'HeldAccounts'
            ].toSorted()
        );
    });
});
