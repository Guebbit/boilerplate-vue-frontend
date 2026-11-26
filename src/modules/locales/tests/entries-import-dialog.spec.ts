/**
 * @module
 * Mounts the import dialog directly, stubbing Vuetify's `v-dialog` shell so its content renders
 * regardless of open state — the confirmation gate under test lives in the component's own
 * script, not in the overlay Vuetify manages. `useDialogStore` runs for real: `store.answer()` is
 * how a person's accept/decline in the confirmation prompt reaches this component, the same
 * contract `tests/unit/ui/dialog.spec.ts` pins.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import EntriesImportDialog from '../components/EntriesImportDialog.vue';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import type { LocaleAppDescriptor } from '@types';
import { LocaleAppKind } from '@api';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { nextRenderTick } from '../../../../tests/support/unit/mounted-vm.ts';

wireModulesIntoCore();

/** The app the dialog imports into. */
const APP: LocaleAppDescriptor = {
    id: 'demo-be',
    label: 'Demo backend',
    kind: LocaleAppKind.backend
};

/** A well-formed import payload. */
const VALID_JSON = JSON.stringify({ generic: { 'error-internal': 'Oops' } });

/**
 * Mounts the dialog closed, then opens it via `v-model` — the same transition a real visit makes,
 * and the one `watch(isOpen, ...)` resets `mode` to `merge` and `app` to its default on.
 *
 * @returns The mounted wrapper.
 */
const mountDialog = () => {
    const wrapper = mount(EntriesImportDialog, {
        props: { modelValue: false, apps: [APP] },
        global: {
            plugins: [vuetify, i18n],
            stubs: { VDialog: { template: '<div><slot /></div>' } }
        }
    });
    return wrapper.setProps({ modelValue: true }).then(() => wrapper);
};

/**
 * Fills the paste area with valid JSON and picks the given mode.
 *
 * @param wrapper - The mounted dialog.
 * @param mode - Which radio to select.
 */
const fillForm = (wrapper: Awaited<ReturnType<typeof mountDialog>>, mode: 'merge' | 'replace') =>
    wrapper
        .get('[data-test=import-json] textarea')
        .setValue(VALID_JSON)
        .then(() => wrapper.get(`input[value=${mode}]`).setValue());

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('a replace-mode import', () => {
    it('emits nothing when the confirmation is dismissed', () =>
        mountDialog()
            .then((wrapper) => fillForm(wrapper, 'replace').then(() => wrapper))
            .then((wrapper) =>
                wrapper
                    .get('form')
                    .trigger('submit')
                    .then(() => wrapper)
            )
            .then((wrapper) => {
                return Promise.resolve().then(() => {
                    useDialogStore().answer(false);
                    return nextRenderTick(wrapper).then(() => {
                        expect(wrapper.emitted('import')).toBeUndefined();
                    });
                });
            }));

    it('emits the import once the confirmation is accepted', () =>
        mountDialog()
            .then((wrapper) => fillForm(wrapper, 'replace').then(() => wrapper))
            .then((wrapper) =>
                wrapper
                    .get('form')
                    .trigger('submit')
                    .then(() => wrapper)
            )
            .then((wrapper) => {
                return Promise.resolve().then(() => {
                    useDialogStore().answer(true);
                    /**
                     * Two hops: `confirm()`'s promise resolving, then `handleImport`'s own
                     * `.then()` that emits — one `$nextTick()` lands between them, not after both.
                     */
                    return nextRenderTick(wrapper)
                        .then(() => nextRenderTick(wrapper))
                        .then(() => {
                            const emitted = wrapper.emitted<[unknown]>('import');
                            expect(emitted).toHaveLength(1);
                            expect(emitted?.[0]?.[0]).toMatchObject({
                                mode: 'replace',
                                app: APP.id
                            });
                        });
                });
            }));
});

describe('a dictionary that names one key twice once flattened', () => {
    it('shows the error naming the key and emits nothing', () =>
        mountDialog()
            .then((wrapper) =>
                wrapper
                    .get('[data-test=import-json] textarea')
                    .setValue(JSON.stringify({ 'a.b': 'x', a: { b: 'y' } }))
                    .then(() => wrapper)
            )
            .then((wrapper) =>
                wrapper
                    .get('form')
                    .trigger('submit')
                    .then(() => {
                        expect(wrapper.text()).toContain('a.b');
                        expect(wrapper.emitted('import')).toBeUndefined();
                    })
            ));
});

describe('a merge-mode import', () => {
    it('warns about overwriting a colleague, then emits once it is accepted', () =>
        mountDialog()
            .then((wrapper) => fillForm(wrapper, 'merge').then(() => wrapper))
            .then((wrapper) =>
                wrapper
                    .get('form')
                    .trigger('submit')
                    .then(() => wrapper)
            )
            .then((wrapper) => {
                const { queue } = useDialogStore();
                expect(queue).toHaveLength(1);
                expect(queue[0]?.message).toContain("colleague's recent edits");
                expect(wrapper.emitted('import')).toBeUndefined();
                useDialogStore().answer(true);
                return nextRenderTick(wrapper)
                    .then(() => nextRenderTick(wrapper))
                    .then(() => {
                        const emitted = wrapper.emitted<[unknown]>('import');
                        expect(emitted).toHaveLength(1);
                        expect(emitted?.[0]?.[0]).toMatchObject({ mode: 'merge' });
                    });
            }));

    it('emits nothing when the warning is dismissed', () =>
        mountDialog()
            .then((wrapper) => fillForm(wrapper, 'merge').then(() => wrapper))
            .then((wrapper) =>
                wrapper
                    .get('form')
                    .trigger('submit')
                    .then(() => wrapper)
            )
            .then((wrapper) => {
                useDialogStore().answer(false);
                return nextRenderTick(wrapper).then(() => {
                    expect(wrapper.emitted('import')).toBeUndefined();
                });
            }));
});
