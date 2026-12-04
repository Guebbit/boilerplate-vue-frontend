/**
 * @module
 * The delivery log's rows carry a `data-test` of their own, with the event type in view — what a
 * spec reads to say "a delivery for `note.published` exists" without asserting on its status
 * (which stays `pending` where no broker runs).
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextRenderTick } from '../../../../tests/support/unit/mounted-vm';
import WebhookDeliveriesFilters from '../components/WebhookDeliveriesFilters.vue';
import { i18n } from '@/i18n';
import vuetify from '@/ui/vuetify';
import type { WebhookDelivery, WebhookEventName } from '@types';

/** Builds one delivery row; every field the contract requires, the rest left absent. */
const delivery = (id: string, eventType: WebhookEventName): WebhookDelivery => ({
    id,
    subscriptionId: 'sub-1',
    eventId: `evt-${id}`,
    eventType,
    attempt: 1,
    status: 'pending',
    actions: { replay: true },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
});

describe('WebhookDeliveriesFilters rows', () => {
    it('puts `webhook-delivery-row` on every row, event type included', async () => {
        const wrapper = mount(WebhookDeliveriesFilters, {
            props: {
                deliveries: [delivery('d1', 'note.published'), delivery('d2', 'user.erased')],
                total: 2,
                pages: 1,
                loading: false,
                subscriptions: [],
                replayingIds: new Set<string>()
            },
            global: { plugins: [vuetify, i18n] }
        });
        await nextRenderTick(wrapper);

        const rows = wrapper.findAll('[data-test=webhook-delivery-row]');
        expect(rows).toHaveLength(2);
        expect(rows[0].text()).toContain('note.published');
        expect(rows[1].text()).toContain('user.erased');
    });

    it('shows the event id of each delivery, the one the receiver sees as `webhook-id`', async () => {
        const wrapper = mount(WebhookDeliveriesFilters, {
            props: {
                deliveries: [delivery('d1', 'note.published')],
                total: 1,
                pages: 1,
                loading: false,
                subscriptions: [],
                replayingIds: new Set<string>()
            },
            global: { plugins: [vuetify, i18n] }
        });
        await nextRenderTick(wrapper);

        expect(wrapper.get('[data-test=webhook-delivery-event-id]').text()).toBe('evt-d1');
    });

    it('asks its parent to read again when Refresh is pressed', async () => {
        const wrapper = mount(WebhookDeliveriesFilters, {
            props: {
                deliveries: [],
                total: 0,
                pages: 1,
                loading: false,
                subscriptions: [],
                replayingIds: new Set<string>()
            },
            global: { plugins: [vuetify, i18n] }
        });
        await nextRenderTick(wrapper);

        await wrapper.get('[data-test=webhook-deliveries-refresh]').trigger('click');

        expect(wrapper.emitted('refresh')).toHaveLength(1);
        expect(wrapper.emitted('search')).toBeUndefined();
    });

    it('offers Replay on an in-flight row too: the server answers a busy lease with a 409', async () => {
        const wrapper = mount(WebhookDeliveriesFilters, {
            props: {
                deliveries: [{ ...delivery('d1', 'note.published'), status: 'in_flight' }],
                total: 1,
                pages: 1,
                loading: false,
                subscriptions: [],
                replayingIds: new Set<string>()
            },
            global: { plugins: [vuetify, i18n] }
        });
        await nextRenderTick(wrapper);

        const replay = wrapper.get('[data-test=webhook-delivery-replay]');
        expect(replay.attributes('disabled')).toBeUndefined();
        await replay.trigger('click');
        expect(wrapper.emitted('replay')).toEqual([['d1']]);
    });

    it('hides Replay on a row whose actions say the server would refuse it', async () => {
        const wrapper = mount(WebhookDeliveriesFilters, {
            props: {
                deliveries: [
                    delivery('d1', 'note.published'),
                    { ...delivery('d2', 'user.erased'), actions: { replay: false } }
                ],
                total: 2,
                pages: 1,
                loading: false,
                subscriptions: [],
                replayingIds: new Set<string>()
            },
            global: { plugins: [vuetify, i18n] }
        });
        await nextRenderTick(wrapper);

        const rows = wrapper.findAll('[data-test=webhook-delivery-row]');
        expect(rows[0].find('[data-test=webhook-delivery-replay]').exists()).toBe(true);
        expect(rows[1].find('[data-test=webhook-delivery-replay]').exists()).toBe(false);
    });
});
