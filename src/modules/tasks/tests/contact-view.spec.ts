/**
 * @module
 * Mounts the real contact page: an order page's link pre-fills the category and the order number,
 * a link naming something the contract does not know is ignored, and what the visitor leaves
 * alone is not sent. `submitContact` is spied at the tasks store.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import Contact from '../views/Contact.vue';
import { useTasksStore } from '../store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { resetConfig } from '@/infrastructure/config.ts';
import {
    provideHumanChecks,
    solvedHumanCheck
} from '../../../../tests/support/unit/human-check-stub.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';

wireModulesIntoCore();

/**
 * The page reads the support address from `GET /config`; the store call is spied, so this is the
 * only request the page makes.
 */
vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                configAnswer({ supportEmail: 'help@shop.example' })
            )
        )
    )
}));

/** What the widget would emit once solved. */
const SOLVED_TOKEN = 'contact-token';

/**
 * The real app router — the page reads the address it was opened on.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        {
            path: '/:locale',
            component: RouterView,
            children: collectModuleRoutes(enabledModules)
        }
    ]
});

/**
 * The same router in a build with no `site` module: no privacy page to point to.
 */
const routerWithoutSite = createRouter({
    history: createMemoryHistory(),
    routes: [
        {
            path: '/:locale',
            component: RouterView,
            children: collectModuleRoutes(enabledModules.filter(({ name }) => name !== 'site'))
        }
    ]
});

/**
 * Opens the page on `address` and mounts it, with the store call spied BEFORE mount.
 *
 * @param address - the path and query the visitor arrived on
 * @param humanChecks - what modules contribute to the `human-check` slot; none is a build without `antibot`
 * @param usedRouter - the router the page mounts under; the full build's by default
 * @returns The wrapper and the spy each case configures.
 */
const openContact = (
    address: string,
    humanChecks = [solvedHumanCheck(SOLVED_TOKEN)],
    usedRouter = router
) => {
    const submit = vi.spyOn(useTasksStore(), 'submitContact').mockResolvedValue(undefined);

    return usedRouter
        .push(address)
        .then(() => usedRouter.isReady())
        .then(() => ({
            submit,
            wrapper: mount(Contact, {
                global: {
                    plugins: [usedRouter, vuetify, i18n],
                    provide: provideHumanChecks(humanChecks)
                }
            })
        }));
};

/**
 * Fills the required fields and submits.
 *
 * @param wrapper - the mounted page
 */
const fillAndSend = (wrapper: Awaited<ReturnType<typeof openContact>>['wrapper']) =>
    wrapper
        .get('[data-test=contact-email] input')
        .setValue('ada@example.com')
        .then(() => wrapper.get('[data-test=contact-subject] input').setValue('About my order'))
        .then(() =>
            wrapper
                .get('[data-test=contact-message] textarea')
                .setValue('Please cancel it, thanks.')
        )
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

beforeEach(() => {
    resetConfig();
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('Contact', () => {
    it('arrives filled in from an order page’s link', () =>
        openContact('/en/contact?category=account&reference=ORD-1042')
            .then(({ wrapper, submit }) => fillAndSend(wrapper).then(() => submit))
            .then((submit) => {
                const sent = vi.mocked(submit).mock.calls[0]?.[0];

                expect(sent).toMatchObject({ category: 'account', reference: 'ORD-1042' });
            }));

    it('ignores a category the contract does not know', () =>
        openContact('/en/contact?category=refunds-please')
            .then(({ wrapper, submit }) => fillAndSend(wrapper).then(() => submit))
            .then((submit) => {
                const sent = vi.mocked(submit).mock.calls[0]?.[0];

                expect(sent?.category).toBeUndefined();
            }));

    it('sends neither when the visitor chose nothing and the link named nothing', () =>
        openContact('/en/contact')
            .then(({ wrapper, submit }) => fillAndSend(wrapper).then(() => submit))
            .then((submit) => {
                const sent = vi.mocked(submit).mock.calls[0]?.[0];

                expect(sent).toBeDefined();
                expect(sent?.category).toBeUndefined();
                expect(sent?.reference).toBeUndefined();
            }));

    it('offers the support address and a privacy line under the form', () =>
        openContact('/en/contact')
            .then(({ wrapper }) => flushPromises().then(() => wrapper))
            .then((wrapper) => {
                const line = wrapper.get('[data-test=contact-write-to-us]');

                expect(line.text()).toContain('help@shop.example');
                expect(line.get('a').attributes('href')).toBe('mailto:help@shop.example');
                expect(wrapper.get('[data-test=contact-privacy-line]').find('a').exists()).toBe(
                    true
                );
            }));

    it('leaves the privacy sentence out of a build with no privacy page to point to', () =>
        openContact('/en/contact', [solvedHumanCheck(SOLVED_TOKEN)], routerWithoutSite).then(
            ({ wrapper }) => {
                expect(wrapper.find('[data-test=contact-privacy-line]').exists()).toBe(false);
            }
        ));

    it('tells the visitor where the answer will go: the address they typed', () =>
        openContact('/en/contact')
            .then(({ wrapper }) => fillAndSend(wrapper))
            .then(() => {
                const shown = useNotificationsStore().messages.map(({ message }) => message);

                expect(shown.join(' ')).toContain('answer at ada@example.com');
            }));

    it('sends the token the human check emitted as antibot-challenge-token', () =>
        openContact('/en/contact')
            .then(({ wrapper, submit }) => fillAndSend(wrapper).then(() => submit))
            .then((submit) => {
                expect(vi.mocked(submit).mock.calls[0]?.[1]?.headers).toMatchObject({
                    'antibot-challenge-token': SOLVED_TOKEN
                });
            }));

    it('sends no header when no module contributes a human check', () =>
        openContact('/en/contact', [])
            .then(({ wrapper, submit }) => fillAndSend(wrapper).then(() => submit))
            .then((submit) => {
                // The form was sent, just with no token.
                expect(submit).toHaveBeenCalledOnce();
                expect(vi.mocked(submit).mock.calls[0]?.[1]).toBeUndefined();
            }));
});
