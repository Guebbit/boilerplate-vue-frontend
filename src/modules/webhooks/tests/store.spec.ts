/**
 * @module
 * Unit tests for the webhooks store, mocking `orvalMutator` directly and inspecting the raw
 * requests sent by the store's actions — same shape as the users/products stores' tests.
 *
 * The tests with no equivalent anywhere else: `createSubscription` and `createSecret` both
 * receive a plaintext secret, and neither may leave it parked in
 * this store's cached state. See `store.ts`'s module docblock for why.
 *
 * Each `it` RETURNS its chain rather than awaiting — vitest fails a test whose returned promise
 * rejects, so the assertions inside a `.then` are as binding as awaited ones. See
 * `docs/build/unit-testing.md`.
 */
import { asStub } from '../../../../tests/support/stub';
import type { ZodType } from 'zod';
import type { WebhookEventFilter } from '@types';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { effectScope, nextTick, ref } from 'vue';
import { flushPromises } from '@vue/test-utils';

import { useWebhooksStore } from '../store';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { orvalMutator } from '@/infrastructure/http';
import { queryClient } from '@/infrastructure/query-client.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { keyedWriteCases } from '../../../../tests/support/unit/keyed-write-cases.ts';

import * as schemas from '@api/schemas';
import type { Problem } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { ERROR_CODES } from '@api/error-codes';

wireModulesIntoCore();

/** A subscription, the shape the mocked API returns. */
const SUBSCRIPTION = {
    id: 'sub1',
    url: 'https://example.com/hook',
    eventTypes: ['note.published'] as WebhookEventFilter[],
    enabled: true,
    consecutiveFailures: 0,
    secretIds: ['sec1'],
    retiringSecrets: [],
    actions: {
        update: true,
        delete: true,
        enable: false,
        disable: true,
        createSecret: true,
        deleteSecret: false,
        readSecret: false
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
};

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                /**
                 * Every DELETE answers empty (204), the secret-removal one included; every
                 * other call answers the full record.
                 */
                config.method?.toUpperCase() === 'DELETE' ? undefined : SUBSCRIPTION
            )
        )
    )
}));

/**
 * The config handed to `orvalMutator` on its most recent call.
 */
const lastRequest = () => {
    const call = vi.mocked(orvalMutator).mock.calls.at(-1);
    if (!call) throw new Error('orvalMutator was never called');
    return call[0] as { url: string; method: string; data?: unknown; params?: unknown };
};

/**
 * How many times the subscription's own record was read.
 */
const subscriptionReads = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(
            ([config]) =>
                (config as { url: string }).url === `/webhooks/subscriptions/${SUBSCRIPTION.id}`
        ).length;

/**
 * The JSON body of the most recent request.
 */
const lastBody = (schema: ZodType) => contractRequest(schema, lastRequest().data);

/**
 * The query parameters of the most recent request.
 */
const lastParameters = () => asStub<{ params: Record<string, unknown> }>(lastRequest()).params;

/**
 * Makes the transport answer with a paginated envelope of the given items for this test.
 */
const respondWithItems = (items: unknown[]) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) =>
        Promise.resolve(
            parseOrvalFixture(config.method, config.url, {
                items,
                meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
            })
        )
    );

/**
 * Makes the transport answer one call with `data`, verbatim — for responses
 * `parseOrvalFixture`'s single-record helper cannot express, namely the
 * secret-carrying create/rotate envelopes (`secret`/`newSecret` are not part of the schema the
 * plain record fixture validates against, since the real contract only declares them on the
 * create/update response schemas specifically).
 */
const respondOnceWith = (data: unknown) =>
    vi
        .mocked(orvalMutator)
        .mockImplementationOnce((config: { url?: string; method?: string }) =>
            Promise.resolve(parseOrvalFixture(config.method, config.url, data))
        );

/**
 * Every answer the query cache holds, as one text. Waited on, not flushed: an entry with no keep
 * time leaves by a `setTimeout` of 0, later than `flushPromises` resolves.
 */
const cachedAnswers = () =>
    JSON.stringify(
        queryClient
            .getQueryCache()
            .getAll()
            .map((query) => query.state.data)
    );

