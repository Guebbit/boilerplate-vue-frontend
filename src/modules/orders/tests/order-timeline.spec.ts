/**
 * @module
 * The timeline component on its own: what it renders for staff against a buyer, and that it reads
 * again when the order moves. The store read is stubbed (its own call is covered in `store.spec.ts`);
 * the server's per-caller filtering is its job, so the buyer case hands the component the rows a
 * buyer would get and asserts nothing extra is shown or invented.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import OrderTimeline from '../components/OrderTimeline.vue';
import { useOrdersStore } from '../store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { OrderTimelineEntry } from '@types';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

/**
 * Rows as the API sends them to staff: a hold only staff may see, a payment, an override with its
 * reason text and the acting account.
 */
const STAFF_ROWS: OrderTimelineEntry[] = [
    { id: 'e1', at: '2026-10-01T10:00:00.000Z', type: 'created', audience: 'buyer', data: {} },
    {
        id: 'e2',
        at: '2026-10-01T10:05:00.000Z',
        type: 'paid',
        audience: 'buyer',
        actor: 'u9',
        data: { method: 'card' }
    },
    {
        id: 'e3',
        at: '2026-10-02T09:00:00.000Z',
        type: 'status_overridden',
        audience: 'staff',
        actor: 'u9',
        text: 'Courier confirmed by phone',
        data: { mode: 'status', from: 'paid', to: 'shipped' }
    }
];

/**
 * The buyer's rows: no staff-only type, no actor, no text.
 */
const BUYER_ROWS: OrderTimelineEntry[] = STAFF_ROWS.slice(0, 2).map(
    ({ actor: _actor, ...row }) => row
);

/**
 * Signs in with one read rule on orders: the staff `display` makes a viewer staff, the pinned `read` a buyer.
 *
 * @param staff - whether the rule is `display:Order`
 * @param canWrite - whether the caller also holds `update:Order`
 */
const signIn = (staff: boolean, canWrite = false) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u1', email: 'a@example.com', role: 'owner' };
    session.setAbilities({
        tenant: [
            staff ? ['display', 'Order', {}] : ['read', 'Order', { userId: 'u1' }],
            ...(canWrite ? [['update', 'Order', {}] as [string, string, object]] : [])
        ],
        platform: []
    });
};

/**
 * One page of the endpoint's answer, with its place in the whole history.
 *
 * @param items - the page's rows
 * @param page - which page this is
 * @param totalPages - how many pages there are
 */
const pageOf = (items: OrderTimelineEntry[], page = 1, totalPages = 1) => ({
    items,
    meta: { page, pageSize: items.length, totalItems: items.length * totalPages, totalPages }
});

/**
 * Mounts the component with the store read answering `rows`.
 *
 * @param rows - what the endpoint returns
 * @returns the mounted wrapper, after the read settled
 */
