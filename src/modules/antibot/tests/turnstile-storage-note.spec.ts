/**
 * `TurnstileStorageNote` — names Cloudflare as a third party under the privacy page's storage
 * table, only when the human check is Turnstile.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import TurnstileStorageNote from '../components/TurnstileStorageNote.vue';
import { fetchAntibotConfig } from '../config.ts';
import vuetify from '@/ui/vuetify';

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return { ...actual, useI18n: () => ({ t: (key: string) => key }) };
});
vi.mock('../config.ts', () => ({ fetchAntibotConfig: vi.fn() }));

/**
 * A provider answer, with the rest of the antibot member the note does not read.
 *
 * @param provider - the active provider
 */
const config = (provider: string) => ({
    provider,
    parameters: {},
    rungs: { identityBudgets: true as const, emailPolicy: 'off' as const }
});

/**
 * Mounts the note, once the provider read has settled.
 */
const mountNote = () => {
    const wrapper = mount(TurnstileStorageNote, { global: { plugins: [vuetify] } });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => {
    vi.mocked(fetchAntibotConfig).mockReset();
});

describe('TurnstileStorageNote', () => {
    it('names Cloudflare only when the human check is Turnstile', () => {
        vi.mocked(fetchAntibotConfig).mockResolvedValue(config('none'));
        return mountNote().then((other) => {
            expect(other.find('[data-test="browser-storage-turnstile"]').exists()).toBe(false);

            vi.mocked(fetchAntibotConfig).mockResolvedValue(config('turnstile'));
            return mountNote().then((turnstile) => {
                expect(turnstile.find('[data-test="browser-storage-turnstile"]').exists()).toBe(
                    true
                );
            });
        });
    });

    it('leaves the note out when the provider could not be read', () => {
        vi.mocked(fetchAntibotConfig).mockRejectedValue(new Error('no config'));
        return mountNote().then((wrapper) => {
            expect(wrapper.find('[data-test="browser-storage-turnstile"]').exists()).toBe(false);
        });
    });
});
