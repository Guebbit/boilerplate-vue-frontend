/**
 * @module
 * Pinia store for webhook subscriptions and their delivery log — two `useStructureCrudApi`
 * instances (subscriptions is full CRUD, deliveries is read + replay only), plus every
 * hand-written action that does not fit the generic shape.
 *
 * `enableSubscription`/`disableSubscription` are the two status actions (their own routes, not a
 * field in the update body); like `removeSecret` they cache the answer, which carries no secret.
 *
 * `createSubscription`/`createSecret` are hand-written rather than the generic `createOne`/
 * `updateOne`: both responses carry a plaintext secret, and the
 * generic path (`createTarget`/`updateTarget`) caches whatever the API call resolves to verbatim
 * — caching the raw response would park that plaintext in this store's state forever, readable by
 * anything with `getRecord(id)`. `removeSecret` is hand-written too, for a different reason: it
 * calls its own action route, not `updateOne`'s target. The query cache keeps a hand-written
 * call's answer for no time, by a keep time of zero on its keys. See `docs/modules/webhooks.md`.
 */
import { computed } from 'vue';
import { defineStore } from 'pinia';
import { useSessionStore } from '@/infrastructure/session.ts';
import { listWebhookSubscriptionsQueryPageSizeMax } from '@api/schemas';
import { useAsyncAction, useStructureCrudApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { sortTokensOf } from '@/infrastructure/utils/sort.ts';
import {
    listWebhookSubscriptions,
    getWebhookSubscription,
    createWebhookSubscription,
    updateWebhookSubscription,
    deleteWebhookSubscription,
    enableWebhookSubscription,
    disableWebhookSubscription,
    createWebhookSubscriptionSecret,
    getWebhookSubscriptionSecret,
    deleteWebhookSubscriptionSecret,
    listWebhookDeliveries,
    replayWebhookDelivery,
    listWebhookEvents,
    WebhookSubscriptionSortItem
} from '@api';
import { translate } from '@/i18n';
import { orAlreadyDone, orAlreadyGone } from '@/infrastructure/utils/already-done.ts';
import { ERROR_CODES } from '@api/error-codes';
import { absentIs, getErrorMessage, hasErrorCode } from '@/infrastructure/utils/errors.ts';
import { sendKeyed, useIdempotencyKey } from '@/infrastructure/http/idempotency.ts';
import type { AxiosRequestConfig } from 'axios';
import type {
    WebhookSubscription,
    CreateWebhookSubscriptionRequest,
    UpdateWebhookSubscriptionRequest,
    WebhookDelivery,
    WebhookDeliveryStatus
} from '@types';

/** Search criteria for the subscriptions list — everything but pagination. */
interface SubscriptionFilters {
    /** Switched on (`true`) or off for any reason (`false`). */
    enabled?: boolean;
    /** Switched off by the failure guard (`true`) or not (`false`). */
    autoDisabled?: boolean;
    /** The API's JSON:API sort grammar as one CSV, the form a URL holds. */
    sort?: string;
}

/** Search criteria for the delivery log — everything but pagination. */
interface DeliveryFilters {
    subscriptionId?: string;
    status?: WebhookDeliveryStatus;
}

/**
 * The API's own page-size ceiling (`listWebhookSubscriptionsQueryPageSizeMax`), reused as the
 * "fetch everything this call can return" size for `fetchAllSubscriptions` — there is no true
 * unpaginated endpoint. A tenant with more than this many subscriptions will not see the rest in the
 * deliveries filter dropdown; acceptable, not worth a special case.
 */
const MAX_PAGE_SIZE = listWebhookSubscriptionsQueryPageSizeMax;

/**
 * Settings every subscription write shares: its own bucket, so the target page's buttons
 * disable apart from reads, and `forced` because a keyed `fetchAny` would be served from cache.
 * The viewer id is in the key: a secret still in flight for the person who left is
 * never joined by the next person's call.
 */
const writeSettings = () => ({
    key: ['write', useSessionStore().viewer?.id ?? 'guest'],
    forced: true
});

/**
 * Webhook subscriptions, their delivery log, and the event catalogue that feeds both forms.
 *
 * See the users store for the shape this follows — one `defineStore`, `useStructureCrudApi` for
 * the generic reads/writes, hand-written actions alongside it for whatever does not fit.
 */
export const useWebhooksStore = defineStore('webhooks', () => {
    /**
     * Reads a subscription past the cache and stores it, for a write refused although it may be
     * done.
     *
     * @param id - the subscription
     * @returns A promise resolving with the subscription.
     */
    const readAgain = (id: string) =>
        getWebhookSubscription(id).then((subscription) => {
            editSubscriptionRecord(subscription, id);
            return subscription;
        });

    /**
     * Subscriptions: full CRUD except `create` (see {@link createSubscription}). The detail and
     * edit pages read their own record (`GET .../subscriptions/{id}`) through `watchOne`, so an
     * id past the list's first page still resolves.
     */
    const {
        itemDictionary: subscriptions,
        itemList: subscriptionsList,
        getRecord: getSubscription,
        addRecord: addSubscriptionRecord,
        editRecord: editSubscriptionRecord,
        selectedIdentifier: selectedSubscriptionId,
        selectedRecord: currentSubscription,

        filters: subscriptionFilters,
        loading: loadingSubscriptions,
        isLoading: isLoadingSubscriptions,
        pageCurrent: subscriptionPageCurrent,
        pageSize: subscriptionPageSize,
        pageTotal: subscriptionsPageTotal,
        totalItems: subscriptionsTotalItems,
        pageItemList: subscriptionPageItemList,
        isPlaceholder: subscriptionsArePlaceholder,

        fetchList: fetchAllSubscriptions,
        fetchOne: fetchSubscription,
        watchOne: watchSubscription,
        watchList: watchSubscriptionsSearch,
        updateOne: updateSubscription,
        deleteOne: deleteSubscription,
        fetchAny: fetchAnySubscriptions
    } = useStructureCrudApi<
        WebhookSubscription,
        string,
        SubscriptionFilters,
        CreateWebhookSubscriptionRequest,
        UpdateWebhookSubscriptionRequest,
        AxiosRequestConfig
    >(
        {
            /**
             * Backfills the cache for the deliveries filter dropdown — not the list screen's own
             * search, which is paginated below.
             */
            list: () => listWebhookSubscriptions({ pageSize: MAX_PAGE_SIZE }).then((r) => r.items),

            search: (filters, page, pageSize) =>
                listWebhookSubscriptions({
                    page,
                    pageSize,
                    enabled: filters.enabled,
                    autoDisabled: filters.autoDisabled,
                    sort: sortTokensOf(filters.sort, WebhookSubscriptionSortItem)
                }).then((r) => ({ items: r.items, totalItems: r.meta.totalItems })),

            get: (id) => getWebhookSubscription(id),

            update: (id, data, options) => updateWebhookSubscription(id, data, options),

            // A 404 is done when the subscription cannot be read either.
            remove: (id) =>
                deleteWebhookSubscription(id).catch((error: unknown) =>
                    orAlreadyGone(error, () => readAgain(id))
                )
        },
        {
            resourceKey: 'webhooks-subscriptions',
            queryClient,
            /**
             * Zero, not the toolkit's one-hour default: a subscription's health (the failure streak,
             * the auto-disable) is written by deliveries, not by an edit, so nothing here would ever
             * tell a kept copy it is old. Every open and every list read asks again; the answer is a
             * 304 while nothing moved.
             */
            staleTime: 0
        }
    );

    // A hand-written call's answer may carry a secret, and a keyed one is otherwise kept for five
    // minutes after it lands: the keep time for those keys is zero.
    queryClient.setQueryDefaults(['webhooks-subscriptions', 'any'], { gcTime: 0 });

    /**
     * `Idempotency-Key` of {@link createSubscription}: a lost answer, or `IDEMPOTENCY_IN_FLIGHT`,
     * sends the SAME key again, so the second press finds the webhook already made; any answer
     * mints a fresh one.
     */
    const createIdempotencyKey = useIdempotencyKey();

    /**
     * Creates a subscription, minting its first secret.
     *
     * Hand-written rather than the generic `createOne`: see this module's docblock. `fetchAny`
     * runs the call with no caching at all; the non-secret fields are then cached by hand via
     * `editRecord`, and the full response (secret included) is returned to the caller so the
     * create view can still show the reveal modal.
     *
     * The scrub-and-cache sits INSIDE the call handed to `fetchAny`, where the response is known
     * to exist, rather than in a `.then` on its result. `fetchAny` widens its return to
     * `| undefined`: no `key`, so no cached path; a cancelled read resolves empty, and only a
     * `dependsOn` change or a `resetAll` on this resource cancels one. This store has neither.
     *
     * Two different keys: `fetchAny`'s query-cache `key` is left out, while the request carries an
     * `Idempotency-Key`.
     *
     * @param data - url, description and event types for the new subscription
     * @returns The full response, including the plaintext `secret` — the caller must not persist
     *  it anywhere beyond the reveal modal. A repeat of an earlier send carries none
     */
    const createSubscription = (data: CreateWebhookSubscriptionRequest) =>
        fetchAnySubscriptions(() =>
            sendKeyed(createIdempotencyKey, (keyed) => createWebhookSubscription(data, keyed)).then(
                (created) => {
                    const { secret: _secret, newSecret: _newSecret, ...record } = created;
                    editSubscriptionRecord(record, record.id);
                    return created;
                }
            )
        );

    /**
     * Whether a secret, enable or disable write is in flight.
     */
    const writingSubscription = computed(() => isLoadingSubscriptions(['write']));

    /**
     * Mints a new secret onto an existing subscription's ring, without disturbing any secret
     * already on it — the ring carries every living one, each until its own end or its removal
     * ({@link removeSecret}).
     *
     * Same hand-written shape as {@link createSubscription} and for the same reason: `newSecret`
     * is a plaintext secret, never something this store's cache should hold — including
     * the scrub-and-cache living inside the call, not in a `.then` on `fetchAny`'s result. The
     * key stays for the busy flag, so the keep time of zero above is what drops the raw answer.
     *
     * @param id - the subscription to rotate
     * @returns The full response, including the plaintext `newSecret`
     */
    const createSecret = (id: string) =>
        fetchAnySubscriptions(
            () =>
                createWebhookSubscriptionSecret(id).then((updated) => {
                    const { secret: _secret, newSecret: _newSecret, ...record } = updated;
                    editSubscriptionRecord(record, id);
                    return updated;
                }),
            writeSettings()
        );

    /**
     * Reads one living secret again. The answer goes to the caller and nowhere else: it touches no
     * record, and the keep time of zero above drops it from the query cache. The key is its own,
     * since with the shared one a second reading made at the same time would be handed the first
     * one's secret; it starts with `write`, so the busy flag sees it.
     *
     * @param id - the subscription
     * @param secretId - the ring entry to read
     * @returns The secret in plaintext, with its id.
     */
    const readSecret = (id: string, secretId: string) =>
        fetchAnySubscriptions(() => getWebhookSubscriptionSecret(id, secretId), {
            key: [...writeSettings().key, 'read', id, secretId],
            forced: true
        });

    /**
     * Drops one secret from a subscription's ring — the other half of a rotation, once every
     * consumer has switched to the new one. Hand-written, like {@link createSubscription} and
     * {@link createSecret}, because it calls its own dedicated action route rather than the
     * generic update path. The route answers 204 with no body, so the subscription is read again
     * for its new ring and cached as it comes (it carries no plaintext secret).
     *
     * @param id - the subscription to update
     * @param secretId - the ring entry to remove
     */
    const removeSecret = (id: string, secretId: string) =>
        fetchAnySubscriptions(
            () =>
                deleteWebhookSubscriptionSecret(id, secretId)
                    .catch((error: unknown) => {
                        if (!absentIs(error, 404)) throw error;
                        return orAlreadyDone(
                            error,
                            () => readAgain(id),
                            ({ secretIds }) => !secretIds.includes(secretId)
                        );
                    })
                    .then(() => getWebhookSubscription(id))
                    .then((updated) => {
                        editSubscriptionRecord(updated, id);
                        return updated;
                    }),
            writeSettings()
        );

    /**
     * What a status door does with its "already so" refusal: the subscription is read again, and
     * the write counts as done when it holds what was asked.
     *
     * @param code - The door's "already so" code; any other refusal is thrown as it is.
     * @param id - the subscription
     * @param holds - Whether it is as the write asked.
     * @returns The `.catch` handler.
     */
    const alreadySo =
        (code: string, id: string, holds: (subscription: WebhookSubscription) => boolean) =>
        (error: unknown) => {
            if (!hasErrorCode(error, code)) throw error;
            return orAlreadyDone(error, () => readAgain(id), holds);
        };

    /**
     * Switches a subscription back on, from either kind of off. The answer carries no secret, so
     * it is cached as it comes; hand-written like {@link removeSecret} because it calls its own
     * action route, not the update path.
     *
     * @param id - the subscription to enable
     */
    const enableSubscription = (id: string) =>
        fetchAnySubscriptions(
            () =>
                enableWebhookSubscription(id)
                    .catch(
                        alreadySo(
                            ERROR_CODES.WEBHOOK_SUBSCRIPTION_ALREADY_ENABLED,
                            id,
                            ({ enabled }) => enabled
                        )
                    )
                    .then((updated) => {
                        editSubscriptionRecord(updated, id);
                        return updated;
                    }),
            writeSettings()
        );

    /**
     * Pauses a subscription by hand. See {@link enableSubscription}.
     *
     * @param id - the subscription to disable
     */
    const disableSubscription = (id: string) =>
        fetchAnySubscriptions(
            () =>
                disableWebhookSubscription(id)
                    .catch(
                        alreadySo(
                            ERROR_CODES.WEBHOOK_SUBSCRIPTION_ALREADY_DISABLED,
                            id,
                            ({ enabled }) => !enabled
                        )
                    )
                    .then((updated) => {
                        editSubscriptionRecord(updated, id);
                        return updated;
                    }),
            writeSettings()
        );

    /**
     * Deliveries: read + replay only. No create/update/remove/get — a delivery is produced by the
     * backend's own worker, never authored here.
     */
    const {
        itemDictionary: deliveries,
        itemList: deliveriesList,

        filters: deliveryFilters,
        loading: loadingDeliveries,
        pageCurrent: deliveryPageCurrent,
        pageSize: deliveryPageSize,
        pageTotal: deliveriesPageTotal,
        pageItemList: deliveryPageItemList,
        isPlaceholder: deliveriesArePlaceholder,
        /**
         * Total delivery rows matching the current filters, across every page — what the
         * "showing X of Y" line counts with, as distinct from `deliveriesPageTotal`'s page count.
         */
        totalItems: deliveriesTotalItems,

        watchList: watchDeliveriesSearch,
        updateTarget: updateTargetDelivery
    } = useStructureCrudApi<WebhookDelivery, string, DeliveryFilters>(
        {
            search: (filters, page, pageSize) =>
                listWebhookDeliveries({
                    page,
                    pageSize,
                    subscriptionId: filters.subscriptionId,
                    status: filters.status
                }).then((r) => ({ items: r.items, totalItems: r.meta.totalItems }))
        },
        { resourceKey: 'webhooks-deliveries', queryClient }
    );

    /**
     * Re-sends one delivery synchronously and updates the same row in place with the outcome —
     * the single most-requested support action, per the backend's own doc comment.
     *
     * The response IS the full replacement record and carries nothing sensitive, so this is the
     * genuine `updateTarget` case — unlike the subscription actions above, no manual scrubbing is
     * needed.
     *
     * @param id - the delivery to replay
     */
    const replayDelivery = (id: string) =>
        updateTargetDelivery(() => replayWebhookDelivery(id), {}, id);

    /**
     * The public event catalogue that feeds the `eventTypes` multiselect on the create/edit
     * forms. Not id-keyed and has no CRUD semantics, so it lives outside both
     * `useStructureCrudApi` instances above, same as `admin`'s dashboard reads.
     */
    const {
        data: eventCatalogData,
        error: errorEventCatalog,
        loading: loadingEventCatalog,
        run: runEventCatalog
    } = useAsyncAction(() => listWebhookEvents().then(({ items }) => items), {
        fallbackErrorMessage: translate('webhooks-form.error-load-events'),
        resolveError: getErrorMessage
    });

    /**
     * The event catalogue, or an empty list before the first successful call.
     */
    const eventCatalog = computed(() => eventCatalogData.value ?? []);

    /**
     * Loads the event catalogue; resolves into {@link errorEventCatalog} rather than rejecting.
     */
    const fetchEventCatalog = () => runEventCatalog().then(() => undefined);

    return {
        subscriptions,
        subscriptionsList,
        getSubscription,
        addSubscriptionRecord,
        selectedSubscriptionId,
        currentSubscription,

        subscriptionFilters,
        loadingSubscriptions,
        writingSubscription,
        subscriptionPageCurrent,
        subscriptionPageSize,
        subscriptionsPageTotal,
        subscriptionsTotalItems,
        subscriptionPageItemList,
        subscriptionsArePlaceholder,

        fetchAllSubscriptions,
        watchSubscriptionsSearch,
        fetchSubscription,
        watchSubscription,
        createSubscription,
        updateSubscription,
        deleteSubscription,
        enableSubscription,
        disableSubscription,
        createSecret,
        readSecret,
        removeSecret,

        deliveries,
        deliveriesList,
        deliveryFilters,
        loadingDeliveries,
        deliveryPageCurrent,
        deliveryPageSize,
        deliveriesPageTotal,
        deliveryPageItemList,
        deliveriesArePlaceholder,
        deliveriesTotalItems,
        watchDeliveriesSearch,
        replayDelivery,

        eventCatalog,
        loadingEventCatalog,
        errorEventCatalog,
        fetchEventCatalog
    };
});
