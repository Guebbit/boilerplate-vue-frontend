/**
 * @module
 * Every port a local e2e run listens on, read from the environment.
 *
 * Each has its own variable in `.env-example` ("e2e ports"), and today's number is the default.
 * Read at call time, never at import: a launcher loads `.env` after its imports have run.
 *
 * @see docs/build/run-locally.md#e2e-ports
 */

/**
 * One port from the environment.
 *
 * @param name - the variable
 * @param fallback - the port when the variable is unset or empty
 * @throws {Error} when the variable holds something that is not a port; a typo must not quietly run on the default
 */
const portFrom = (name: string, fallback: number): number => {
    const raw = process.env[name];
    if (raw === undefined || raw === '') return fallback;
    const port = Number(raw);
    if (!Number.isInteger(port) || port < 1 || port > 65_535)
        throw new Error(`[e2e-ports] ${name}=${raw} is not a port (1-65535)`);
    return port;
};

/** The preview (or dev) server that serves the built app: Cypress' `baseUrl`. */
export const appPort = (): number => portFrom('E2E_APP_PORT', 8085);

/** The app's origin, as the backend and the browser name it. */
export const appOrigin = (): string => `http://localhost:${String(appPort())}`;

/**
 * The throwaway demo backend of a single-process run (serial, antibot, visual, dev, lighthouse).
 * Deliberately not :3000, the dev backend's port and the likeliest to be taken, and below the
 * shards' base so the two schemes never meet.
 */
export const backendPort = (): number => portFrom('E2E_BACKEND_PORT', 3100);

/** The single-process backend's origin. */
export const backendOrigin = (): string => `http://localhost:${String(backendPort())}`;

/** First port of the sharded run's demo backends: shard N listens on this plus N. */
export const shardBackendPortBase = (): number => portFrom('E2E_SHARD_BACKEND_PORT_BASE', 3101);

/** The webhook sink one Cypress process hosts. A sharded run sets it per shard for that shard's process. */
export const webhookSinkPort = (): number => portFrom('E2E_WEBHOOK_SINK_PORT', 3200);

/** First webhook sink port of the sharded run: shard N hosts on this plus N. */
export const shardSinkPortBase = (): number => portFrom('E2E_SHARD_SINK_PORT_BASE', 3201);

/**
 * The live backend (`npm run host -- e2e:live`): the paired backend's own `NODE_PORT`, which this
 * must match. The live Umami and Mailpit ports are the backend compose's own `UMAMI_PORT` and
 * `MAILPIT_UI_PORT`, read by the live recipe and workflow, not by code here.
 */
export const liveBackendPort = (): number => portFrom('E2E_LIVE_BACKEND_PORT', 3000);

/** The Lighthouse audit's local analytics sink. */
export const analyticsSinkPort = (): number => portFrom('E2E_ANALYTICS_SINK_PORT', 3190);

/**
 * An npm script's argument with its `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders filled.
 * `package.json` cannot read `.env` or do a default, so the scripts spell the port as a placeholder
 * and `with-ports.ts` fills it.
 *
 * @param argument - one command-line argument
 */
export const withPorts = (argument: string): string =>
    argument
        .replaceAll('{E2E_APP_PORT}', () => String(appPort()))
        .replaceAll('{E2E_BACKEND_PORT}', () => String(backendPort()));

/**
 * What a demo backend needs to know about the app: where it is served (redirects, emailed links)
 * and which origin its CORS answers for.
 */
export const appOriginEnvironment = (): Record<
    'NODE_FRONTEND_URL' | 'NODE_CORS_ORIGIN',
    string
> => ({
    NODE_FRONTEND_URL: appOrigin(),
    NODE_CORS_ORIGIN: appOrigin()
});
