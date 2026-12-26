/**
 * @module
 * Which uploaded artifact a `pull-*` script downloads: the newest unexpired one of a name, from a
 * run on this repository's own `main`. Shared by the mutation report and the Lighthouse baseline.
 *
 * Pure: `pull-artifact.ts` does the GitHub calls and the file writes.
 * @see docs/build/mutation-testing.md#the-sweep-holds-no-write-access
 */

/** The branch whose runs measure the code this checkout compares against. */
export const ARTIFACT_BRANCH = 'main';

/**
 * One artifact, as GitHub's "list artifacts for a repository" endpoint returns it — only the fields
 * read here.
 * https://docs.github.com/en/rest/actions/artifacts#list-artifacts-for-a-repository
 */
export interface GitHubArtifact {
    /** The artifact's name. */
    name: string;
    /** Past its retention: still listed, no longer downloadable. */
    expired: boolean;
    /** ISO-8601 upload time. */
    created_at: string;
    /** The run that uploaded it. */
    workflow_run: {
        /** The run's id — what `gh run download` takes. */
        id: number;
        /** The branch the run measured. A fork can use the same name, so it does not say whose. */
        head_branch: string;
        /** The repository the run belongs to: this one. */
        repository_id?: number;
        /** The repository the measured code came from: a fork's own id on a fork's pull request. */
        head_repository_id?: number;
    };
}

/**
 * The newest artifact called `name` that a run on {@link ARTIFACT_BRANCH} uploaded and that can
 * still be downloaded.
 *
 * A run on another branch, or on a fork's `main`, is skipped: it measured that code, not our
 * `main`'s.
 *
 * @param artifacts - every artifact GitHub listed, in any order
 * @param name - the artifact to look for
 * @returns the one to download, or `undefined` when there is none
 */
export const newestArtifact = (
    artifacts: readonly GitHubArtifact[],
    name: string
): GitHubArtifact | undefined =>
    artifacts
        .filter(
            ({ name: uploaded, expired, workflow_run: run }) =>
                uploaded === name &&
                !expired &&
                run.head_branch === ARTIFACT_BRANCH &&
                // Optional in GitHub's schema, and two missing ids would be equal: an unnamed repository is refused.
                typeof run.head_repository_id === 'number' &&
                run.head_repository_id === run.repository_id
        )
        .toSorted((a, b) => b.created_at.localeCompare(a.created_at))
        .at(0);
