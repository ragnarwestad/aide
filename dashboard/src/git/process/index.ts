// The one place git is started as a process. Every git question and
// move in the dashboard goes through a `GitRunner`, injected so tests
// spawn nothing; `createGitRunner` is the real one.

import { NO_GIT_HOOKS } from "../../integrations/no-git-hooks.ts";
import { stopGroup } from "../../integrations/signal-group.ts";

/** One git invocation. Injected so tests spawn no subprocess, and so a
 *  failure is a value (`code`) rather than an exception to be guessed at.
 *
 *  `stderr` is optional so a runner that does not set it — the fakes
 *  most tests use — still fits: a caller reads an absent `stderr` as
 *  git having given no reason. `unfinished` is optional for the same
 *  reason: absent is git having run to its own end. */
export type GitRunner = (
  dir: string,
  args: string[],
  /** Longer than the default for the rare call that is not a question.
   *  A clone is the case: the specs repository takes longer than the
   *  4 s default, and a clone killed partway leaves a `.git` with
   *  `objects` and no `HEAD` — every run then refuses, because the
   *  checkout it needs is a directory that is not a repository. Passed per call rather
   *  than by building a second runner, so an injected fake still sees
   *  every call the code makes. */
  timeoutMs?: number,
  /** Per-call environment additions. `GIT_INDEX_FILE`
   *  scoping — the plumbing `branch-file.ts` uses to build a commit
   *  without ever touching the shared checkout's real index — has no
   *  CLI-flag equivalent; it is env-var only. Optional and trailing, so
   *  every existing fake `GitRunner` in the test suite (declared with
   *  fewer parameters) stays valid under TypeScript's structural typing. */
  env?: Record<string, string>,
) => Promise<{ code: number; stdout: string; stderr?: string; unfinished?: GitUnfinished }>;

/** Why git ended without answering: the runner's own timer stopped it, a
 *  signal from elsewhere did, or it never started. A killed call exits
 *  143 with nothing on stdout and a failed spawn is given 128 — codes git
 *  can give on its own — so the code alone cannot say which happened.
 *  Absent when git ran to its own end: its exit code is then its answer. */
export type GitUnfinished = "timed-out" | "killed" | "not-started";

const DEFAULT_TIMEOUT_MS = 4000;

/** The real runner. `Bun.spawn` does NOT reject on a nonzero exit — a
 *  fetch for a branch the remote does not have, and a merge-base against
 *  an unfetched ref, both exit 128 quietly — so the code is read and
 *  returned rather than trusted to throw. The timeout is what stops an
 *  unreachable `origin` from stalling a page load: the queue polls every
 *  5 s and the job page refreshes every 10 s. */
export function createGitRunner(timeoutMs = DEFAULT_TIMEOUT_MS): GitRunner {
  return async (dir, args, callTimeoutMs, env) => {
    // A directory that is not there is an ANSWER, not a crash. `cwd` on
    // a missing path fails inside posix_spawn, and the error names the
    // command — "ENOENT ... posix_spawn 'git'" — so it reads as a
    // machine with no git rather than a path with no directory. A
    // project can have no specs root at all, and the branch check walks
    // every project's roots, so a throw here takes the page down.
    let proc;
    try {
      proc = Bun.spawn({
        cmd: ["git", ...NO_GIT_HOOKS, ...args],
        cwd: dir,
        stdout: "pipe",
        // Read, not discarded: git says WHY a pull failed only here, and
        // "another process is holding index.lock" and "the base has
        // diverged" are the same exit code with different words.
        stderr: "pipe",
        env: { ...process.env, GIT_TERMINAL_PROMPT: "0", ...env },
        // A group of its own, so a timeout stops what git started too: an
        // alias's shell, ssh, a credential helper. Left running, any of
        // them holds the pipes open and the read below waits for it.
        detached: true,
      });
    } catch (e) {
      return { code: 128, stdout: "", stderr: `cannot run git in ${dir}: ${String(e)}`, unfinished: "not-started" };
    }
    let timedOut = false;
    let stopping = () => {};
    const killer = setTimeout(() => {
      timedOut = true;
      stopping = stopGroup(proc.pid);
    }, callTimeoutMs ?? timeoutMs);
    try {
      const [stdout, stderr] = await Promise.all([
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
      ]);
      const code = await proc.exited;
      const unfinished: GitUnfinished | undefined = timedOut ? "timed-out" : proc.signalCode ? "killed" : undefined;
      return unfinished ? { code, stdout, stderr, unfinished } : { code, stdout, stderr };
    } finally {
      clearTimeout(killer);
      stopping();
    }
  };
}
