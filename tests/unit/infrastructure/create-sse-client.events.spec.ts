// requires-module: none
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { asStub } from '../../support/stub.ts';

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
                'http://localhost:3000/observability/events',
                [
                    'observability.metrics.snapshot',
                    'observability.metrics.updated',
                    'observability.heartbeat'
                ],
                { onEvent }
            );

            source.emit(
                'observability.metrics.snapshot',
                asStub<MessageEvent>({
                    data: JSON.stringify({ timestamp: '2026-01-01T00:00:00.000Z' })
                })
            );

            expect(onEvent).toHaveBeenCalledWith('observability.metrics.snapshot', {
                timestamp: '2026-01-01T00:00:00.000Z'
            });
        }));

    it('silently ignores frames with invalid JSON', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onEvent = vi.fn();

            createSseClient(
                'http://localhost:3000/observability/events',
                ['observability.metrics.snapshot'],
                { onEvent }
            );

            source.emit(
                'observability.metrics.snapshot',
                asStub<MessageEvent>({
                    data: 'NOT VALID JSON'
                })
            );

            expect(onEvent).not.toHaveBeenCalled();
        }));

    it('dispatches all three observability event types independently', () =>
        import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
            const onEvent = vi.fn();

            createSseClient(
                'http://localhost:3000/observability/events',
                [
                    'observability.metrics.snapshot',
                    'observability.metrics.updated',
                    'observability.heartbeat'
                ],
                { onEvent }
            );

            const snapshotPayload = { timestamp: '2026-01-01T00:00:00.000Z' };
            const updatedPayload = { timestamp: '2026-01-01T00:01:00.000Z' };
            const heartbeatPayload = { timestamp: '2026-01-01T00:02:00.000Z' };

            source.emit(
                'observability.metrics.snapshot',
                asStub<MessageEvent>({
                    data: JSON.stringify(snapshotPayload)
                })
            );
            source.emit(
                'observability.metrics.updated',
                asStub<MessageEvent>({
                    data: JSON.stringify(updatedPayload)
                })
            );
            source.emit(
                'observability.heartbeat',
                asStub<MessageEvent>({
                    data: JSON.stringify(heartbeatPayload)
                })
            );

            expect(onEvent).toHaveBeenCalledTimes(3);
            expect(onEvent).toHaveBeenNthCalledWith(
                1,
                'observability.metrics.snapshot',
                snapshotPayload
            );
            expect(onEvent).toHaveBeenNthCalledWith(
                2,
                'observability.metrics.updated',
                updatedPayload
            );
            expect(onEvent).toHaveBeenNthCalledWith(3, 'observability.heartbeat', heartbeatPayload);
        }));

    /**
     * With the contract gate on — `VITE_VALIDATE_RESPONSES=true`, what the e2e build sets — a frame
     * is held to the AsyncAPI payload its event declares, the SSE twin of `orvalMutator`'s check.
     */
    describe('with contract validation on', () => {
        /** A metrics payload exactly as `asyncapi.yaml` declares it. */
        const VALID_METRICS = {
            timestamp: '2026-01-01T00:00:00.000Z',
            uptimeSeconds: 12,
            memory: { rss: 1, heapUsed: 1, heapTotal: 2, external: 0 },
            http: { totalRequests: 3, totalErrors: 0 },
            realtime: { sseClients: 1 }
        };

        beforeEach(() => {
            vi.stubEnv('VITE_VALIDATE_RESPONSES', 'true');
        });

        it('forwards a frame that matches its event contract', () =>
            import('@/infrastructure/create-sse-client').then(({ createSseClient }) => {
                const onEvent = vi.fn();
                createSseClient('/observability/events', ['observability.heartbeat'], { onEvent });

                source.emit(
                    'observability.heartbeat',
                    asStub<MessageEvent>({
                        data: JSON.stringify(VALID_METRICS)
                    })
                );

                expect(onEvent).toHaveBeenCalledWith('observability.heartbeat', VALID_METRICS);
            }));

        it('drops a frame that breaks it, and says which field', () =>
            Promise.all([
                import('@/infrastructure/create-sse-client'),
                import('@/infrastructure/utils/logger.ts')
            ]).then(([{ createSseClient }, { logger }]) => {
                const logged = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
                const onEvent = vi.fn();
                createSseClient('/observability/events', ['observability.heartbeat'], { onEvent });

                source.emit(
                    'observability.heartbeat',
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
                createSseClient('/observability/events', ['observability.heartbeat'], { onEvent });

                source.emit(
                    'observability.heartbeat',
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
                createSseClient('/observability/events', ['observability.heartbeat'], { onEvent });
                const frame = { ...VALID_METRICS, uptimeSeconds: 'soon' };

                source.emit(
                    'observability.heartbeat',
                    asStub<MessageEvent>({
                        data: JSON.stringify(frame)
                    })
                );

                expect(logged).toHaveBeenCalledWith(expect.stringContaining('uptimeSeconds'));
                expect(onEvent).toHaveBeenCalledWith('observability.heartbeat', frame);
            }));
    });
});
