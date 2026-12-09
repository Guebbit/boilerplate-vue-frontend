/**
 * Vitest setup: polyfills jsdom for Vuetify components, clears the app's shared TanStack query
 * cache before every test, and fails a test on a `[Vue warn]` it did not declare.
 *
 * Deliberately imports NOTHING from `@/modules` or `@/kernel`. A setup file is evaluated before
 * the spec module, so anything it imports is resolved and bound before a spec's hoisted
 * `vi.mock(...)` can register: pull the app's module graph in here and
 * `vi.mock('@/infrastructure/http')` silently becomes a no-op for the generated API client.
 * `@/infrastructure/query-client.ts` is safe to import here regardless — it pulls in only
 * `@tanstack/vue-query`, never the API client or a module.
 */
import fc from 'fast-check';
import { config, enableAutoUnmount } from '@vue/test-utils';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { server } from './msw-server.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { warnings } from './expect-warning.ts';
import { PROPERTY_RUNS } from './knobs.ts';
import { asStub } from '../stub.ts';
import { restoreWiredCredential } from './fake-session.ts';

// ResizeObserver — used by v-app-bar, v-number-input & friends
class ResizeObserverStub {
    observe() {}

    unobserve() {}

    disconnect() {}
}

globalThis.ResizeObserver ??= ResizeObserverStub;

/*
 * Vuetify 4.3 wraps `v-alert` in a `<transition>`. VTU's default `transition` stub is a bare element
 * that catches the fallthrough attrs (`role`, `class`, `data-test`) instead of the alert, which the
 * browser never does, so transitions render for real.
 * https://test-utils.vuejs.org/guide/advanced/transitions
 */
config.global.stubs = { ...config.global.stubs, transition: false };

/*
 * matchMedia — read by the "system" default theme and, since Vuetify 4.3, by `useDisplay()`:
 * the breakpoint is the widest `(min-width: Npx)` the window matches. jsdom has no matchMedia,
 * so the stub answers a min-width query from `window.innerWidth` (1024 in jsdom: a laptop, not a
 * phone) and everything else (`prefers-color-scheme`…) with `false`.
 */
globalThis.matchMedia ??= (query: string) =>
    asStub<MediaQueryList>({
        matches:
            Number(/\(min-width:\s*(\d+(?:\.\d+)?)px\)/.exec(query)?.[1] ?? Infinity) <=
            window.innerWidth,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false
    });

// Pointer capture — used by v-number-input hold-to-repeat buttons
// Guarded: a spec under `@vitest-environment node` has no HTMLElement.
if (typeof HTMLElement !== 'undefined') {
    HTMLElement.prototype.setPointerCapture ??= () => {};
    HTMLElement.prototype.releasePointerCapture ??= () => {};
}

// visualViewport — used by v-overlay positioning
Object.defineProperty(globalThis, 'visualViewport', {
    value: globalThis.visualViewport ?? new EventTarget(),
    writable: true
});

/**
 * Every store shares ONE `QueryClient` (vue-toolkit 5 has no private, per-resource client any
 * more), and that client is a module-level singleton — without this, a query cached by one test
 * would still answer a later test's mocked call from cache, unrelated to the two tests' own
 * `beforeEach`/`vi.clearAllMocks`. `clear()` drops every cached query and mutation, so every test
 * starts as cold as a fresh `useStructureRestApi` instance did in vue-toolkit 4.
 */
beforeEach(() => {
    queryClient.clear();
});

/**
 * Back to the session credential this file wired (none for a file that never wired one), so a
 * test's `signInForTest()` or `signOutForTest()` does not leak into the next. Not "none":
 * `wireModulesIntoCore` registers it once per file, and a reset to none would leave every later
 * test in the file without `account`'s credential.
 */
afterEach(() => {
    restoreWiredCredential();
});

/**
 * fast-check's defaults for every property: the depth knob, and `RANDOM_DATA_SEED` when set.
 * A spec that pins its own `seed` keeps it, so a committed counterexample stays reproducible.
 * https://fast-check.dev/docs/configuration/global-settings/
 */
fc.configureGlobal({
    numRuns: PROPERTY_RUNS,
    ...(process.env.RANDOM_DATA_SEED ? { seed: Number(process.env.RANDOM_DATA_SEED) } : {})
});

/**
 * Watches every test for a `[Vue warn]` and fails the ones that cause one they did not declare
 * with `expectWarning`. `afterEach` hooks run last-registered-first, so a spec's own cleanup
 * (an unmount that warns) is still inside the window.
 */
beforeEach(() => {
    warnings.start();
});

afterEach(() => {
    warnings.finish();
});

/**
 * Starts the shared MSW server. `onUnhandledFrame: 'error'` prints the method and URL of any
 * call no handler answers and refuses it, so no unit spec ever opens a real socket. Whatever
 * happens to listen on localhost:3000 (often the paired backend) can no longer change a result.
 * https://mswjs.io/docs/api/setup-server/listen
 */
beforeAll(() => {
    server.listen({ onUnhandledFrame: 'error' });
});

/**
 * Drops the handlers a spec added with `server.use(...)`, so one test's mocks never answer the next.
 * https://mswjs.io/docs/api/setup-server/reset-handlers
 */
afterEach(() => {
    server.resetHandlers();
});

/**
 * Stops intercepting and restores the patched Node request modules.
 * https://mswjs.io/docs/api/setup-server/close
 */
afterAll(() => {
    server.close();
});

/**
 * Unmounts every wrapper a test mounted, once the test is over. Without it a component left
 * mounted keeps its watchers and queries alive and re-calls the mocks of a later test, which only
 * shows under `--sequence.shuffle`. Registered last, so with Vitest's `stack` hook order it runs
 * before the warning check and the MSW reset above. VTU throws on a second call, so no spec
 * calls it again. A wrapper a test already unmounted by hand is unmounted again, harmlessly.
 * https://test-utils.vuejs.org/api/#enableautounmount
 */
enableAutoUnmount(afterEach);
