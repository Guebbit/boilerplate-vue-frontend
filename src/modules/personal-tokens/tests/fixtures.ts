/**
 * @module
 * The rows and answers this module's specs share.
 */
import type { PersonalToken } from '@types';

/** An active token of the signed-in viewer, never used. */
export const aToken = (overrides: Partial<PersonalToken> = {}): PersonalToken => ({
    id: 't1',
    name: 'My script',
    publicPrefix: 'a1b2c3d4',
    status: 'active',
    permissions: ['read:Account'],
    expiresAt: '2027-01-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    actions: { revoke: true },
    ...overrides
});

/** A list answer holding `items`, with `totalItems` rows behind them. */
export const aTokenPage = (items: PersonalToken[], totalItems = items.length) => ({
    items,
    meta: { page: 1, pageSize: 10, totalItems, totalPages: Math.ceil(totalItems / 10) }
});
