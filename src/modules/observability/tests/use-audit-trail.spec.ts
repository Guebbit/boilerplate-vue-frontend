/**
 * @module
 * Unit tests for `useAuditTrail` — the fetcher `AdminAuditTab.vue` drives for all three audit
 * surfaces. What is worth pinning: which contract call each `endpoint` reaches, that `target` is
 * merged into every `tenant` request and never sent to `platform` (whose contract declares no such
 * filter), that the envelope splits into rows/total/pages rather than tracked state that could
 * disagree, and that a dead endpoint degrades to `error` instead of rejecting.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listObservabilityAuditEntries, listAuditEntries } from '@api';
import type { AuditEntryItem } from '@api';
import * as schemas from '@api/schemas';
import { useAuditTrail } from '../composables/use-audit-trail.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

/** A page's worth of meta, as `PaginationMeta` declares it. */
const meta = () => ({
    page: 1,
    pageSize: 50,
    totalItems: 1,
    totalPages: 1
});

/** One platform-trail row; the platform trail answers the same `AuditEntryItem` as the tenant one. */
const EVENT_ITEM: AuditEntryItem = {
    actorUserId: 'ada@example.com',
    actorRole: 'admin',
    actorScope: 'tenant',
    action: 'user.login',
    outcome: 'success',
    timestamp: '2026-01-01T00:00:00.000Z',
    level: 'info'
};

/** One tenant-trail row exactly as `AuditEntryItem` declares it. */
const ENTRY_ITEM: AuditEntryItem = {
    actorUserId: 'ada@example.com',
    actorRole: 'admin',
    actorScope: 'tenant',
    action: 'order.created',
    outcome: 'success',
    targetType: 'Order',
    targetId: 'o1',
    timestamp: '2026-01-01T00:00:00.000Z',
    level: 'info'
};

vi.mock('@api', () => ({
    listObservabilityAuditEntries: vi.fn(() =>
        Promise.resolve(
            contractResponse(schemas.ListObservabilityAuditEntriesResponse, {
                items: [EVENT_ITEM],
                meta: meta()
            })
        )
    ),
    listAuditEntries: vi.fn(() =>
        Promise.resolve(
            contractResponse(schemas.ListAuditEntriesResponse, {
                items: [ENTRY_ITEM],
                meta: meta()
            })
        )
    )
}));

/** Builds the reject envelope the API sends for a failed call. */
const apiFailure = (status: number, message: string) =>
    aProblem(status, [{ code: 'STUB_ERROR', message }]);

beforeEach(() => vi.clearAllMocks());

