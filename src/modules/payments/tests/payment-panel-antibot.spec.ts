/**
 * @module
 * The payment panel carries a human-check token like Login does: the widget shows only after the
 * backend refuses a confirm for want of one, and the token rides the retry. The widget is stubbed;
 * its own branching is `src/modules/antibot/tests/human-check.spec.ts`'s job.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import PaymentPanel from '../components/PaymentPanel.vue';
import { usePaymentsStore } from '../store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    provideHumanChecks,
    solvedHumanCheck
} from '../../../../tests/support/unit/human-check-stub.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/** What the widget would emit once solved. */
const SOLVED_TOKEN = 'payment-token';

/**
 * Mounts the panel with the given `human-check` contributions, `payForOrder` spied to refuse the
 * first attempt for want of a token.
 *
 * @param humanChecks - What modules contribute; none is a build without `antibot`.
 */
const mountPanel = (humanChecks = [solvedHumanCheck(SOLVED_TOKEN)]) => {
    const store = usePaymentsStore();
    store.methods = [{ id: 'card' }];
    vi.spyOn(store, 'fetchPaymentForOrder').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchMethods').mockResolvedValue([{ id: 'card' }]);
    const payForOrder = vi
        .spyOn(store, 'payForOrder')
        .mockRejectedValueOnce(
            aProblem(403, [
                { code: 'ANTIBOT_VERIFICATION_FAILED', message: 'Verification failed.' }
            ])
        )
        .mockRejectedValue(new Error('stop here'));
    const wrapper = mount(PaymentPanel, {
        props: { orderId: 'order-1', orderPayable: true },
        global: { plugins: [vuetify, i18n], provide: provideHumanChecks(humanChecks) }
    });
    return { payForOrder, wrapper };
};

/**
 * Presses "pay" twice: the first is refused, the second is the retry.
 *
 * @param wrapper - The mounted panel.
 */
const payTwice = (wrapper: ReturnType<typeof mountPanel>['wrapper']) => {
    const pay = () => wrapper.get('form').trigger('submit').then(flushPromises);
    return flushPromises().then(pay).then(pay);
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('PaymentPanel — the antibot header', () => {
    it('sends the token the human check emitted on the retry, and none on the first attempt', () => {
        const { payForOrder, wrapper } = mountPanel();

        return payTwice(wrapper).then(() => {
            expect(payForOrder.mock.calls[0]?.[2]).toBeUndefined();
            expect(payForOrder.mock.calls[1]?.[2]?.headers).toMatchObject({
                'antibot-challenge-token': SOLVED_TOKEN
            });
        });
    });

    it('sends no header when no module contributes a human check', () => {
        const { payForOrder, wrapper } = mountPanel([]);

        return payTwice(wrapper).then(() => {
            // Both attempts reached the store: the retry was sent, just with no token.
            expect(payForOrder).toHaveBeenCalledTimes(2);
            expect(payForOrder.mock.calls[1]?.[2]).toBeUndefined();
        });
    });
});
