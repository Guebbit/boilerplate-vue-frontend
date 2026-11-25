/**
 * @module
 * The signed-in cart while its first read is out. The cart is not empty yet, it is unknown: the
 * page holds the finished page's room, so the footer below it does not drop when the lines land
 * (Core Web Vitals, CLS).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { getCart } from '@api';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { loadLocale } from '@/i18n';
import { asStub } from '../../../../tests/support/stub.ts';
import { gate, answered, type Answer } from '../../../../tests/support/unit/async-answers.ts';
import { aCart } from './cart-fixtures.ts';
import { mountCartPage, router } from './mount-cart-page.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    getCart: vi.fn()
}));

beforeEach(() => {
    sessionStorage.clear();
    vi.resetAllMocks();
    setActivePinia(createPinia());
    useSessionStore().viewer = asStub<SessionViewer>({ id: 'u1', email: 'u1@example.com' });
    return loadLocale('en').then(() => router.push('/en/cart').then(() => router.isReady()));
});

describe('the cart before its first read answers', () => {
    it('shows the reserved skeleton, neither the empty state nor the lines', async () => {
        vi.mocked(getCart).mockReturnValue(gate<Answer<typeof getCart>>().promise);

        const { wrapper } = await mountCartPage();

        expect(wrapper.find('[data-test=cart-skeleton]').exists()).toBe(true);
        expect(wrapper.text()).not.toContain('empty');
        expect(wrapper.find('[data-test=cart-checkout]').exists()).toBe(false);
    });

    it('swaps the skeleton for the lines once the read answers', async () => {
        const read = gate<Answer<typeof getCart>>();
        vi.mocked(getCart).mockReturnValue(read.promise);
        const { wrapper } = await mountCartPage();

        read.resolve(answered(aCart([['p1', 2]])));
        await flushPromises();

        expect(wrapper.find('[data-test=cart-skeleton]').exists()).toBe(false);
        expect(wrapper.find('[data-test=cart-checkout]').exists()).toBe(true);
    });

    it('settles into the empty state when the read says the cart is empty', async () => {
        vi.mocked(getCart).mockResolvedValue(answered(aCart([])));

        const { wrapper } = await mountCartPage();

        expect(wrapper.find('[data-test=cart-skeleton]').exists()).toBe(false);
        expect(wrapper.find('[data-test=cart-checkout]').exists()).toBe(false);
        expect(wrapper.text()).toContain('Your cart is empty');
    });

    it('shows no skeleton on a revisit, when the store already holds a cart', async () => {
        vi.mocked(getCart).mockReturnValue(gate<Answer<typeof getCart>>().promise);

        const { wrapper } = await mountCartPage(aCart([['p1', 2]]));

        expect(wrapper.find('[data-test=cart-skeleton]').exists()).toBe(false);
        expect(wrapper.find('[data-test=cart-checkout]').exists()).toBe(true);
    });
});
