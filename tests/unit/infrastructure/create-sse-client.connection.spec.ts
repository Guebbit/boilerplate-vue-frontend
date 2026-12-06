// requires-module: none
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Reusable EventSource mock that captures all registered listeners
class EventSourceMock {
    listeners: Record<string, ((event: Event) => void)[]> = {};

    addEventListener(eventName: string, callback: (event: Event) => void) {
        this.listeners[eventName] ??= [];
        this.listeners[eventName].push(callback);
    }

    emit(eventName: string, event: Event) {
        for (const listener of this.listeners[eventName] ?? []) listener(event);
    }

    readyState = 0;

    close = vi.fn();
}

// The latest source the client opened; each construction makes a new one
let source: EventSourceMock;

beforeEach(() => {
    source = new EventSourceMock();
    vi.stubGlobal(
        'EventSource',
        vi.fn(
            // A `function` (not an arrow) so `new EventSource()` works, and returning an object makes it the result.
            // A new connection each time, as the browser makes one: the latest is `source`.
            function eventSourceStub() {
                source = new EventSourceMock();
                return source;
            }
        )
    );
    // Re-import the module so each test gets a fresh module evaluation
    vi.resetModules();
});

/**
 * Fires an error on the current source, as the browser does when it closes it for good.
 */
const closeForGood = () => {
    source.readyState = 2;
    source.emit('error', new Event('error'));
};

describe('createSseClient', () => {
    it('fires onOpen when the EventSource connection opens', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onOpen = vi.fn();

            createSseClient('http://localhost:3000/observability/events', [], { onOpen });

            source.emit('open', new Event('open'));

            expect(onOpen).toHaveBeenCalledOnce();
        }));

    it('fires onError when the EventSource emits an error', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onError = vi.fn();

            createSseClient('http://localhost:3000/observability/events', [], { onError });

            const errorEvent = new Event('error');
            source.emit('error', errorEvent);

            expect(onError).toHaveBeenCalledWith(errorEvent);
        }));

    it('closes the underlying EventSource via the returned handle', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const client = createSseClient('http://localhost:3000/observability/events', []);
            client.close();

            expect(source.close).toHaveBeenCalledOnce();
        }));

    /**
     * The browser retries a dropped connection by itself, but a source it has CLOSED (a refused
     * reconnect) stays closed: the client opens a new one after a growing wait.
     */
    describe('when the browser gives up on the connection', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it('opens a new source after 1 s, then 2 s, then 4 s', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                createSseClient('/observability/events', []);
                expect(EventSource).toHaveBeenCalledTimes(1);

                closeForGood();
                vi.advanceTimersByTime(999);
                expect(EventSource).toHaveBeenCalledTimes(1);
                vi.advanceTimersByTime(1);
                expect(EventSource).toHaveBeenCalledTimes(2);

                closeForGood();
                vi.advanceTimersByTime(1999);
                expect(EventSource).toHaveBeenCalledTimes(2);
                vi.advanceTimersByTime(1);
                expect(EventSource).toHaveBeenCalledTimes(3);

                closeForGood();
                vi.advanceTimersByTime(4000);
                expect(EventSource).toHaveBeenCalledTimes(4);
            }));

        it('starts the waits again once a connection opens', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                createSseClient('/observability/events', []);
                closeForGood();
                vi.advanceTimersByTime(1000);
                closeForGood();
                vi.advanceTimersByTime(2000);

                source.emit('open', new Event('open'));
                closeForGood();
                vi.advanceTimersByTime(1000);

                expect(EventSource).toHaveBeenCalledTimes(4);
            }));

        it('stays at the longest wait', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                createSseClient('/observability/events', []);
                for (let attempt = 0; attempt < 8; attempt += 1) {
                    closeForGood();
                    vi.advanceTimersByTime(30_000);
                }

                expect(EventSource).toHaveBeenCalledTimes(9);
            }));

        it('does nothing for an error on a source the browser is still retrying', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                createSseClient('/observability/events', []);

                source.readyState = 0;
                source.emit('error', new Event('error'));
                vi.advanceTimersByTime(60_000);

                expect(EventSource).toHaveBeenCalledTimes(1);
            }));

        it('opens nothing once the caller has closed the client', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                const client = createSseClient('/observability/events', []);
                closeForGood();

                client.close();
                vi.advanceTimersByTime(60_000);

                expect(EventSource).toHaveBeenCalledTimes(1);
                expect(source.close).toHaveBeenCalled();
            }));
    });
});