const mountTimeline = (rows: OrderTimelineEntry[], ownerId?: string) => {
    const fetchTimeline = vi
        .spyOn(useOrdersStore(), 'fetchTimeline')
        .mockResolvedValue(pageOf(rows));
    const wrapper = mount(OrderTimeline, {
        props: { orderId: 'o1', refreshKey: 'a', ownerId },
        global: { plugins: [vuetify, i18n] }
    });
    return flushPromises().then(() => ({ wrapper, fetchTimeline }));
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('OrderTimeline — the staff view', () => {
    it('shows every row with its actor, its note, and a badge on the rows the buyer cannot see', async () => {
        signIn(true);

        const { wrapper } = await mountTimeline(STAFF_ROWS);

        const rows = wrapper.findAll('[data-test="order-timeline-entry"]');
        expect(rows.map((row) => row.attributes('data-type'))).toEqual([
            'created',
            'paid',
            'status_overridden'
        ]);
        expect(rows[1]?.get('[data-test="order-timeline-actor"]').text()).toContain('u9');
        expect(rows[2]?.get('[data-test="order-timeline-text"]').text()).toContain(
            'Courier confirmed by phone'
        );
        expect(rows[2]?.find('[data-test="order-timeline-staff-only"]').exists()).toBe(true);
        expect(rows[1]?.find('[data-test="order-timeline-staff-only"]').exists()).toBe(false);
    });
});

describe('OrderTimeline — own money', () => {
    it('chips the rows the order’s own buyer did, for staff, and no others', async () => {
        signIn(true);

        const { wrapper } = await mountTimeline(STAFF_ROWS, 'u9');

        const rows = wrapper.findAll('[data-test="order-timeline-entry"]');
        expect(
            rows.map((row) => row.find('[data-test="order-timeline-own-order"]').exists())
        ).toEqual([false, true, true]);
    });

    it('chips nothing when the buyer did none of the rows, or the order has no buyer', async () => {
        signIn(true);

        const strangers = await mountTimeline(STAFF_ROWS, 'someone-else');
        const nobody = await mountTimeline(STAFF_ROWS);

        expect(strangers.wrapper.find('[data-test="order-timeline-own-order"]').exists()).toBe(
            false
        );
        expect(nobody.wrapper.find('[data-test="order-timeline-own-order"]').exists()).toBe(false);
    });

    it('shows no chip to a buyer, who never sees an actor', async () => {
        signIn(false);

        const { wrapper } = await mountTimeline(BUYER_ROWS, 'u9');

        expect(wrapper.find('[data-test="order-timeline-own-order"]').exists()).toBe(false);
    });
});

describe('OrderTimeline — the buyer view', () => {
    it('shows what it was given, with no actor and no staff badge', async () => {
        signIn(false);

        const { wrapper } = await mountTimeline(BUYER_ROWS);

        expect(wrapper.findAll('[data-test="order-timeline-entry"]')).toHaveLength(2);
        expect(wrapper.find('[data-test="order-timeline-actor"]').exists()).toBe(false);
        expect(wrapper.find('[data-test="order-timeline-staff-only"]').exists()).toBe(false);
    });

    it('says so when nothing has happened yet', async () => {
        signIn(false);

        const { wrapper } = await mountTimeline([]);

        expect(wrapper.find('[data-test="order-timeline-empty"]').exists()).toBe(true);
    });
});

describe('OrderTimeline — reading', () => {
    it('reads again when the order moves, and not otherwise', async () => {
        signIn(false);
        const { wrapper, fetchTimeline } = await mountTimeline(BUYER_ROWS);
        expect(fetchTimeline).toHaveBeenCalledTimes(1);

        await wrapper.setProps({ refreshKey: 'a' });
        expect(fetchTimeline).toHaveBeenCalledTimes(1);

        await wrapper.setProps({ refreshKey: 'b' });
        expect(fetchTimeline).toHaveBeenCalledTimes(2);
    });

    it('blocks in place with the failure instead of showing an empty history', async () => {
        signIn(false);
        vi.spyOn(useOrdersStore(), 'fetchTimeline').mockRejectedValue({
            status: 404,
            errors: [{ message: 'Order not found' }]
        });

        const wrapper = mount(OrderTimeline, {
            props: { orderId: 'o1' },
            global: { plugins: [vuetify, i18n] }
        });
        await flushPromises();

        expect(wrapper.get('[data-test="order-timeline-error"]').text()).toContain(
            'Order not found'
        );
        expect(wrapper.find('[data-test="order-timeline-empty"]').exists()).toBe(false);
    });
});

describe('OrderTimeline — leaving a staff note', () => {
    it('shows the box, with the privacy warning, to a holder of update:Order', async () => {
        signIn(true, true);

        const { wrapper } = await mountTimeline(STAFF_ROWS);

        expect(wrapper.find('[data-test="order-timeline-note-form"]').exists()).toBe(true);
        expect(wrapper.text()).toContain(
            "Customers don't see this on their order, but it is included if they request their data."
        );
    });

    it.each([
        ['staff who can only read', true],
        ['a buyer', false]
    ])('shows no box to %s', async (_who, staff) => {
        signIn(staff);

        const { wrapper } = await mountTimeline(staff ? STAFF_ROWS : BUYER_ROWS);

        expect(wrapper.find('[data-test="order-timeline-note-form"]').exists()).toBe(false);
    });

    it('sends the trimmed text, clears the box and reads the history again', async () => {
        signIn(true, true);
        const addNote = vi
            .spyOn(useOrdersStore(), 'addNote')
            .mockResolvedValue({ ...STAFF_ROWS[2], id: 'e4', type: 'note_added', data: {} });
        const fetchOrder = vi.spyOn(useOrdersStore(), 'fetchOrder').mockResolvedValue(undefined);
        const { wrapper, fetchTimeline } = await mountTimeline(STAFF_ROWS);

        await wrapper.get('[data-test="order-timeline-note-text"] textarea').setValue('  Called  ');
        await wrapper.get('[data-test="order-timeline-note-form"]').trigger('submit');
        await flushPromises();

        expect(addNote).toHaveBeenCalledExactlyOnceWith('o1', 'Called');
        expect(fetchTimeline).toHaveBeenCalledTimes(2);
        /**
         * The note's path sits under the order's, so the transport forgot the order's tag: the order
         * is read again to hand it back.
         */
        expect(fetchOrder).toHaveBeenCalledExactlyOnceWith('o1', { forced: true });
        const box = wrapper.get<HTMLTextAreaElement>(
            '[data-test="order-timeline-note-text"] textarea'
        );
        expect(box.element.value).toBe('');
    });

    it('keeps the text and shows the refusal beside the box when the write fails', async () => {
        signIn(true, true);
        vi.spyOn(useOrdersStore(), 'addNote').mockRejectedValue({
            status: 429,
            errors: [{ message: 'Too many requests' }]
        });
        const { wrapper, fetchTimeline } = await mountTimeline(STAFF_ROWS);

        await wrapper.get('[data-test="order-timeline-note-text"] textarea').setValue('Called');
        await wrapper.get('[data-test="order-timeline-note-form"]').trigger('submit');
        await flushPromises();

        expect(wrapper.get('[data-test="order-timeline-note-error"]').text()).toContain(
            'Too many requests'
        );
        expect(fetchTimeline).toHaveBeenCalledTimes(1);
        const box = wrapper.get<HTMLTextAreaElement>(
            '[data-test="order-timeline-note-text"] textarea'
        );
        expect(box.element.value).toBe('Called');
    });

    it('does not send an empty note', async () => {
        signIn(true, true);
        const addNote = vi.spyOn(useOrdersStore(), 'addNote');
        const { wrapper } = await mountTimeline(STAFF_ROWS);

        await wrapper.get('[data-test="order-timeline-note-text"] textarea').setValue('   ');
        await wrapper.get('[data-test="order-timeline-note-form"]').trigger('submit');

        expect(addNote).not.toHaveBeenCalled();
    });
});

describe('OrderTimeline — withdrawing a note’s text', () => {
    /**
     * A history with one note that still has its text and one already withdrawn.
     */
    const NOTE_ROWS: OrderTimelineEntry[] = [
        {
            id: 'n1',
            at: '2026-10-03T09:00:00.000Z',
            type: 'note_added',
            audience: 'staff',
            actor: 'u9',
            text: 'Called the buyer',
            data: {}
        },
        {
            id: 'n2',
            at: '2026-10-03T10:00:00.000Z',
            type: 'note_added',
            audience: 'staff',
            actor: 'u9',
            data: {}
        }
    ];

    it('offers the button only on a note that still has text, to a holder of update:Order', async () => {
        signIn(true, true);

        const { wrapper } = await mountTimeline([...STAFF_ROWS, ...NOTE_ROWS]);

        const rows = wrapper.findAll('[data-test="order-timeline-entry"]');
        expect(
            rows.map((row) => row.find('[data-test="order-timeline-note-remove"]').exists())
        ).toEqual([false, false, false, true, false]);
    });

    it('offers no button to staff who can only read', async () => {
        signIn(true);

        const { wrapper } = await mountTimeline(NOTE_ROWS);

        expect(wrapper.find('[data-test="order-timeline-note-remove"]').exists()).toBe(false);
    });

    it('removes that note’s text and reads the history again', async () => {
        signIn(true, true);
        const deleteNote = vi.spyOn(useOrdersStore(), 'deleteNote').mockResolvedValue();
        const fetchOrder = vi.spyOn(useOrdersStore(), 'fetchOrder').mockResolvedValue(undefined);
        const { wrapper, fetchTimeline } = await mountTimeline(NOTE_ROWS);

        await wrapper.get('[data-test="order-timeline-note-remove"]').trigger('click');
        await flushPromises();

        expect(deleteNote).toHaveBeenCalledExactlyOnceWith('o1', 'n1');
        expect(fetchTimeline).toHaveBeenCalledTimes(2);
        expect(fetchOrder).toHaveBeenCalledExactlyOnceWith('o1', { forced: true });
    });

    it('shows the refusal beside the row and does not read again when the call fails', async () => {
        signIn(true, true);
        vi.spyOn(useOrdersStore(), 'deleteNote').mockRejectedValue({
            status: 429,
            errors: [{ message: 'Too many requests' }]
        });
        const { wrapper, fetchTimeline } = await mountTimeline(NOTE_ROWS);

        await wrapper.get('[data-test="order-timeline-note-remove"]').trigger('click');
        await flushPromises();

        const row = wrapper.get('[data-test="order-timeline-entry"]');
        expect(row.get('[data-test="order-timeline-note-remove-error"]').text()).toContain(
            'Too many requests'
        );
        expect(fetchTimeline).toHaveBeenCalledTimes(1);
    });
});

describe('OrderTimeline — older rows', () => {
    /** Two pages, newest first: page 1 holds the two newest rows, page 2 the oldest. */
    const NEWEST = [STAFF_ROWS[2], STAFF_ROWS[1]];
    const OLDEST = [STAFF_ROWS[0]];

    it('offers "show older" only while a page is left', async () => {
        signIn(true);
        vi.spyOn(useOrdersStore(), 'fetchTimeline').mockResolvedValue(pageOf(NEWEST, 1, 2));
        const paged = mount(OrderTimeline, {
            props: { orderId: 'o1' },
            global: { plugins: [vuetify, i18n] }
        });
        await flushPromises();

        const { wrapper: whole } = await mountTimeline(STAFF_ROWS);

        expect(paged.find('[data-test="order-timeline-older"]').exists()).toBe(true);
        expect(whole.find('[data-test="order-timeline-older"]').exists()).toBe(false);
    });

    it('appends the next page below the rows, asking for page 2, then hides the button', async () => {
        signIn(true);
        const fetchTimeline = vi
            .spyOn(useOrdersStore(), 'fetchTimeline')
            .mockResolvedValueOnce(pageOf(NEWEST, 1, 2))
            .mockResolvedValueOnce(pageOf(OLDEST, 2, 2));
        const wrapper = mount(OrderTimeline, {
            props: { orderId: 'o1' },
            global: { plugins: [vuetify, i18n] }
        });
        await flushPromises();

        await wrapper.get('[data-test="order-timeline-older"]').trigger('click');
        await flushPromises();

        expect(fetchTimeline).toHaveBeenLastCalledWith('o1', 2);
        expect(
            wrapper
                .findAll('[data-test="order-timeline-entry"]')
                .map((row) => row.attributes('data-type'))
        ).toEqual(['status_overridden', 'paid', 'created']);
        expect(wrapper.find('[data-test="order-timeline-older"]').exists()).toBe(false);
    });

    it('skips a row the older page repeats because the history grew at its head', async () => {
        signIn(true);
        vi.spyOn(useOrdersStore(), 'fetchTimeline')
            .mockResolvedValueOnce(pageOf(NEWEST, 1, 2))
            .mockResolvedValueOnce(pageOf([STAFF_ROWS[1], ...OLDEST], 2, 2));
        const wrapper = mount(OrderTimeline, {
            props: { orderId: 'o1' },
            global: { plugins: [vuetify, i18n] }
        });
        await flushPromises();

        await wrapper.get('[data-test="order-timeline-older"]').trigger('click');
        await flushPromises();

        expect(wrapper.findAll('[data-test="order-timeline-entry"]')).toHaveLength(3);
    });

    it('goes back to the newest page when the order moves', async () => {
        signIn(true);
        const fetchTimeline = vi
            .spyOn(useOrdersStore(), 'fetchTimeline')
            .mockResolvedValueOnce(pageOf(NEWEST, 1, 2))
            .mockResolvedValueOnce(pageOf(OLDEST, 2, 2))
            .mockResolvedValueOnce(pageOf(NEWEST, 1, 2));
        const wrapper = mount(OrderTimeline, {
            props: { orderId: 'o1', refreshKey: 'a' },
            global: { plugins: [vuetify, i18n] }
        });
        await flushPromises();
        await wrapper.get('[data-test="order-timeline-older"]').trigger('click');
        await flushPromises();

        await wrapper.setProps({ refreshKey: 'b' });
        await flushPromises();

        expect(fetchTimeline).toHaveBeenLastCalledWith('o1');
        expect(wrapper.findAll('[data-test="order-timeline-entry"]')).toHaveLength(2);
        expect(wrapper.find('[data-test="order-timeline-older"]').exists()).toBe(true);
    });

    it('keeps the rows and shows the failure beside the button when the older page fails', async () => {
        signIn(true);
        vi.spyOn(useOrdersStore(), 'fetchTimeline')
            .mockResolvedValueOnce(pageOf(NEWEST, 1, 2))
            .mockRejectedValueOnce({ status: 500, errors: [{ message: 'Boom' }] });
        const wrapper = mount(OrderTimeline, {
            props: { orderId: 'o1' },
            global: { plugins: [vuetify, i18n] }
        });
        await flushPromises();

        await wrapper.get('[data-test="order-timeline-older"]').trigger('click');
        await flushPromises();

        expect(wrapper.get('[data-test="order-timeline-older-error"]').text()).toContain('Boom');
        expect(wrapper.findAll('[data-test="order-timeline-entry"]')).toHaveLength(2);
        expect(wrapper.find('[data-test="order-timeline-older"]').exists()).toBe(true);
    });
});
