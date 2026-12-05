// Where a job's result files and worktrees go, from the server's
// `--result-dir`. Launching a step and cleaning up processes both read
// the worktree folder here, so cleanup protects the folders a queued job
// will run in.

import { homedir } from "node:os";
import { dirname, join } from "node:path";

export function jobResultDir(queueResultDir: string | undefined): string {
  return queueResultDir ?? join(homedir(), ".aide", "dashboard", "jobs");
}

/** The runner's `--worktree-base`: `worktrees` beside the result folder. */
export function jobWorktreeBase(queueResultDir: string | undefined): string {
  return join(dirname(jobResultDir(queueResultDir)), "worktrees");
}