/** The answer of the secret reading's route, checked against the contract. */
const reading = (secretId: string, secret: string) =>
    parseOrvalFixture('GET', `/webhooks/subscriptions/sub1/secrets/${secretId}`, {
        id: secretId,
        secret
    });

/**
 * Drains microtasks AND one macrotask turn (`flushPromises`), then lets Vue flush.
 *
 * `watchSubscription` fires its backfill with `void`, so a test has no promise to chain onto and
 * has to wait the fetch out instead. `nextTick` alone is not enough — the cache write happens
 * behind the query layer, several turns past the request itself.
 */
const flush = () => flushPromises().then(() => nextTick());

describe('useWebhooksStore', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
        // One case's entries must not be read by the next one's cache checks.
        queryClient.clear();
    });

    describe('createSubscription', () => {
        keyedWriteCases(() =>
            useWebhooksStore().createSubscription({
                url: SUBSCRIPTION.url,
                eventTypes: SUBSCRIPTION.eventTypes
            })
        );

        it('posts to /webhooks/subscriptions', () =>
            useWebhooksStore()
                .createSubscription({
                    url: 'https://example.com/hook',
                    eventTypes: ['note.published']
                })
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions',
                        method: 'POST'
                    });
                    expect(lastBody(schemas.CreateWebhookSubscriptionBody)).toMatchObject({
                        url: 'https://example.com/hook',
                        eventTypes: ['note.published']
                    });
                }));

        it('returns the plaintext secret to the caller', () => {
            respondOnceWith({ ...SUBSCRIPTION, secret: 'whsec_abc123' });

            return useWebhooksStore()
                .createSubscription({ url: SUBSCRIPTION.url, eventTypes: SUBSCRIPTION.eventTypes })
                .then((created) => {
                    expect(created?.secret).toBe('whsec_abc123');
                });
        });

        it('never parks the plaintext secret in store state', () => {
            respondOnceWith({ ...SUBSCRIPTION, secret: 'whsec_abc123' });

            return useWebhooksStore()
                .createSubscription({ url: SUBSCRIPTION.url, eventTypes: SUBSCRIPTION.eventTypes })
                .then(() => {
                    const store = useWebhooksStore();
                    expect(JSON.stringify(store.subscriptions)).not.toContain('whsec_abc123');
                    expect(store.subscriptions[SUBSCRIPTION.id]).not.toHaveProperty('secret');
                });
        });

        it('still caches the subscription itself, secret aside', () => {
            respondOnceWith({ ...SUBSCRIPTION, secret: 'whsec_abc123' });

            return useWebhooksStore()
                .createSubscription({ url: SUBSCRIPTION.url, eventTypes: SUBSCRIPTION.eventTypes })
                .then(() => {
                    const store = useWebhooksStore();
                    expect(store.subscriptions[SUBSCRIPTION.id]).toMatchObject({
                        id: SUBSCRIPTION.id,
                        url: SUBSCRIPTION.url
                    });
                });
        });
    });

    describe('createSecret', () => {
        it('posts to the secrets collection', () =>
            useWebhooksStore()
                .createSecret('sub1')
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions/sub1/secrets',
                        method: 'POST'
                    });
                }));

        it('returns the plaintext newSecret to the caller', () => {
            respondOnceWith({ ...SUBSCRIPTION, newSecret: 'whsec_def456' });

            return useWebhooksStore()
                .createSecret('sub1')
                .then((updated) => {
                    expect(updated?.newSecret).toBe('whsec_def456');
                });
        });

        it("is not joined by the next person's call: each gets its own secret", () => {
            const heldForA = Promise.withResolvers<unknown>();
            vi.mocked(orvalMutator).mockImplementationOnce(() => heldForA.promise);
            const store = useWebhooksStore();
            useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'a@x.y' }));
            const asA = store.createSecret('sub1');
            respondOnceWith({ ...SUBSCRIPTION, newSecret: 'whsec_of_b' });
            useSessionStore().setViewer(asStub<SessionViewer>({ id: 'b', email: 'b@x.y' }));

            return store
                .createSecret('sub1')
                .then((forB) => {
                    expect(forB?.newSecret).toBe('whsec_of_b');
                    expect(
                        vi
                            .mocked(orvalMutator)
                            .mock.calls.filter(([config]) => config.method === 'POST')
                    ).toHaveLength(2);
                    heldForA.resolve(
                        parseOrvalFixture('POST', '/webhooks/subscriptions/sub1/secrets', {
                            ...SUBSCRIPTION,
                            newSecret: 'whsec_of_a'
                        })
                    );
                    return asA;
                })
                .then((forA) => {
                    expect(forA?.newSecret).toBe('whsec_of_a');
                    expect(store.writingSubscription).toBe(false);
                });
        });

        it('keeps a rotated secret out of the query cache', () => {
            respondOnceWith({ ...SUBSCRIPTION, newSecret: 'whsec_def456' });

            return useWebhooksStore()
                .createSecret('sub1')
                .then((updated) => {
                    expect(updated?.newSecret).toBe('whsec_def456');
                    return vi.waitFor(() => expect(cachedAnswers()).not.toContain('whsec_def456'));
                });
        });

        it('never parks the plaintext newSecret in store state', () => {
            respondOnceWith({ ...SUBSCRIPTION, newSecret: 'whsec_def456' });

            return useWebhooksStore()
                .createSecret('sub1')
                .then(() => {
                    const store = useWebhooksStore();
                    expect(JSON.stringify(store.subscriptions)).not.toContain('whsec_def456');
                    expect(store.subscriptions.sub1).not.toHaveProperty('newSecret');
                    expect(store.subscriptions.sub1).not.toHaveProperty('secret');
                });
        });
    });

    describe('readSecret', () => {
        it('hands a read secret back and keeps it nowhere', () => {
            const store = useWebhooksStore();
            store.addSubscriptionRecord({ ...SUBSCRIPTION });
            respondOnceWith({ id: 'sec1', secret: 'whsec_read1' });

            return store
                .readSecret('sub1', 'sec1')
                .then((answer) => {
                    expect(answer?.secret).toBe('whsec_read1');
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions/sub1/secrets/sec1',
                        method: 'GET'
                    });
                    return vi.waitFor(() => expect(cachedAnswers()).not.toContain('whsec_read1'));
                })
                .then(() => {
                    expect(JSON.stringify(store.subscriptions)).not.toContain('whsec_read1');
                    expect(store.subscriptions.sub1).toEqual(SUBSCRIPTION);
                });
        });

        it('gives two readings at once each their own secret', () => {
            const held = Promise.withResolvers<unknown>();
            vi.mocked(orvalMutator).mockImplementationOnce(() => held.promise);
            const store = useWebhooksStore();
            const first = store.readSecret('sub1', 'sec1');
            respondOnceWith({ id: 'sec2', secret: 'whsec_two' });

            return store
                .readSecret('sub1', 'sec2')
                .then((second) => {
                    expect(second?.secret).toBe('whsec_two');
                    held.resolve(reading('sec1', 'whsec_one'));
                    return first;
                })
                .then((answer) => {
                    expect(answer?.secret).toBe('whsec_one');
                    return nextTick();
                })
                .then(() => {
                    expect(store.writingSubscription).toBe(false);
                });
        });
    });

    describe('removeSecret', () => {
        it('deletes through the secret sub-resource route, its own action route', () =>
            useWebhooksStore()
                .removeSecret('sub1', 'sec1')
                .then(() => {
                    expect(vi.mocked(orvalMutator).mock.calls.at(-2)?.[0]).toMatchObject({
                        url: '/webhooks/subscriptions/sub1/secrets/sec1',
                        method: 'DELETE'
                    });
                }));

        it('reads the subscription again, since the delete answers no body', () =>
            useWebhooksStore()
                .removeSecret('sub1', 'sec1')
                .then((updated) => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions/sub1',
                        method: 'GET'
                    });
                    expect(updated).toMatchObject({ id: 'sub1' });
                }));
    });

    describe('updateSubscription', () => {
        it('patches ordinary fields', () =>
            useWebhooksStore()
                .updateSubscription('sub1', { description: 'Orders feed' })
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions/sub1',
                        method: 'PATCH'
                    });
                    expect(lastBody(schemas.UpdateWebhookSubscriptionBody)).toEqual({
                        description: 'Orders feed'
                    });
                }));
    });

    describe('enableSubscription and disableSubscription', () => {
        it.each([
            ['enableSubscription', 'enable'],
            ['disableSubscription', 'disable']
        ] as const)('%s posts to its own action route', (action, route) => {
            const store = useWebhooksStore();

            return store[action]('sub1').then(() => {
                expect(lastRequest()).toMatchObject({
                    url: `/webhooks/subscriptions/sub1/${route}`,
                    method: 'POST'
                });
            });
        });

        it('reports a write in flight through writingSubscription, and clears it after', () => {
            const store = useWebhooksStore();
            const pending = store.enableSubscription('sub1');

            return nextTick()
                .then(() => {
                    expect(store.writingSubscription).toBe(true);
                    return pending;
                })
                .then(() => nextTick())
                .then(() => {
                    expect(store.writingSubscription).toBe(false);
                });
        });

        it('caches the answer, so the screens read the new state', () => {
            const store = useWebhooksStore();
            store.addSubscriptionRecord({ ...SUBSCRIPTION });
            respondOnceWith({
                ...SUBSCRIPTION,
                enabled: false,
                disabledAt: '2026-02-01T00:00:00.000Z'
            });

            return store.disableSubscription('sub1').then(() => {
                expect(store.subscriptions.sub1).toMatchObject({
                    enabled: false,
                    disabledAt: '2026-02-01T00:00:00.000Z'
                });
            });
        });
    });

    describe('deleteSubscription', () => {
        it('calls the delete endpoint with the subscription id', () =>
            useWebhooksStore()
                .deleteSubscription('sub1')
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions/sub1',
                        method: 'DELETE'
                    });
                }));
    });

    describe('replayDelivery', () => {
        it('posts to the replay endpoint and updates the cached row in place', () => {
            const DELIVERY = {
                id: 'del1',
                subscriptionId: 'sub1',
                eventId: 'evt1',
                eventType: 'note.published',
                attempt: 2,
                status: 'succeeded',
                responseCode: 200,
                actions: { replay: true },
                createdAt: '2026-01-01T00:00:00.000Z',
                updatedAt: '2026-01-01T00:00:00.000Z'
            };
            respondOnceWith(DELIVERY);

            return useWebhooksStore()
                .replayDelivery('del1')
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/deliveries/del1/replay',
                        method: 'POST'
                    });
                    expect(useWebhooksStore().deliveries.del1).toMatchObject({
                        status: 'succeeded',
                        responseCode: 200
                    });
                });
        });
    });

    describe('watchSubscription', () => {
        it('reads the record itself, not the list', () => {
            const store = useWebhooksStore();
            const scope = effectScope();

            scope.run(() => store.watchSubscription(() => SUBSCRIPTION.id));

            return flush().then(() => {
                expect(lastRequest()).toMatchObject({
                    url: `/webhooks/subscriptions/${SUBSCRIPTION.id}`,
                    method: 'GET'
                });
                expect(store.selectedSubscriptionId).toBe(SUBSCRIPTION.id);
                expect(store.currentSubscription).toMatchObject({ id: SUBSCRIPTION.id });
                scope.stop();
            });
        });

        /**
         * A subscription's health is written by deliveries, not by an edit, so a kept copy would
         * never learn it is old: every open asks the server again (a 304 while nothing moved).
         */
        it('asks the server again when the same record is opened a second time', () => {
            const store = useWebhooksStore();
            const first = effectScope();
            first.run(() => store.watchSubscription(() => SUBSCRIPTION.id));

            return flush()
                .then(() => {
                    first.stop();
                    effectScope().run(() => store.watchSubscription(() => SUBSCRIPTION.id));
                    return flush();
                })
                .then(() => {
                    expect(subscriptionReads()).toBe(2);
                });
        });

        it('clears the selection for an undefined id, without any call', () => {
            const store = useWebhooksStore();
            const scope = effectScope();

            scope.run(() => store.watchSubscription(() => undefined));

            expect(store.selectedSubscriptionId).toBeUndefined();
            expect(store.currentSubscription).toBeUndefined();
            expect(orvalMutator).not.toHaveBeenCalled();
            scope.stop();
        });

        it('reads the new record when the id source changes', () => {
            const store = useWebhooksStore();
            const id = ref<string | undefined>(undefined);
            const scope = effectScope();

            scope.run(() => store.watchSubscription(() => id.value));
            expect(orvalMutator).not.toHaveBeenCalled();

            id.value = SUBSCRIPTION.id;

            return flush().then(() => {
                expect(store.selectedSubscriptionId).toBe(SUBSCRIPTION.id);
                expect(lastRequest()).toMatchObject({
                    url: `/webhooks/subscriptions/${SUBSCRIPTION.id}`,
                    method: 'GET'
                });
                scope.stop();
            });
        });

        it('hands a refused read to onError, so the page can leave for the Error page', () => {
            const refusal = new Error('not found');
            vi.mocked(orvalMutator).mockRejectedValueOnce(refusal);
            const onError = vi.fn();
            const scope = effectScope();

            scope.run(() => useWebhooksStore().watchSubscription(() => 'gone', { onError }));

            return flush().then(() => {
                expect(onError).toHaveBeenCalledWith(refusal, 'gone');
                scope.stop();
            });
        });
    });

    describe('read paths', () => {
        it('fetchAllSubscriptions requests the full page size', () => {
            respondWithItems([SUBSCRIPTION]);

            return useWebhooksStore()
                .fetchAllSubscriptions()
                .then((result) => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions',
                        method: 'GET'
                    });
                    expect(lastParameters()).toMatchObject({ pageSize: 100 });
                    expect(result).toEqual([SUBSCRIPTION]);
                });
        });

        it('watchSubscriptionsSearch sends the enabled and autoDisabled filters', () => {
            respondWithItems([]);
            const store = useWebhooksStore();
            store.subscriptionFilters = { enabled: false, autoDisabled: true };

            return store
                .watchSubscriptionsSearch()
                .search()
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/subscriptions',
                        method: 'GET'
                    });
                    expect(lastParameters()).toMatchObject({ enabled: false, autoDisabled: true });
                });
        });

        it('watchSubscriptionsSearch sends the chosen sort as the contract tokens', () => {
            respondWithItems([]);
            const store = useWebhooksStore();
            store.subscriptionFilters = { sort: '-url' };

            return store
                .watchSubscriptionsSearch()
                .search()
                .then(() => {
                    expect(lastParameters()).toMatchObject({ sort: ['-url'] });
                });
        });

        it('watchSubscriptionsSearch drops a sort token the API does not know', () => {
            respondWithItems([]);
            const store = useWebhooksStore();
            store.subscriptionFilters = { sort: 'price' };

            return store
                .watchSubscriptionsSearch()
                .search()
                .then(() => {
                    expect(lastParameters().sort).toBeUndefined();
                });
        });

        it('watchDeliveriesSearch sends the subscription and status filters', () => {
            respondWithItems([]);
            const store = useWebhooksStore();
            store.deliveryFilters = { subscriptionId: 'sub1', status: 'exhausted' };

            return store
                .watchDeliveriesSearch()
                .search()
                .then(() => {
                    expect(lastRequest()).toMatchObject({
                        url: '/webhooks/deliveries',
                        method: 'GET'
                    });
                    expect(lastParameters()).toMatchObject({
                        subscriptionId: 'sub1',
                        status: 'exhausted'
                    });
                });
        });

        it('eventCatalog is empty before the first successful load', () => {
            expect(useWebhooksStore().eventCatalog).toEqual([]);
        });

        it('fetchEventCatalog requests the event catalogue', () => {
            vi.mocked(orvalMutator).mockImplementation(
                (config: { url?: string; method?: string }) =>
                    Promise.resolve(
                        parseOrvalFixture(config.method, config.url, {
                            items: [{ name: 'note.published', actions: { subscribe: true } }]
                        })
                    )
            );

            return useWebhooksStore()
                .fetchEventCatalog()
                .then(() => {
                    expect(lastRequest()).toMatchObject({ url: '/webhooks/events', method: 'GET' });
                    expect(useWebhooksStore().eventCatalog).toEqual([
                        { name: 'note.published', actions: { subscribe: true } }
                    ]);
                });
        });
    });
});

