// requires-module: notes
/**
 * @module
 * `canAccess`: the one access rule the router guard, the nav and the History link share. A pure
 * function of a standing and a route's requirement, so the whole truth table is checked.
 */
import { describe, expect, it } from 'vitest';
import { canAccess } from '@/kernel/route-access';
import type { PermissionAction } from '@/infrastructure/session';

/** A visitor of the given standing, answering rules from the given `"action subject"` list. */
const visitor = (isAuth: boolean, ...rules: string[]) => ({
    isAuth,
    can: (action: PermissionAction, subject: string) => rules.includes(`${action} ${subject}`)
});

/** A signed-out visitor. */
const guest = visitor(false);

/** A signed-in visitor with no rules. */
const customer = visitor(true);

/** A signed-in visitor who may update notes and read translations. */
const editor = visitor(true, 'update Note', 'read Translation');

/** A customer: reads notes, but only their own rows. */
const rowReader = visitor(true, 'read Note');

/** Staff: reads every row, so holds the staff action `display` beside the plain read. */
const rowStaff = visitor(true, 'read Note', 'display Note');

/** A signed-in visitor who may also administer notes. */
const owner = visitor(true, 'update Note', 'read Translation', 'admin Note');

describe('canAccess', () => {
    /*
     * Exhaustive rather than illustrative: it is a pure function of a small standing and one rule,
     * so the whole truth table is cheaper than choosing which rows matter — and the rows nobody
     * thinks to test (a signed-in visitor on a guest-only page) are exactly where an access rule
     * goes wrong.
     */
    it.each([
        ['public', {}, guest, true],
        ['public', {}, customer, true],
        ['public', {}, owner, true],
        ['guest-only', { access: 'guest' }, guest, true],
        ['guest-only', { access: 'guest' }, customer, false],
        ['guest-only', { access: 'guest' }, owner, false],
        ['auth-only', { access: 'auth' }, guest, false],
        ['auth-only', { access: 'auth' }, customer, true],
        ['auth-only', { access: 'auth' }, owner, true],
        /**
         * The permission half. A rule always implies a session: rules are published for a caller
         * the server identified, so a stranger is refused before the ability is consulted.
         */
        ['note-write', { access: 'auth', can: ['update', 'Note'] }, guest, false],
        ['note-write', { access: 'auth', can: ['update', 'Note'] }, customer, false],
        ['note-write', { access: 'auth', can: ['update', 'Note'] }, editor, true],
        ['note-write', { access: 'auth', can: ['update', 'Note'] }, owner, true],
        /**
         * The rule is the whole requirement, and holding a DIFFERENT one is not a partial answer:
         * a visitor who may update notes is still turned away from a screen that needs `admin`.
         */
        ['admin-only', { access: 'auth', can: ['admin', 'Note'] }, editor, false],
        ['admin-only', { access: 'auth', can: ['admin', 'Note'] }, owner, true],
        // The subject counts too: the same action on another subject is a different rule.
        ['translation-read', { access: 'auth', can: ['read', 'Translation'] }, rowReader, false],
        ['translation-read', { access: 'auth', can: ['read', 'Translation'] }, editor, true],
        // A rule with no `access`: still refused for a stranger, on the same reasoning.
        ['rule-only', { can: ['admin', 'Note'] }, guest, false],
        ['rule-only', { can: ['admin', 'Note'] }, owner, true],
        /**
         * `open` is the one exception: a guest passes, and the rule is asked of the signed-in only.
         * So the cart is a guest's, and a signed-in role with no basket is still turned away.
         */
        ['open', { access: 'open' }, guest, true],
        ['open', { access: 'open' }, customer, true],
        ['open-with-rule', { access: 'open', can: ['update', 'Note'] }, guest, true],
        ['open-with-rule', { access: 'open', can: ['update', 'Note'] }, customer, false],
        ['open-with-rule', { access: 'open', can: ['update', 'Note'] }, editor, true],
        /**
         * The staff action: a customer's own-rows `read` opens the plain route and not the
         * `display` one; staff, who hold both, open either.
         */
        ['own-rows', { access: 'auth', can: ['read', 'Note'] }, rowReader, true],
        ['staff-rows', { access: 'auth', can: ['display', 'Note'] }, rowReader, false],
        ['staff-rows', { access: 'auth', can: ['display', 'Note'] }, rowStaff, true],
        ['staff-rows', { access: 'auth', can: ['display', 'Note'] }, guest, false],
        ['staff-rows', { access: 'auth', can: ['display', 'Note'] }, customer, false]
    ] as const)('%s route -> %s', (_label, meta, who, expected) => {
        expect(canAccess(meta, who)).toBe(expected);
    });
});
