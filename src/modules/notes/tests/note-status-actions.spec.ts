/**
 * @module
 * The injecting half of the provide/inject pair: it renders exactly the events the server flagged
 * open in `actions` (it decides none of its own), and asks the provider, never the store, to
 * make one.
 */
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import NoteStatusActions from '../components/NoteStatusActions.vue';
import { provideNote } from '../provided';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { Note } from '@types';
import type { NoteEvent } from '../store';
import { asStub } from '../../../../tests/support/stub.ts';

wireModulesIntoCore();

/**
 * Mounts the actions under a provider holding a draft note.
 *
 * @param open - The events the server flagged open, or `undefined` while the note loads.
 * @param changeStatus - What the provider does when asked.
 */
const mountUnder = (
    open: readonly NoteEvent[] | undefined,
    changeStatus: (next: NoteEvent) => Promise<unknown> = vi.fn().mockResolvedValue(undefined)
) => {
    const Provider = defineComponent({
        setup() {
            provideNote({
                note: ref(
                    open
                        ? asStub<Note>({
                              id: 'a',
                              status: 'draft',
                              actions: {
                                  publish: open.includes('publish'),
                                  archive: open.includes('archive'),
                                  unarchive: open.includes('unarchive'),
                                  update: true,
                                  delete: true
                              }
                          })
                        : undefined
                ),
                changeStatus
            });
        },
        render() {
            return h(NoteStatusActions);
        }
    });
    return loadLocale('en').then(() => mount(Provider, { global: { plugins: [vuetify, i18n] } }));
};

/**
 * The event each rendered button applies.
 *
 * @param wrapper - The mounted provider.
 */
const offered = (wrapper: Awaited<ReturnType<typeof mountUnder>>) =>
    wrapper.findAll('[data-test^=note-move-]').map((button) => button.attributes('data-test'));

describe('NoteStatusActions', () => {
    it.each([
        [
            ['publish', 'archive'],
            ['note-move-publish', 'note-move-archive']
        ],
        [['archive'], ['note-move-archive']],
        [['unarchive'], ['note-move-unarchive']],
        [[], []]
    ] as const)('renders the events the server flags open: %j', (open, expected) =>
        mountUnder([...open]).then((wrapper) => {
            expect(offered(wrapper)).toEqual(expected);
        })
    );

    it('offers nothing while the note is still loading', () =>
        mountUnder(undefined).then((wrapper) => {
            expect(offered(wrapper)).toEqual([]);
        }));

    it('asks the provider for the move a button names', () => {
        const changeStatus = vi.fn().mockResolvedValue(undefined);

        return mountUnder(['publish'], changeStatus).then((wrapper) =>
            wrapper
                .get('[data-test=note-move-publish]')
                .trigger('click')
                .then(() => {
                    expect(changeStatus).toHaveBeenCalledWith('publish');
                })
        );
    });
});