/**
 * Every write is refused with `refusal`; a `GET` then answers `read`, or fails with it when it is
 * itself a problem.
 */
const refuses = (refusal: Problem, read: unknown) =>
    vi.mocked(orvalMutator).mockImplementation((config: { url?: string; method?: string }) => {
        if (config.method?.toUpperCase() !== 'GET')
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
            return Promise.reject(refusal);
        return read instanceof Object && 'status' in read
            ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- as above
              Promise.reject(read)
            : Promise.resolve(parseOrvalFixture(config.method, config.url, read));
    });

/** The problem a delete of something gone is answered with. */
const GONE = aProblem(404, [{ code: 'NOT_FOUND', message: 'Not found' }]);

/** A read that answers nothing usable. */
const DOWN = aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]);

/** Every call made, as `METHOD url`. */
const sentCalls = () =>
    vi.mocked(orvalMutator).mock.calls.map(([config]) => `${config.method} ${config.url}`);

const STATUS_DOORS = [
    [
        'enable',
        ERROR_CODES.WEBHOOK_SUBSCRIPTION_ALREADY_ENABLED,
        (store: ReturnType<typeof useWebhooksStore>) => store.enableSubscription('sub1'),
        true
    ],
    [
        'disable',
        ERROR_CODES.WEBHOOK_SUBSCRIPTION_ALREADY_DISABLED,
        (store: ReturnType<typeof useWebhooksStore>) => store.disableSubscription('sub1'),
        false
    ]
] as const;

