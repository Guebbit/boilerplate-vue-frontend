/**
 * @module
 * The sign-in-wrap notice beside the provider buttons: a first sign-in with a provider creates the
 * account, so the terms must be in front of the visitor there. With providers, the notice and both
 * links render; with none, nothing renders at all.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import OAuthButtons from '../components/OAuthButtons.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { resetConfig } from '@/infrastructure/config.ts';

wireModulesIntoCore();

/** Which providers the mocked `GET /config` answers with, set per test. */
let providers: string[] = [];

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                configAnswer({ oauthProviders: providers })
            )
        )
    )
}));

vi.mock('vue-router', () => ({
    RouterLink: { props: ['to'], template: '<a><slot /></a>' },
    useRoute: () => ({ fullPath: '/', params: {}, query: {} }),
    useRouter: () => ({ push: vi.fn(), replace: vi.fn(), hasRoute: () => true })
}));

/** Mounts the block and waits out the provider fetch. */
const mountBlock = () => {
    const wrapper = mount(OAuthButtons, { global: { plugins: [createPinia(), vuetify, i18n] } });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => {
    resetConfig();
    return loadLocale('en').then(() => (i18n.global.locale.value = 'en'));
});

describe('OAuthButtons', () => {
    it('shows the notice with a link to the terms and one to the privacy notice', () => {
        providers = ['google'];

        return mountBlock().then((wrapper) => {
            const notice = wrapper.get('[data-test=oauth-terms-notice]');
            expect(notice.text()).toContain('agree to the');
            expect(notice.text()).toContain('have read the');
            expect(notice.findAll('a')).toHaveLength(2);
        });
    });

    it('opens both legal links in a new tab, and says so, so the form is not lost', () => {
        providers = ['google'];

        return mountBlock().then((wrapper) => {
            const links = wrapper.get('[data-test=oauth-terms-notice]').findAll('a');
            expect(links).toHaveLength(2);
            for (const link of links) {
                expect(link.attributes()).toMatchObject({ target: '_blank', rel: 'noopener' });
                expect(link.text()).toContain(' (opens in a new tab)');
            }
        });
    });

    it('says it in Italian too', () => {
        providers = ['google'];

        return loadLocale('it')
            .then(() => (i18n.global.locale.value = 'it'))
            .then(mountBlock)
            .then((wrapper) => {
                expect(wrapper.get('[data-test=oauth-terms-notice] a').text()).toContain(
                    '(si apre in una nuova scheda)'
                );
            });
    });

    it('renders nothing when no provider is enabled', () => {
        providers = [];

        return mountBlock().then((wrapper) => {
            expect(wrapper.find('[data-test=oauth-terms-notice]').exists()).toBe(false);
            expect(wrapper.find('[data-test=oauth-google]').exists()).toBe(false);
        });
    });
});
