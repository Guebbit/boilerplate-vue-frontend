/**
 * @module
 * The delivery log's rows carry a `data-test` of their own, with the event type in view — what a
 * spec reads to say "a delivery for `note.published` exists" without asserting on its status
 * (which stays `pending` where no broker runs).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { nextRenderTick } from '../../../../tests/support/unit/mounted-vm';
import { signInForTest } from '../../../../tests/support/unit/fake-session';
import WebhookDeliveriesFilters from '../components/WebhookDeliveriesFilters.vue';
import { i18n } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { registerEventTargets } from '@/kernel/record-routes.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import type { WebhookDelivery, WebhookEventName } from '@types';

/**
 * A router with the record pages a delivery can open, each with the access rule its module's
 * route declares (`notes/routes.ts`, `users/routes.ts`).
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/', name: 'Home', component: { render: () => null } },
        {
            path: '/:locale?/notes/:id',
            name: 'NoteTarget',
            meta: { access: 'auth', can: ['read', 'Note'] },
            component: { render: () => null }
        },
        {
            path: '/:locale?/users/:id',
            name: 'UserTarget',
            meta: { access: 'auth', can: ['read', 'User'] },
            component: { render: () => null }
        }
    ]
});

/**
 * Signs in a viewer who holds exactly `rules`.
 *
 * @param rules - The `[action, subject]` rules the viewer's abilities carry.
 */
const signInWith = (rules: ['read', 'Note' | 'User'][]) => {
    signInForTest();
    const session = useSessionStore();
    session.viewer = { id: 'u1', email: 'staff@example.com', role: 'manager' };
    session.setAbilities({ tenant: rules, platform: [] });
};

beforeEach(() => {
    setActivePinia(createPinia());
    registerEventTargets({ note: 'NoteTarget', user: 'UserTarget', 'user.erased': false });
    signInWith([['read', 'Note']]);
});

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

/**
 * Mounts the log on one row and returns its subject link, when it has one.
 *
 * @param row - The delivery row.
 */
const subjectOf = async (row: WebhookDelivery) => {
    const wrapper = mount(WebhookDeliveriesFilters, {
        props: {
            deliveries: [row],
            total: 1,
            pages: 1,
            loading: false,
            subscriptions: [],
            replayingIds: new Set<string>()
        },
        global: { plugins: [vuetify, i18n, router] }
    });
    await nextRenderTick(wrapper);
    return wrapper.find('[data-test=webhook-delivery-subject]');
};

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
            global: { plugins: [vuetify, i18n, router] }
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
            global: { plugins: [vuetify, i18n, router] }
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
            global: { plugins: [vuetify, i18n, router] }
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
            global: { plugins: [vuetify, i18n, router] }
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
            global: { plugins: [vuetify, i18n, router] }
        });
        await nextRenderTick(wrapper);

        const rows = wrapper.findAll('[data-test=webhook-delivery-row]');
        expect(rows[0].find('[data-test=webhook-delivery-replay]').exists()).toBe(true);
        expect(rows[1].find('[data-test=webhook-delivery-replay]').exists()).toBe(false);
    });

    describe('the record link', () => {
        it('opens the note of a `note.*` row that names one', async () => {
            const link = await subjectOf({
                ...delivery('d1', 'note.published'),
                subjectId: 'note-7'
            });

            expect(link.attributes('href')).toContain('/notes/note-7');
            expect(link.get('[data-test=webhook-delivery-event]').text()).toBe('note.published');
        });

        it('has no link for a visitor who may not read notes', async () => {
            signInWith([]);

            const link = await subjectOf({
                ...delivery('d1', 'note.published'),
                subjectId: 'note-7'
            });

            expect(link.exists()).toBe(false);
        });

        it('has no link on a row without a subject', async () => {
            const link = await subjectOf(delivery('d1', 'note.published'));

            expect(link.exists()).toBe(false);
        });

        it('has no link to a page the visitor is refused, even for a known family', async () => {
            const link = await subjectOf({
                ...delivery('d1', 'user.updated'),
                subjectId: 'user-3'
            });

            expect(link.exists()).toBe(false);
        });

        it('opens the user for a visitor who may read users', async () => {
            signInWith([['read', 'User']]);

            const link = await subjectOf({
                ...delivery('d1', 'user.updated'),
                subjectId: 'user-3'
            });

            expect(link.attributes('href')).toContain('/users/user-3');
        });

        it('has no link for an erased user, whose record is gone', async () => {
            signInWith([['read', 'User']]);

            const link = await subjectOf({ ...delivery('d1', 'user.erased'), subjectId: 'user-3' });

            expect(link.exists()).toBe(false);
        });

        it('has no link for a family no module declares', async () => {
            registerEventTargets({});

            const link = await subjectOf({
                ...delivery('d1', 'note.published'),
                subjectId: 'note-7'
            });

            expect(link.exists()).toBe(false);
        });
    });
});