describe('useWebhooksStore, a write sent twice', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
    });

    it.each(STATUS_DOORS)('%s: done when it already is so', (_, code, send, enabled) => {
        refuses(aProblem(409, [{ code, message: 'Already' }]), { ...SUBSCRIPTION, enabled });
        return send(useWebhooksStore()).then((subscription) => {
            expect(subscription).toMatchObject({ enabled });
        });
    });

    it.each(STATUS_DOORS)(
        '%s: refused when it is not, keeping what was read',
        (_, code, send, enabled) => {
            const refusal = aProblem(409, [{ code, message: 'Already' }]);
            refuses(refusal, { ...SUBSCRIPTION, enabled: !enabled });
            const store = useWebhooksStore();
            return expect(send(store))
                .rejects.toBe(refusal)
                .then(() => {
                    expect(store.getSubscription('sub1')).toMatchObject({ enabled: !enabled });
                    refuses(refusal, DOWN);
                    return expect(send(store)).rejects.toBe(refusal);
                });
        }
    );

    it('delete: done when a 404 is followed by another', () => {
        refuses(GONE, GONE);
        return useWebhooksStore()
            .deleteSubscription('sub1')
            .then(() => {
                expect(sentCalls()[1]).toBe('GET /webhooks/subscriptions/sub1');
            });
    });

    it('delete: refused when it is still read, or the read fails', () => {
        refuses(GONE, SUBSCRIPTION);
        const store = useWebhooksStore();
        return expect(store.deleteSubscription('sub1'))
            .rejects.toBe(GONE)
            .then(() => {
                expect(store.getSubscription('sub1')).toMatchObject({ id: 'sub1' });
                refuses(GONE, DOWN);
                return expect(store.deleteSubscription('sub1')).rejects.toBe(GONE);
            });
    });

    it('secret removal: done when the ring no longer holds it', () => {
        refuses(GONE, { ...SUBSCRIPTION, secretIds: ['sec2'] });
        return useWebhooksStore()
            .removeSecret('sub1', 'sec1')
            .then((subscription) => {
                expect(subscription).toMatchObject({ secretIds: ['sec2'] });
            });
    });

    it('secret removal: refused while the ring holds it, or when it cannot be read', () => {
        refuses(GONE, SUBSCRIPTION);
        const store = useWebhooksStore();
        return expect(store.removeSecret('sub1', 'sec1'))
            .rejects.toBe(GONE)
            .then(() => {
                refuses(GONE, DOWN);
                return expect(store.removeSecret('sub1', 'sec1')).rejects.toBe(GONE);
            });
    });
});
