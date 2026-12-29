/**
 * `DialogHost` renders a request's link and note under the question, outside the text the dialog
 * is described by, and nothing extra for a request without one. Cancel and Escape answer no.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import DialogHost from '@/ui/organisms/DialogHost.vue';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';

/** A router with the one route the link names. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/audit', name: 'Audit', component: { template: '<div />' } }]
});

/**
 * Mounts the host (its dialog teleports to `document.body`) and queues one question.
 *
 * @param link - The request's link, when it has one.
 * @returns A promise of the pending `answer`, once the dialog is on screen.
 */
const ask = (link?: {
    to: { name: string; query: Record<string, string> };
    label: string;
    note: string;
}) => {
    setActivePinia(createPinia());
    mount(DialogHost, { attachTo: document.body, global: { plugins: [vuetify, i18n, router] } });
    const answer = useDialogStore().confirm({
        message: 'Revoke CI key?',
        color: 'error',
        ...(link && { link })
    });
    return flushPromises().then(() => ({ answer }));
};

beforeEach(() => {
    document.body.replaceChildren();
    return loadLocale('en');
});

describe('DialogHost link', () => {
    it('opens the link in a new tab, with its note, outside the described text', () =>
        ask({
            to: { name: 'Audit', query: { 'audit-credential': 'sk_a1b2c3d4' } },
            label: 'Recorded actions',
            note: 'An empty list proves nothing.'
        }).then(() => {
            const link = document.body.querySelector('[data-test=app-dialog-link]');
            expect(link?.getAttribute('href')).toBe('/audit?audit-credential=sk_a1b2c3d4');
            expect(link?.getAttribute('target')).toBe('_blank');
            expect(link?.getAttribute('rel')).toBe('noopener');
            expect(link?.textContent?.trim()).toBe('Recorded actions');
            expect(
                document.body.querySelector('[data-test=app-dialog-link-note]')?.textContent?.trim()
            ).toBe('An empty list proves nothing.');

            // The dialog is described by the question alone: neither the link nor its note is inside it.
            const describedBy = document.body
                .querySelector('[data-test=app-dialog]')
                ?.getAttribute('aria-describedby');
            const described = describedBy
                ? document.body.querySelector(`[id="${describedBy}"]`)
                : null;
            expect(described?.textContent).toContain('Revoke CI key?');
            expect(described?.contains(link)).toBe(false);
            expect(described?.textContent).not.toContain('An empty list proves nothing.');
        }));

    it('renders no link or note for a question without one', () =>
        ask().then(() => {
            expect(document.body.querySelector('[data-test=app-dialog-message]')).not.toBeNull();
            expect(document.body.querySelector('[data-test=app-dialog-link]')).toBeNull();
            expect(document.body.querySelector('[data-test=app-dialog-link-note]')).toBeNull();
        }));
});

describe('DialogHost answers', () => {
    it('answers no when Cancel is pressed', () =>
        ask().then(({ answer }) => {
            document.body.querySelector<HTMLElement>('[data-test=app-dialog-cancel]')?.click();

            return expect(answer).resolves.toBe(false);
        }));

    it('answers no to Escape', () =>
        ask().then(({ answer }) => {
            // The key bubbles to `window`, where Vuetify's open overlay listens for it.
            document.body
                .querySelector('[data-test=app-dialog-message]')
                ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

            return expect(answer).resolves.toBe(false);
        }));
});
