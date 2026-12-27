/**
 * `scripts/e2e/with-ports.ts` — the launcher of every npm script that names an e2e port: it fills the
 * number in, and refuses when somebody else already answers there.
 */
import { spawn } from 'node:child_process';
import { createServer, type AddressInfo, type Server } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

/** The repo root, four levels above this file. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

/** Servers to close after each case. */
const servers: Server[] = [];

afterEach(() => {
    for (const server of servers.splice(0)) server.close();
});

/** Listens on a free port, as another checkout's server would. */
const listen = (): Promise<number> =>
    new Promise((resolve, reject) => {
        const server = createServer();
        servers.push(server);
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => {
            // A TCP listener's address is an object, never the string a pipe has.
            resolve((server.address() as AddressInfo).port);
        });
    });

/**
 * Runs the launcher on a command that prints its own argument. Asynchronous, so the listener above,
 * which lives in this process, can answer.
 */
const launch = (argument: string, environment: Record<string, string>) =>
    new Promise<{ code: number | null; output: string }>((resolve) => {
        const child = spawn(
            path.join(REPO_ROOT, 'node_modules/.bin/tsx'),
            [
                path.join(REPO_ROOT, 'scripts/e2e/with-ports.ts'),
                process.execPath,
                '-p',
                'process.argv[1]',
                argument
            ],
            { cwd: REPO_ROOT, env: { ...process.env, ...environment } }
        );
        let output = '';
        child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
        child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()));
        child.on('close', (code) => {
            resolve({ code, output });
        });
    });

describe('with-ports', () => {
    it.each(['E2E_APP_PORT', 'E2E_BACKEND_PORT'])(
        'refuses to run on a taken %s, and names the port and its variable',
        (name) =>
            listen().then((port) =>
                launch(`http://localhost:{${name}}`, {
                    [name]: String(port),
                    BACKEND_DEMO_COMMAND: 'npm run demo'
                }).then((result) => {
                    expect(result.code).toBe(1);
                    expect(result.output).toContain(`port ${String(port)} is taken`);
                    expect(result.output).toContain(`set another ${name}`);
                    expect(result.output).not.toContain('http://localhost');
                })
            )
    );

    it('runs on a taken E2E_BACKEND_PORT when no demo command is set: that backend is expected', () =>
        listen().then((port) =>
            launch('port {E2E_BACKEND_PORT}', {
                E2E_BACKEND_PORT: String(port),
                // Empty counts as unset, and wins over this checkout's `.env`.
                BACKEND_DEMO_COMMAND: ''
            }).then((result) => {
                expect(result).toEqual({ code: 0, output: `port ${String(port)}\n` });
            })
        ));

    it('runs the command when the taken port is one its arguments do not name', () =>
        Promise.all([listen(), listen()]).then(([taken, free]) => {
            // Closed again, so the number is one nobody answers on.
            servers.pop()?.close();
            return launch('port {E2E_APP_PORT}', {
                E2E_APP_PORT: String(free),
                E2E_BACKEND_PORT: String(taken),
                BACKEND_DEMO_COMMAND: 'npm run demo'
            }).then((result) => {
                expect(result).toEqual({ code: 0, output: `port ${String(free)}\n` });
            });
        }));
});