describe('useAuditTrail — platform endpoint', () => {
    it('reads GET /observability/audit and splits the envelope', () => {
        const { entries, total, pages, fetchPage } = useAuditTrail('platform');

        return fetchPage().then(() => {
            expect(listObservabilityAuditEntries).toHaveBeenCalledTimes(1);
            expect(listAuditEntries).not.toHaveBeenCalled();
            expect(entries.value).toEqual([EVENT_ITEM]);
            expect(total.value).toBe(1);
            expect(pages.value).toBe(1);
        });
    });

    it('never sends target — the contract declares no such filter', () => {
        const { fetchPage } = useAuditTrail('platform');

        return fetchPage({ target: 'some-user-id' }).then(() => {
            expect(listObservabilityAuditEntries).toHaveBeenCalledWith(
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vitest types `expect.anything()` as `any`, since it is a placeholder matcher usable against anything
                expect.not.objectContaining({ target: expect.anything() })
            );
        });
    });

    it('never sends credential — the operator feed does not filter by key', () => {
        const { fetchPage } = useAuditTrail('platform');

        return fetchPage({ credential: 'sk_a1b2c3d4' }).then(() => {
            expect(listObservabilityAuditEntries).toHaveBeenCalledWith(
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vitest types `expect.anything()` as `any`, since it is a placeholder matcher usable against anything
                expect.not.objectContaining({ credential: expect.anything() })
            );
        });
    });

    it('sends every filter through under its contract name', () =>
        useAuditTrail('platform')
            .fetchPage({
                actor: 'ada@example.com',
                action: 'user.login',
                outcome: 'failure',
                since: '2026-01-01T00:00:00.000Z',
                until: '2026-02-01T00:00:00.000Z',
                page: 3,
                pageSize: 25
            })
            .then(() => {
                expect(listObservabilityAuditEntries).toHaveBeenCalledWith({
                    actor: 'ada@example.com',
                    action: 'user.login',
                    outcome: 'failure',
                    since: '2026-01-01T00:00:00.000Z',
                    until: '2026-02-01T00:00:00.000Z',
                    page: 3,
                    pageSize: 25
                });
            }));

    it('converts a datetime-local `since` (no timezone) into a real ISO instant', () =>
        /**
         * What a `<input type="datetime-local">` actually yields — no `Z`, no offset — which the
         * contract's `since` schema rejects outright.
         */
        useAuditTrail('platform')
            .fetchPage({ since: '2026-09-24T10:00' })
            .then(() => {
                expect(listObservabilityAuditEntries).toHaveBeenCalledWith(
                    expect.objectContaining({
                        since: new Date('2026-09-24T10:00').toISOString()
                    })
                );
            }));

    it.each(['platform', 'tenant'] as const)(
        'converts a datetime-local `until` into a real ISO instant on the %s trail',
        (endpoint) =>
            useAuditTrail(endpoint)
                .fetchPage({ until: '2026-09-24T10:00' })
                .then(() => {
                    const call =
                        endpoint === 'platform' ? listObservabilityAuditEntries : listAuditEntries;
                    expect(call).toHaveBeenCalledWith(
                        expect.objectContaining({
                            until: new Date('2026-09-24T10:00').toISOString()
                        })
                    );
                })
    );

    it('falls back to an empty page when the call fails', () => {
        vi.mocked(listObservabilityAuditEntries).mockRejectedValueOnce(
            apiFailure(500, 'Audit store unavailable')
        );
        const { entries, total, pages, error, fetchPage } = useAuditTrail('platform');

        return fetchPage().then(() => {
            expect(entries.value).toEqual([]);
            expect(total.value).toBe(0);
            expect(pages.value).toBe(0);
            expect(error.value).toBe('Audit store unavailable');
        });
    });
});

describe('useAuditTrail — tenant endpoint', () => {
    it('reads GET /audit and splits the envelope', () => {
        const { entries, total, pages, fetchPage } = useAuditTrail('tenant');

        return fetchPage().then(() => {
            expect(listAuditEntries).toHaveBeenCalledTimes(1);
            expect(listObservabilityAuditEntries).not.toHaveBeenCalled();
            expect(entries.value).toEqual([ENTRY_ITEM]);
            expect(total.value).toBe(1);
            expect(pages.value).toBe(1);
        });
    });

    it("sends the target filter, for one record's history", () => {
        const { fetchPage } = useAuditTrail('tenant');

        return fetchPage({ target: 'o1', actor: 'ada@example.com' }).then(() => {
            expect(listAuditEntries).toHaveBeenCalledWith(
                expect.objectContaining({ target: 'o1', actor: 'ada@example.com' })
            );
        });
    });

    it('asks for the whole tenant trail when no target is set, an emptied one included', () => {
        const { fetchPage } = useAuditTrail('tenant');

        return fetchPage({ target: '' }).then(() => {
            expect(listAuditEntries).toHaveBeenCalledWith(
                expect.objectContaining({ target: undefined })
            );
        });
    });

    it('sends the key a trail is filtered to, and drops an emptied one', () => {
        const { fetchPage } = useAuditTrail('tenant');

        return fetchPage({ credential: 'sk_a1b2c3d4' })
            .then(() => {
                expect(listAuditEntries).toHaveBeenLastCalledWith(
                    expect.objectContaining({ credential: 'sk_a1b2c3d4' })
                );
                return fetchPage({ credential: '' });
            })
            .then(() => {
                expect(listAuditEntries).toHaveBeenLastCalledWith(
                    expect.objectContaining({ credential: undefined })
                );
            });
    });
});
