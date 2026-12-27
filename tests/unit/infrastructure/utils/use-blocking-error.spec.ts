/**
 * The one behavioural difference from `notifyErrorMessages` that matters here — {@link warn}
 * must NOT reach Faro — gets its own assertion, the same way `errors.spec.ts` proves
 * `notifyErrorMessages` DOES. The observability store is stubbed for the same reason that file
 * gives: the real `captureException` is a no-op until Faro connects, so testing against it would
 * pass vacuously whichever way the code was wrong.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';

/** Stub for the observability store's `captureException`. */
const captureExceptionMock = vi.fn();

vi.mock('@/infrastructure/observability/store.ts', () => ({
    useObservabilityStore: () => ({ captureException: captureExceptionMock })
}));

beforeEach(() => {
    vi.clearAllMocks();
});

describe('useBlockingError — report()', () => {
    it('sets the message from the caught error', () => {
        const { message, report } = useBlockingError();

        report(new Error('save failed'));

        expect(message.value).toBe('save failed');
    });

    it('sets the type to error', () => {
        const { type, report } = useBlockingError();

        report(new Error('save failed'));

        expect(type.value).toBe('error');
    });

    it('reports the error to Faro', () => {
        const { report } = useBlockingError();
        const error = new Error('save failed');

        report(error);

        expect(captureExceptionMock).toHaveBeenCalledWith(error);
    });
});

/** `step-up.ts` has already told it, as a toast: showing it here would say it twice. */
describe('useBlockingError — a step dropped because its page was left', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
    });

    it('shows, toasts and reports nothing, even once the page is gone', () => {
        const session = useSessionStore();
        session.setViewer({ id: 'u-1', email: 'a@x.test' });
        const scope = effectScope();
        const { message, report } = scope.run(() => useBlockingError('It could not be deleted.'))!;

        scope.stop();
        report({ status: 401, pageLeft: true, errors: [{ message: 'x' }] }, 'Fixed words.');

        expect(message.value).toBeUndefined();
        expect(useNotificationsStore().messages).toEqual([]);
        expect(captureExceptionMock).not.toHaveBeenCalled();
    });
});

describe('useBlockingError — warn()', () => {
    it('sets the message from the given text', () => {
        const { message, warn } = useBlockingError();

        warn('No order matches this reference.');

        expect(message.value).toBe('No order matches this reference.');
    });

    it('sets the type to warning', () => {
        const { type, warn } = useBlockingError();

        warn('No order matches this reference.');

        expect(type.value).toBe('warning');
    });

    it('never reports to Faro — an expected absence is not a failure', () => {
        const { warn } = useBlockingError();

        warn('No order matches this reference.');

        expect(captureExceptionMock).not.toHaveBeenCalled();
    });
});

describe('useBlockingError — clear()', () => {
    it('resets the message to undefined', () => {
        const { message, report, clear } = useBlockingError();
        report(new Error('save failed'));

        clear();

        expect(message.value).toBeUndefined();
    });

    it('is safe to call before anything has failed', () => {
        const { message, clear } = useBlockingError();

        clear();

        expect(message.value).toBeUndefined();
    });
});

describe('useBlockingError — independent instances', () => {
    it('gives each call its own state', () => {
        const first = useBlockingError();
        const second = useBlockingError();

        first.report(new Error('first failed'));

        expect(first.message.value).toBe('first failed');
        expect(second.message.value).toBeUndefined();
    });
});

/** The composable inside a page's scope, for a signed-in person, and the page's end. */
const onAPage = (failedText?: string) => {
    setActivePinia(createPinia());
    useSessionStore().setViewer({ id: 'u-1', email: 'a@x.test' });
    const scope = effectScope();
    const blocking = scope.run(() => useBlockingError(failedText))!;
    return { ...blocking, leave: () => scope.stop() };
};

/** The toasts, as their texts. */
const toasts = () => useNotificationsStore().history.map(({ message }) => message);

describe('useBlockingError — a failure that lands after its page is gone', () => {
    it('toasts nothing while the page is there', () => {
        const { report } = onAPage('The note could not be published.');

        report(new Error('Server error'));

        expect(toasts()).toEqual([]);
    });

    it('toasts what failed, in the words given', () => {
        const { report, leave } = onAPage('The note could not be published.');

        leave();
        report(new Error('Server error'));

        expect(toasts()).toEqual(['The note could not be published.']);
    });

    it('toasts the server’s own message where no words were given', () => {
        const { report, leave } = onAPage();

        leave();
        report(new Error('Server error'));

        expect(toasts()).toEqual(['Server error']);
    });

    it('toasts the words of this very failure over the general ones', () => {
        const { report, leave } = onAPage('The note could not be published.');

        leave();
        report(new Error('Server error'), 'Your words are saved.');

        expect(toasts()).toEqual(['Your words are saved.']);
    });

    it('toasts a late warning too: a 412 is a save that did not happen', () => {
        const { warn, leave } = onAPage('The note could not be saved.');

        leave();
        warn('Someone else changed this.');

        expect(toasts()).toEqual(['The note could not be saved.']);
    });

    it.each([
        ['no answer', { status: 0 }],
        ['a proxy’s 502', { status: 502 }],
        ['a proxy’s 504', { status: 504 }]
    ])('shows and toasts the error’s own message after %s, not a fixed one', (_name, answer) => {
        const { report, leave, message } = onAPage('The note could not be published.');
        const failure = { ...answer, errors: [{ message: 'We do not know.' }] };

        leave();
        report(failure, 'The note is still a draft.');

        expect(message.value).toBe('We do not know.');
        expect(toasts()).toEqual(['We do not know.']);
    });

    it('keeps the fixed words for a 502 the API itself wrote', () => {
        const { report, message } = onAPage();
        const failure = {
            status: 502,
            instance: 'urn:uuid:1',
            errors: [{ message: 'Upstream refused.' }]
        };

        report(failure, 'The note is still a draft.');

        expect(message.value).toBe('The note is still a draft.');
    });

    it('tells nobody when the person signed out before the page went', () => {
        const { report, leave } = onAPage('The note could not be published.');

        useSessionStore().setViewer();
        leave();
        report(new Error('Server error'));

        expect(toasts()).toEqual([]);
    });

    it.each([[{ id: 'u-2', email: 'b@x.test' }], [undefined]])(
        'tells nobody else: the viewer is now %o',
        (next) => {
            const { report, leave } = onAPage();

            leave();
            useSessionStore().setViewer(next);
            report(new Error('Server error'));

            expect(toasts()).toEqual([]);
        }
    );
});
