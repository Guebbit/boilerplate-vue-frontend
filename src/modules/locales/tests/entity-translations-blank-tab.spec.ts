// requires-module: locales
/**
 * @module
 * A second language only looked at: the tab left blank is not sent, so it cannot make the API
 * refuse the save, and a save with nothing to send says nothing.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { defineComponent, h } from 'vue';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import EntityTranslations from '../views/EntityTranslations.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

// The hint is read as text, so the module's dictionary has to be in the i18n instance.
wireModulesIntoCore();

/** The store calls the screen makes, as spies the tests can count. */
const store = vi.hoisted(() => ({
    fetchEntityTranslations: vi.fn(),
    saveEntityTranslations: vi.fn()
}));

vi.mock('vue-router', async (importOriginal) => ({
    ...(await importOriginal<typeof import('vue-router')>()),
    useRoute: () => ({ params: { entityType: 'note', id: 'n1' } })
}));

vi.mock('@/infrastructure/session.ts', () => ({
    useSessionStore: () => ({ can: () => true, isAuth: true })
}));

vi.mock('../store.ts', async () => {
    const { ref } = await import('vue');
    return {
        useLocalesStore: () => ({
            capabilities: ref([]),
            fallbackLocale: ref('en'),
            fetchLanguages: () => Promise.resolve([]),
            ...store
        })
    };
});

/** The tab bar is not under test: an inert stand-in the cases open a tab through. */
const renderEmpty = () => h('div');

const TabsStub = defineComponent({ emits: ['add', 'remove'], setup: () => renderEmpty });

/** The screen for a note with the given stored translations. */
const mountWith = (translations: { locale: string; fields: { title: string } }[]) => {
    store.fetchEntityTranslations.mockResolvedValue({
        fields: ['title'],
        source: { fields: { title: 'Shoe' }, digest: 'd1' },
        translations: translations.map((row) => ({ ...row, outdated: false }))
    });
    const wrapper = mount(EntityTranslations, {
        global: {
            plugins: [vuetify, i18n],
            stubs: { TranslationTabs: TabsStub, RouterLink: true }
        }
    });
    return flushPromises().then(() => wrapper);
};

/** Opens a language tab, types nothing, and presses Save. */
const lookAtSpanishAndSave = (wrapper: Awaited<ReturnType<typeof mountWith>>) => {
    wrapper.findComponent(TabsStub).vm.$emit('add', 'es');
    return flushPromises()
        .then(() => wrapper.get('[data-test=entity-translations-save]').trigger('click'))
        .then(flushPromises);
};

beforeEach(() => {
    setActivePinia(createPinia());
    store.fetchEntityTranslations.mockReset();
    store.saveEntityTranslations.mockReset().mockResolvedValue(undefined);
    return loadLocale('en');
});

describe('EntityTranslations — a tab opened and left blank', () => {
    it('is not sent with the languages that hold text', () =>
        mountWith([{ locale: 'it', fields: { title: 'Scarpa' } }])
            .then(lookAtSpanishAndSave)
            .then(() => {
                expect(store.saveEntityTranslations).toHaveBeenCalledWith('note', 'n1', {
                    it: { fields: { title: 'Scarpa' }, origin: 'human' }
                });
            }));

    it('sends nothing and claims no save when it is all there is', () =>
        mountWith([])
            .then(lookAtSpanishAndSave)
            .then(() => {
                expect(store.saveEntityTranslations).not.toHaveBeenCalled();
                expect(useNotificationsStore().messages).toHaveLength(0);
            }));

    it('says under the field what a blank does', () =>
        mountWith([{ locale: 'it', fields: { title: '' } }]).then((wrapper) => {
            expect(wrapper.text()).toContain(
                'Left blank: this text is removed. A required text cannot be blank: close the tab to remove the translation.'
            );
        }));
});
