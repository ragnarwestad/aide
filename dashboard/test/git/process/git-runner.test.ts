// The one test file here that starts a real process, and it has to:
// what it checks is the spawn itself, which every other suite injects
// past. `branch-status.test.ts` says in its own first line that it
// spawns nothing, and that stays true — this is the wrapper underneath
// the thing it fakes.
//
// The branch check walks every project's specs root, a project may
// have none, and `cwd` on a missing directory fails inside the spawn
// with "ENOENT ... posix_spawn 'git'". The error names the command, so
// it reads as a machine with no git rather than a path with no
// directory — and thrown rather than returned, it takes the page with
// it.
import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGitRunner } from "../../../src/git/process/index.ts";
import * as branchStatus from "../../../src/git/branch-status.ts";
// @ts-expect-error the runner's type lives in its own module, not in branch-status.ts
import type { GitRunner as NotHere } from "../../../src/git/branch-status.ts";

describe("a directory that is not there is an answer, not a crash", () => {
  test("git somewhere that does not exist returns a failure naming the path", async () => {
    const res = await createGitRunner()("/no/such/directory/anywhere", ["rev-parse", "HEAD"]);
    expect(res.code).not.toBe(0);
    expect(res.stdout).toBe("");
    expect(res.stderr).toContain("/no/such/directory/anywhere");
  });

  test("a directory that does exist still answers normally", async () => {
    const res = await createGitRunner()(process.cwd(), ["rev-parse", "--abbrev-ref", "HEAD"]);
    expect(res.code).toBe(0);
    expect(res.stdout.trim().length).toBeGreaterThan(0);
  });
});

// A clone is not a question. Four seconds is right for "is this branch
// merged"; a specs repository can take longer than that to clone, and
// a clone killed part-way leaves a `.git` with `objects` and no `HEAD`.
// Every run then refuses: the checkout it needs is a directory that is
// not a repository.
describe("one call can ask for longer than the default", () => {
  // Emit output before waiting long enough for the default timeout to fire.
  // Both calls use the same finite workload; only their timeout differs.
  const slowGit = ["-c", "alias.wait-for-timeout=!printf ready; exec sleep 3", "wait-for-timeout"];
  const impatient = createGitRunner(1_000);

  test("the default timeout preserves output emitted before termination (AC-1, AC-2)", async () => {
    const res = await impatient(process.cwd(), slowGit);
    expect(res.unfinished).toBe("timed-out");
    expect(res.code).not.toBe(0);
    expect(res.stdout).toBe("ready");
  }, 20_000);

  test("a per-call timeout lets the same workload finish (AC-1, AC-2)", async () => {
    const res = await impatient(process.cwd(), slowGit, 15_000);
    expect(res.code).toBe(0);
    expect(res.stdout).toBe("ready");
    expect(res.unfinished).toBeUndefined();
  }, 20_000);
});

// A timeout stops what git started as well as git: a process left
// behind holds the output pipes open, and the call would wait for it
// however short its timeout.
describe("a timeout stops everything git started", () => {
  test("a call whose alias leaves a sleep behind returns at its timeout, and the sleep is gone", async () => {
    const leaves = ["-c", "alias.leave-sleep=!sleep 3 & printf %s $!; wait; true", "leave-sleep"];
    const started = Date.now();
    const res = await createGitRunner(500)(process.cwd(), leaves);
    expect(Date.now() - started).toBeLessThan(1_500);
    expect(res.unfinished).toBe("timed-out");
    const sleepPid = Number(res.stdout);
    expect(sleepPid).toBeGreaterThan(1);
    expect(await goneWithin(sleepPid, 1_000)).toBe(true);
  }, 10_000);
});

/** Whether `pid` stops answering signal 0 within `ms`: a process that has
 *  just exited may still be waiting for its parent to reap it. */
async function goneWithin(pid: number, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      process.kill(pid, 0);
    } catch {
      return true;
    }
    await Bun.sleep(50);
  }
  return false;
}

// Exit codes alone cannot distinguish a stopped call from git's answer.
// The timeout case is covered by the controlled workload above.
describe("a call that did not finish says so", () => {
  test("a call in a directory that is not there is marked not started (AC-1)", async () => {
    const res = await createGitRunner()("/no/such/directory/anywhere", ["rev-parse", "HEAD"]);
    expect(res.unfinished).toBe("not-started");
  });

  test("a call that ran to its end carries no mark, whatever its exit code (AC-1)", async () => {
    const ok = await createGitRunner()(process.cwd(), ["rev-parse", "--abbrev-ref", "HEAD"]);
    const no = await createGitRunner()(process.cwd(), ["rev-parse", "--verify", "no-such-ref-anywhere"]);
    expect(ok.unfinished).toBeUndefined();
    expect(no.code).not.toBe(0);
    expect(no.unfinished).toBeUndefined();
  });
});

// `GIT_INDEX_FILE` scoping has no CLI-flag equivalent — the
// plumbing in `branch-file.ts` needs it to build a commit without ever
// touching the shared checkout's real index, so `GitRunner` grew one
// optional per-call `env` parameter. Proven with `GIT_AUTHOR_NAME`
// rather than `GIT_INDEX_FILE` itself: a real, observable side effect
// (whose name appears in the resulting commit) that has nothing to do
// with the index, so this test stays a proof of the wrapper's own
// plumbing and not a second copy of `branch-file.test.ts`'s own proof.
describe("the env parameter reaches the real spawn", () => {
  test("a per-call env override lands in the child process", async () => {
    const dir = mkdtempSync(join(tmpdir(), "aide-git-runner-env-"));
    try {
      const run = createGitRunner();
      await run(dir, ["init", "-q", "-b", "main"]);
      await run(dir, ["config", "user.email", "test@example.com"]);
      const committed = await run(dir, ["commit", "-q", "--allow-empty", "-m", "env test"], undefined, {
        GIT_AUTHOR_NAME: "Env Override",
        GIT_AUTHOR_EMAIL: "env@example.com",
        GIT_COMMITTER_NAME: "Env Override",
        GIT_COMMITTER_EMAIL: "env@example.com",
      });
      expect(committed.code).toBe(0);
      const author = await run(dir, ["log", "-1", "--format=%an"]);
      expect(author.stdout.trim()).toBe("Env Override");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("the git process runner is a module of its own", () => {
  test("branch-status.ts exports neither the runner nor its type (AC-5)", () => {
    expect("createGitRunner" in branchStatus).toBe(false);
    const typed: NotHere | undefined = undefined;
    expect(typed).toBeUndefined();
  });
});
