/**
 * @module
 * Brings the newest artifact a scheduled run uploaded home: the GitHub half of the `pull-*` scripts.
 * The scheduled runs hold no write access, so they upload what they measured as an artifact instead of
 * committing it.
 *
 * Needs the GitHub CLI, logged in (`gh auth login`).
 * @see docs/build/mutation-testing.md#the-sweep-holds-no-write-access
 */
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { newestArtifact, type GitHubArtifact } from './github-artifacts';

/** `execFile`, promise-shaped: arguments are passed as a list, never through a shell. */
const run = promisify(execFile);

/**
 * GitHub CLI: list this repository's artifacts by name. `{owner}/{repo}` is filled in by `gh` from
 * the current checkout's remote. 100 is the endpoint's page maximum — months of scheduled runs.
 * https://cli.github.com/manual/gh_api
 */
const listArtifacts = (name: string): Promise<GitHubArtifact[]> =>
    run('gh', ['api', `repos/{owner}/{repo}/actions/artifacts?name=${name}&per_page=100`]).then(
        ({ stdout }) => (JSON.parse(stdout) as { artifacts: GitHubArtifact[] }).artifacts
    );

/**
 * GitHub CLI: download one named artifact of one run, unzipped into `directory`.
 * https://cli.github.com/manual/gh_run_download
 */
const download = (runId: number, name: string, directory: string): Promise<unknown> =>
    run('gh', ['run', 'download', String(runId), '--name', name, '--dir', directory]);

/** One file to copy out of an unzipped artifact. */
export interface PulledFile {
    /** Its path inside the artifact. */
    inArtifact: string;
    /** Where to write it, relative to the repo root; missing folders are created. */
    target: string;
}

/**
 * Builds the copier that moves one downloaded file to its target, creating the target's folder.
 *
 * @param directory - Where the artifact was downloaded.
 * @returns A function copying one `PulledFile`.
 */
const copyInto =
    (directory: string) =>
    ({ inArtifact, target }: PulledFile): Promise<void> =>
        mkdir(path.dirname(target), { recursive: true }).then(() =>
            copyFile(path.join(directory, inArtifact), target)
        );

/**
 * Downloads a run's artifact into a scratch folder, copies its files out, and removes the folder.
 *
 * @param runId - The workflow run that uploaded the artifact.
 * @param artifact - What to fetch and where each file goes.
 * @param artifact.name - The artifact's name.
 * @param artifact.files - The files to copy out.
 * @returns Resolves once the files are in place and the scratch folder is gone.
 */
const downloadAndCopy = (
    runId: number,
    artifact: { name: string; files: readonly PulledFile[] }
): Promise<void> =>
    mkdtemp(path.join(tmpdir(), `${artifact.name}-`)).then((directory) =>
        download(runId, artifact.name, directory)
            .then(() => Promise.all(artifact.files.map(copyInto(directory))))
            .finally(() => rm(directory, { recursive: true, force: true }))
            .then(() => undefined)
    );

/**
 * Downloads the newest unexpired `name` artifact of a run on this repository's own `main` and copies
 * files out of it.
 *
 * @param artifact - what to fetch
 * @param artifact.name - the artifact's name
 * @param artifact.files - the files to copy out
 * @param log - the tag the message is printed under, e.g. `mutation-pull`
 * @throws when no run on this repository's own `main` has uploaded one, or GitHub cannot be reached
 */
export const pullArtifact = (
    artifact: { name: string; files: readonly PulledFile[] },
    log: string
): Promise<void> =>
    listArtifacts(artifact.name).then((artifacts) => {
        const chosen = newestArtifact(artifacts, artifact.name);
        if (!chosen)
            throw new Error(
                `no unexpired ${artifact.name} artifact from a run on this repository's own main`
            );
        return downloadAndCopy(chosen.workflow_run.id, artifact).then(() => {
            console.log(
                `[${log}] ${artifact.files.map(({ target }) => target).join(', ')} ← ` +
                    `run ${String(chosen.workflow_run.id)} (${chosen.created_at}).`
            );
        });
    });
