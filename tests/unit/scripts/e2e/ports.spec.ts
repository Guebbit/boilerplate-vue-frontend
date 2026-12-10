/**
 * `scripts/e2e/ports.ts` — every local e2e port comes from the environment, and with nothing set
 * it is the number CI and every script ran on before the variables existed.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    analyticsSinkPort,
    appOriginEnvironment,
    appPort,
    backendOrigin,
    backendPort,
    liveBackendPort,
    shardBackendPortBase,
    shardSinkPortBase,
    webhookSinkPort,
    withPorts
} from '../../../../scripts/e2e/ports';

/** The repo root, four levels above this file. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

/** Variable → reader, every port this module owns. */
const READERS: Record<string, () => number> = {
    E2E_APP_PORT: appPort,
    E2E_BACKEND_PORT: backendPort,
    E2E_SHARD_BACKEND_PORT_BASE: shardBackendPortBase,
    E2E_WEBHOOK_SINK_PORT: webhookSinkPort,
    E2E_SHARD_SINK_PORT_BASE: shardSinkPortBase,
    E2E_ANALYTICS_SINK_PORT: analyticsSinkPort,
    E2E_LIVE_BACKEND_PORT: liveBackendPort
};

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('with nothing set', () => {
    it('`.env-example` declares each variable at the default the code uses', () => {
        for (const name of Object.keys(READERS)) vi.stubEnv(name, '');
        const declared = Object.fromEntries(
            [
                ...readFileSync(path.join(REPO_ROOT, '.env-example'), 'utf8').matchAll(
                    /^(E2E_\w*PORT\w*) = (\d+)$/gm
                )
            ].map((match) => [match[1], Number(match[2])])
        );
        for (const [name, read] of Object.entries(READERS))
            expect({ name, port: declared[name] }).toEqual({ name, port: read() });
    });

    it('the app and the backend answer on the ports the scripts always used', () => {
        for (const name of Object.keys(READERS)) vi.stubEnv(name, '');
        expect(withPorts('http://localhost:{E2E_APP_PORT} {E2E_BACKEND_PORT}')).toBe(
            'http://localhost:8085 3100'
        );
    });
});

describe('with a port set', () => {
    it.each(Object.entries(READERS))('%s is read at call time', (name, read) => {
        vi.stubEnv(name, '4321');
        expect(read()).toBe(4321);
    });

    it('fills every placeholder of an argument, and only those', () => {
        vi.stubEnv('E2E_APP_PORT', '9001');
        vi.stubEnv('E2E_BACKEND_PORT', '9002');
        expect(
            withPorts(
                'cross-env CYPRESS_apiUrl=http://localhost:{E2E_BACKEND_PORT} --port {E2E_APP_PORT} {OTHER}'
            )
        ).toBe('cross-env CYPRESS_apiUrl=http://localhost:9002 --port 9001 {OTHER}');
    });

    it('hands a backend the app origin as its frontend URL and its only CORS origin', () => {
        vi.stubEnv('E2E_APP_PORT', '9001');
        expect(appOriginEnvironment()).toEqual({
            NODE_FRONTEND_URL: 'http://localhost:9001',
            NODE_CORS_ORIGIN: 'http://localhost:9001'
        });
        vi.stubEnv('E2E_BACKEND_PORT', '9002');
        expect(backendOrigin()).toBe('http://localhost:9002');
    });

    it.each(['abc', '0', '70000', '80.5'])(
        'refuses %s, a typo must not run on the default',
        (value) => {
            vi.stubEnv('E2E_APP_PORT', value);
            expect(() => appPort()).toThrow(/E2E_APP_PORT/);
        }
    );
});
