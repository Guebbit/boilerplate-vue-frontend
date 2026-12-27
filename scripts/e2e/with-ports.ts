#!/usr/bin/env tsx
/**
 * Runs a command with `.env`'s e2e ports filled into its arguments.
 *
 * `npm run` never reads `.env`, and a `package.json` script cannot do a default, so the scripts
 * that name a port (`start-server-and-test`'s URLs, `vite preview --port`) spell it
 * `{E2E_APP_PORT}` / `{E2E_BACKEND_PORT}`. This puts the number in, then runs the command as is.
 *
 * It refuses when a port it fills in already answers: `start-server-and-test` waits for the URL, not
 * for its own server, so the specs would run on another checkout's app or demo backend without a word.
 * The backend's port only counts when `BACKEND_DEMO_COMMAND` is set: without it, a backend that is
 * already listening there is what the run expects.
 *
 * @see docs/build/run-locally.md#e2e-ports
 */
import { spawn, spawnSync } from 'node:child_process';
import { readlinkSync } from 'node:fs';
import { connect } from 'node:net';
import { resolveBackendDemoCommand } from '../pairing/paired-backend-path';
import { appPort, backendPort, withPorts } from './ports';

// `.env` into `process.env`, as `run-shards.ts` does; a missing file is fine (CI passes env).
try {
    process.loadEnvFile();
} catch {
    /* no .env in this checkout */
}

/** The command as the npm script spells it, placeholders and all. */
const given = process.argv.slice(2);

/**
 * Whether something answers on the port, on any address `localhost` stands for (IPv4 or IPv6).
 * https://nodejs.org/api/net.html#netconnectoptions-connectlistener
 */
const answers = (port: number): Promise<boolean> =>
    new Promise((resolve) => {
        const socket = connect({ host: 'localhost', port }, () => {
            socket.destroy();
            resolve(true);
        });
        socket.once('error', () => {
            resolve(false);
        });
    });

/**
 * Where the listener was started, for the message: Linux only, and only for this user's processes.
 * `ss` lists the listening sockets with their process: https://man7.org/linux/man-pages/man8/ss.8.html
 */
const folderOfListener = (port: number): string => {
    const { stdout } = spawnSync('ss', ['-ltnpH', `sport = :${String(port)}`], {
        encoding: 'utf8'
    });
    const pid = /pid=(\d+)/.exec(stdout)?.[1];
    return pid === undefined ? 'an unknown folder' : readlinkSync(`/proc/${pid}/cwd`);
};

/** The ports this run starts its own server on. */
const ownPorts = [
    ['E2E_APP_PORT', appPort],
    ...(resolveBackendDemoCommand() ? [['E2E_BACKEND_PORT', backendPort] as const] : [])
] as const;

for (const [name, port] of ownPorts)
    if (given.some((argument) => argument.includes(`{${name}}`)) && (await answers(port()))) {
        console.error(
            `[with-ports] port ${String(port())} is taken by a process started in ${folderOfListener(port())}. ` +
                `Stop it, or set another ${name}.`
        );
        process.exit(1);
    }

const [command, ...commandArguments] = given.map((argument) => withPorts(argument));

/**
 * The command inherits the terminal and this process's signals; its exit code is this one's.
 * https://nodejs.org/api/child_process.html#child_processspawncommand-args-options
 */
const child = spawn(command, commandArguments, { stdio: 'inherit' });

for (const signal of ['SIGTERM', 'SIGINT'] as const) process.on(signal, () => child.kill(signal));

child.on('close', (code) => {
    process.exit(code ?? 1);
});
