/**
 * @module
 * `auditTargetLocation` — which audit targets link to a page: the types with a detail route, in a
 * build that ships the route, and nothing else.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { registerAuditTargets } from '@/kernel/record-routes.ts';
import { auditTargetLocation, shortTargetId } from '../audit-target.ts';

/** A router that knows exactly the route names it is given. */
const routerWith = (...names: string[]) => ({ hasRoute: (name: string) => names.includes(name) });

describe('auditTargetLocation', () => {
    // What the owning modules declare; their own specs prove each declaration.
    beforeEach(() => {
        registerAuditTargets({
            order: 'OrderTarget',
            user: 'UserTarget',
            product: 'ProductTarget',
            webhook_subscription: 'WebhookTarget'
        });
    });

    it.each([
        ['order', 'OrderTarget'],
        ['user', 'UserTarget'],
        ['product', 'ProductTarget'],
        ['webhook_subscription', 'WebhookTarget']
    ])('links a %s to %s with its id', (targetType, name) => {
        expect(auditTargetLocation(routerWith(name), targetType, 'abc')).toEqual({
            name,
            params: { id: 'abc' }
        });
    });

    it('has nowhere to go for a type without a page', () => {
        expect(auditTargetLocation(routerWith('OrderTarget'), 'api_key', 'k1')).toBeUndefined();
    });

    it('has nowhere to go for a type no enabled module declared a page for', () => {
        registerAuditTargets({});

        expect(auditTargetLocation(routerWith('OrderTarget'), 'order', 'o1')).toBeUndefined();
    });

    it('has nowhere to go when this build ships no such route', () => {
        expect(auditTargetLocation(routerWith(), 'order', 'o1')).toBeUndefined();
    });

    it('has nowhere to go for a row without a target', () => {
        expect(auditTargetLocation(routerWith('OrderTarget'))).toBeUndefined();
        expect(auditTargetLocation(routerWith('OrderTarget'), 'order')).toBeUndefined();
    });
});

describe('shortTargetId', () => {
    it('shows a record id by its last eight, the ref used elsewhere', () => {
        expect(shortTargetId('6adc83737c230dfde46df72f')).toBe('e46df72f');
    });

    it('shows a language tag whole, and a digest by its first eight, as the log lines start', () => {
        expect(shortTargetId('es')).toBe('es');
        expect(shortTargetId('a'.repeat(32) + 'b'.repeat(32))).toBe('aaaaaaaa');
    });
});
