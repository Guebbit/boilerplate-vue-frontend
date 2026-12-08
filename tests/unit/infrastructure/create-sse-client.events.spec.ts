// requires-module: none
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asStub } from '../../support/stub.ts';

/**
 * This tier's contract declares no stream, so the client is driven with events of its own: three
 * names, and one JSON Schema for the heartbeat, which is what the contract cases validate against.
 */
vi.mock('@types', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    SSE_EVENT_PAYLOAD_SCHEMAS: {
        'fixture.heartbeat': {
            type: 'object',
            required: ['timestamp', 'uptimeSeconds'],
            properties: { timestamp: { type: 'string' }, uptimeSeconds: { type: 'number' } }
        }
    }
}));

/**
 * The event names of a call. The generated union of this tier is empty (`never`), so a name the
 * fixture invents is handed over as the type the client asks for.
 *
 * @param names - the fixture events to subscribe to
 */
const events = (...names: string[]) => asStub<never[]>(names);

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

describe('createSseClient', () => {
    it('routes named AsyncAPI SSE events to callbacks', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onEvent = vi.fn();

            createSseClient(
                'http://localhost:3000/fixture/events',
                events('fixture.snapshot', 'fixture.updated', 'fixture.heartbeat'),
                { onEvent }
            );

            source.emit(
                'fixture.snapshot',
                asStub<MessageEvent>({
                    data: JSON.stringify({ timestamp: '2026-01-01T00:00:00.000Z' })
                })
            );

            expect(onEvent).toHaveBeenCalledWith('fixture.snapshot', {
                timestamp: '2026-01-01T00:00:00.000Z'
            });
        }));

    it('silently ignores frames with invalid JSON', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onEvent = vi.fn();

            createSseClient('http://localhost:3000/fixture/events', events('fixture.snapshot'), {
                onEvent
            });

            source.emit(
                'fixture.snapshot',
                asStub<MessageEvent>({
                    data: 'NOT VALID JSON'
                })
            );

            expect(onEvent).not.toHaveBeenCalled();
        }));

    it('dispatches all three event types independently', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onEvent = vi.fn();

            createSseClient(
                'http://localhost:3000/fixture/events',
                events('fixture.snapshot', 'fixture.updated', 'fixture.heartbeat'),
                { onEvent }
            );

            const snapshotPayload = { timestamp: '2026-01-01T00:00:00.000Z' };
            const updatedPayload = { timestamp: '2026-01-01T00:01:00.000Z' };
            const heartbeatPayload = { timestamp: '2026-01-01T00:02:00.000Z' };

            source.emit(
                'fixture.snapshot',
                asStub<MessageEvent>({
                    data: JSON.stringify(snapshotPayload)
                })
            );
            source.emit(
                'fixture.updated',
                asStub<MessageEvent>({
                    data: JSON.stringify(updatedPayload)
                })
            );
            source.emit(
                'fixture.heartbeat',
                asStub<MessageEvent>({
                    data: JSON.stringify(heartbeatPayload)
                })
            );

            expect(onEvent).toHaveBeenCalledTimes(3);
            expect(onEvent).toHaveBeenNthCalledWith(1, 'fixture.snapshot', snapshotPayload);
            expect(onEvent).toHaveBeenNthCalledWith(2, 'fixture.updated', updatedPayload);
            expect(onEvent).toHaveBeenNthCalledWith(3, 'fixture.heartbeat', heartbeatPayload);
        }));

    /**
     * With the contract gate on — `VITE_VALIDATE_RESPONSES=true`, what the e2e build sets — a frame
     * is held to the AsyncAPI payload its event declares, the SSE twin of `orvalMutator`'s check.
     */
    describe('with contract validation on', () => {
        /** A heartbeat payload exactly as the schema above declares it. */
        const VALID_METRICS = {
            timestamp: '2026-01-01T00:00:00.000Z',
            uptimeSeconds: 12
        };

        beforeEach(() => {
            vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        });

        it('forwards a frame that matches its event contract', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                const onEvent = vi.fn();
                createSseClient('/fixture/events', events('fixture.heartbeat'), { onEvent });

                source.emit(
                    'fixture.heartbeat',
                    asStub<MessageEvent>({
                        data: JSON.stringify(VALID_METRICS)
                    })
                );

                expect(onEvent).toHaveBeenCalledWith('fixture.heartbeat', VALID_METRICS);
            }));

        it('drops a frame that breaks it, and says which field', () =>
            Promise.all([
                import('@/infrastructure/create-sse-client'),
                import('@/infrastructure/utils/logger.ts')
            ]).then(([{ createSseClient }, { logger }]) => {
                const logged = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
                const onEvent = vi.fn();
                createSseClient('/fixture/events', events('fixture.heartbeat'), { onEvent });

                source.emit(
                    'fixture.heartbeat',
                    asStub<MessageEvent>({
                        data: JSON.stringify({ ...VALID_METRICS, uptimeSeconds: 'soon' })
                    })
                );

                expect(onEvent).not.toHaveBeenCalled();
                expect(logged).toHaveBeenCalledWith(expect.stringContaining('uptimeSeconds'));
            }));

        it('drops a frame that breaks it in a production build with VITE_CONTRACT_THROW (e2e)', () =>
            Promise.all([
                import('@/infrastructure/create-sse-client'),
                import('@/infrastructure/utils/logger.ts')
            ]).then(([{ createSseClient }, { logger }]) => {
                vi.stubEnv('PROD', true);
                vi.stubEnv('VITE_CONTRACT_THROW', 'true');
                const logged = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
                const onEvent = vi.fn();
                createSseClient('/fixture/events', events('fixture.heartbeat'), { onEvent });

                source.emit(
                    'fixture.heartbeat',
                    asStub<MessageEvent>({
                        data: JSON.stringify({ ...VALID_METRICS, uptimeSeconds: 'soon' })
                    })
                );

                expect(onEvent).not.toHaveBeenCalled();
                expect(logged).toHaveBeenCalledWith(expect.stringContaining('uptimeSeconds'));
            }));

        it('logs a frame that breaks it but forwards it in production, as REST does', () =>
            Promise.all([
                import('@/infrastructure/create-sse-client'),
                import('@/infrastructure/utils/logger.ts')
            ]).then(([{ createSseClient }, { logger }]) => {
                vi.stubEnv('PROD', true);
                vi.stubEnv('VITE_CONTRACT_THROW', '');
                const logged = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
                const onEvent = vi.fn();
                createSseClient('/fixture/events', events('fixture.heartbeat'), { onEvent });
                const frame = { ...VALID_METRICS, uptimeSeconds: 'soon' };

                source.emit(
                    'fixture.heartbeat',
                    asStub<MessageEvent>({
                        data: JSON.stringify(frame)
                    })
                );

                expect(logged).toHaveBeenCalledWith(expect.stringContaining('uptimeSeconds'));
                expect(onEvent).toHaveBeenCalledWith('fixture.heartbeat', frame);
            }));
    });
});
