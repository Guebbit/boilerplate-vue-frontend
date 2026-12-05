/**
 * @module
 * The profile's "who opened my data" card: a kind of record this build words shows its own words, a
 * kind it does not shows the server's sentence, an empty list says nobody did, a failed read says
 * so on the card, and a second page is read when the pager moves.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { listAccountConsultations } from '@api';
import ProfileConsultations from '../components/ProfileConsultations.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listAccountConsultations: vi.fn()
}));

/** One consultation, as the server answers it. */
const consultation = (targetType: string, purpose: string) => ({
    timestamp: '2026-05-01T10:00:00.000Z',
    targetType,
    targetId: 'u1',
    purpose
});

/** A page of the answer. */
const pageOf = (items: ReturnType<typeof consultation>[], totalPages = 1) =>
    Promise.resolve({
        windowDays: 90,
        items,
        meta: { page: 1, pageSize: 5, totalItems: items.length, totalPages }
    });

/** Mounts the card and waits for its first read. */
const mountCard = () => {
    const wrapper = mount(ProfileConsultations, { global: { plugins: [vuetify, i18n] } });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('ProfileConsultations', () => {
    it('words a kind of record this build knows, and says the window', async () => {
        vi.mocked(listAccountConsultations).mockReturnValue(
            pageOf([consultation('user', 'handling your account')])
        );

        const wrapper = await mountCard();

        expect(wrapper.get('[data-test=consultation-row]').text()).toContain(
            'Your account, to handle it'
        );
        expect(wrapper.get('[data-test=profile-consultations]').text()).toContain('90 days');
        expect(listAccountConsultations).toHaveBeenCalledWith({ page: 1, pageSize: 5 });
    });

    it('shows the server’s own sentence for a kind it has no words for', async () => {
        vi.mocked(listAccountConsultations).mockReturnValue(
            pageOf([consultation('parcel', 'handling your parcel')])
        );

        const wrapper = await mountCard();

        expect(wrapper.get('[data-test=consultation-row]').text()).toContain(
            'handling your parcel'
        );
    });

    it('says nobody opened the data when the list is empty', async () => {
        vi.mocked(listAccountConsultations).mockReturnValue(pageOf([]));

        const wrapper = await mountCard();

        expect(wrapper.find('[data-test=consultation-row]').exists()).toBe(false);
        expect(wrapper.find('[data-test=consultations-empty]').exists()).toBe(true);
    });

    it('says the list could not be loaded, and not that nobody looked', async () => {
        vi.mocked(listAccountConsultations).mockRejectedValue(
            aProblem(500, [{ code: 'STUB_ERROR', message: 'The server failed' }])
        );

        const wrapper = await mountCard();

        expect(wrapper.find('[data-test=consultations-error]').exists()).toBe(true);
        expect(wrapper.find('[data-test=consultations-empty]').exists()).toBe(false);
    });

    it('reads the next page when the pager moves', async () => {
        vi.mocked(listAccountConsultations).mockReturnValue(pageOf([consultation('user', 'x')], 2));
        const wrapper = await mountCard();

        await wrapper.get('[data-test=pagination] button[aria-label*="Next"]').trigger('click');
        await flushPromises();

        expect(listAccountConsultations).toHaveBeenLastCalledWith({ page: 2, pageSize: 5 });
    });
});
