// `core/scripts/aide-preview` for real: a git repository with a branch,
// a command that serves on $PORT, and the one line the dashboard reads
// off the log to call a board up.
//
// The script is what a project OTHER than aide gets when someone asks
// to look at a spec's branch, so what is proven here is the contract
// the dashboard depends on: a worktree of that branch, the gitignored
// paths linked into it, "board up: pid N, <url>" on stdout, and a
// served process that outlives the script.
import { describe, expect, setDefaultTimeout, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

setDefaultTimeout(30_000);

const SCRIPT = join(import.meta.dir, "..", "..", "..", "core", "scripts", "aide-preview");

const git = (cwd: string, ...args: string[]): string => {
  const res = Bun.spawnSync(["git", ...args], { cwd, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  if (res.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${new TextDecoder().decode(res.stderr)}`);
  return new TextDecoder().decode(res.stdout);
};

/** A checkout with a branch to look at, and a gitignored directory the
 *  worktree cannot carry — the case `worktreeLinks` exists for. */
/** Where the script puts its worktrees while these tests run: a
 *  throwaway directory, never the home directory's own. */
const previewDir = (): string => mkdtempSync(join(tmpdir(), "aide-preview-wt-"));

function checkout(setup?: string, links = "node_modules"): { dir: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), "aide-preview-repo-"));
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "test@example.com");
  git(dir, "config", "user.name", "Test");
  mkdirSync(join(dir, ".aide"), { recursive: true });
  writeFileSync(join(dir, ".aide", "project.yaml"), `name: demo\nworktreeLinks: ${links}\n${setup ? `worktreeSetup: ${setup}\n` : ""}`);
  writeFileSync(join(dir, ".gitignore"), "node_modules\n");
  writeFileSync(join(dir, "README.md"), "main\n");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "first");
  git(dir, "branch", "aide/1-demo");
  mkdirSync(join(dir, "node_modules"), { recursive: true });
  writeFileSync(join(dir, "node_modules", "marker"), "installed\n");
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

/** A free port, asked of the OS and given straight back. */
async function freePort(): Promise<number> {
  const probe = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: () => new Response("") });
  const port = probe.port!;
  await probe.stop(true);
  return port;
}

/** Output to a FILE, the way the dashboard runs it (`spawn` in
 *  `setup/test-servers.ts` hands it a log path). Through a pipe the
 *  served process writes into a reader that has gone away the moment
 *  this script exits, and dies of it — which is the test harness, not
 *  the script. */
/** `leader` starts the script at the head of a process group of its own,
 *  as the dashboard's detached spawn does; `env` adds to its environment. */
interface RunOptions { leader?: boolean; env?: Record<string, string> }

function runPreview(dir: string, port: number, cmd: string, timeout = "20", opts: RunOptions = {}) {
  const log = join(mkdtempSync(join(tmpdir(), "aide-preview-log-")), "board.log");
  const where = previewDir();
  const lead = opts.leader ? ["python3", "-c", "import os, sys; os.setpgrp(); os.execvp(sys.argv[1], sys.argv[1:])"] : [];
  // Both streams through ONE open file, as the dashboard's spawn gives
  // them: two opens of the same path write over each other's lines.
  const res = Bun.spawnSync(
    ["bash", "-c", 'exec "$@" >"$PREVIEW_LOG" 2>&1', "bash", ...lead, SCRIPT, dir, "--branch", "aide/1-demo", "--port", String(port), "--cmd", cmd, "--timeout", timeout],
    { env: { ...process.env, AIDE_PREVIEW_DIR: where, PREVIEW_LOG: log, ...opts.env } },
  );
  return { code: res.exitCode, log: readFileSync(log, "utf-8"), where };
}

/** Whether a process whose command line contains `marker` is running. */
const running = (marker: string): boolean => Bun.spawnSync(["pgrep", "-f", marker]).stdout.toString().trim() !== "";

/** Holds the checkout's lock the way a live run does: the lock directory,
 *  with the pid of a process that is still running. */
function holdLock(dir: string): { release: () => void } {
  const holder = Bun.spawn(["sleep", "60"]);
  const lock = join(dir, ".git", "aide-run-spec-worktree.lock");
  mkdirSync(lock);
  writeFileSync(join(lock, "pid"), `${holder.pid}\n`);
  return { release: () => { rmSync(lock, { recursive: true, force: true }); holder.kill(); } };
}

describe("aide-preview serves one branch", () => {
  test("it reports the board, links the gitignored paths in, and leaves the server running", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    // Serves the worktree it was started in, so what answers proves
    // WHICH tree is being served.
    const result = runPreview(dir, port, `python3 -m http.server $PORT --bind 127.0.0.1`);
    try {
      expect(result.log).toMatch(/^board up: pid \d+, http:\/\/127\.0\.0\.1:\d+ — serving aide\/1-demo$/m);
      const pid = Number(/board up: pid (\d+)/.exec(result.log)![1]);
      expect(result.code).toBe(0);

      const listing = await (await fetch(`http://127.0.0.1:${port}/`)).text();
      expect(listing).toContain("README.md");

      // The gitignored directory git could never carry into a worktree.
      const linked = await fetch(`http://127.0.0.1:${port}/node_modules/marker`);
      expect(await linked.text()).toBe("installed\n");

      process.kill(pid, "SIGTERM");
    } finally {
      cleanup();
    }
  });

  test("a branch nobody has refuses before anything is checked out", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    try {
      const res = Bun.spawnSync([SCRIPT, dir, "--branch", "aide/nope", "--port", String(port), "--cmd", "true"], {
        env: { ...process.env, AIDE_PREVIEW_DIR: previewDir() },
      });
      expect(res.exitCode).toBe(2);
      expect(new TextDecoder().decode(res.stderr)).toContain("no such branch: aide/nope");
      expect(existsSync(join(dir, ".git", "worktrees"))).toBe(false);
    } finally {
      cleanup();
    }
  });

  test("a command that never serves is a refusal, not a board", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    try {
      const result = runPreview(dir, port, "exit 3");
      expect(result.code).toBe(1);
      expect(result.log).toContain("exited with code 3 before anything answered");
      expect(result.log).not.toContain("board up");
    } finally {
      cleanup();
    }
  });

  // A preview that did not come up leaves nothing behind: its worktree
  // held the branch checked out, and the next attempt on the same port
  // was the only thing that ever removed it.
  test("a command that exits leaves no worktree behind", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    try {
      const result = runPreview(dir, port, "exit 3");
      expect(readdirSync(result.where)).toEqual([]);
      expect(git(dir, "worktree", "list").trim().split("\n")).toHaveLength(1);
    } finally {
      cleanup();
    }
  });

  // The checkout's lock is aide-run-spec's own: a lock a killed process
  // left is taken over at once, and released once the worktree is made.
  test("a lock left by a process that is gone is taken over, and released", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    const lock = join(dir, ".git", "aide-run-spec-worktree.lock");
    const gone = Bun.spawnSync(["sh", "-c", "echo $$"]).stdout.toString().trim();
    mkdirSync(lock);
    writeFileSync(join(lock, "pid"), `${gone}\n`);
    try {
      const result = runPreview(dir, port, "exit 3");
      expect(result.log).toContain("exited with code 3 before anything answered");
      expect(existsSync(lock)).toBe(false);
    } finally {
      cleanup();
    }
  });

  test("a command that never answers leaves no worktree behind either", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    try {
      // A duration nothing else on the machine sleeps for, and a second
      // command after it so the shell has to start `sleep` as a child
      // rather than become it.
      const result = runPreview(dir, port, "sleep 31.7; true", "2");
      expect(result.code).toBe(1);
      expect(result.log).toContain("nothing answered");
      expect(readdirSync(result.where)).toEqual([]);
      // What the command started goes with it: nothing is left to hold
      // the port the next board is given.
      await new Promise((r) => setTimeout(r, 300));
      expect(Bun.spawnSync(["pgrep", "-f", "sleep 31.7"]).stdout.toString().trim()).toBe("");
    } finally {
      cleanup();
    }
  });
});

describe("aide-preview runs the project's worktree setup first", () => {
  test("the setup runs in the worktree before the command, and its output and time are in the log (AC-3, AC-4)", async () => {
    const { dir, cleanup } = checkout("echo installing-deps; touch setup-marker");
    const port = await freePort();
    try {
      // The command refuses to serve without the marker the setup leaves.
      const result = runPreview(dir, port, "test -f setup-marker || exit 7; python3 -m http.server $PORT --bind 127.0.0.1");
      expect(result.log).toContain("installing-deps");
      expect(result.log).toMatch(/^worktree setup: done in \d+s$/m);
      expect(result.code).toBe(0);
      const pid = Number(/board up: pid (\d+)/.exec(result.log)![1]);
      expect(await (await fetch(`http://127.0.0.1:${port}/setup-marker`)).status).toBe(200);
      process.kill(pid, "SIGTERM");
    } finally {
      cleanup();
    }
  });

  test("a failing setup never starts the command, ends the log with the failure and leaves no worktree (AC-7)", async () => {
    const { dir, cleanup } = checkout("echo broken-lockfile; exit 3");
    const port = await freePort();
    try {
      const result = runPreview(dir, port, "echo the-command-ran; exit 4");
      expect(result.code).toBe(1);
      expect(result.log).not.toContain("the-command-ran");
      const lines = result.log.trim().split("\n");
      expect(lines.at(-1)).toMatch(/^worktree setup failed: echo broken-lockfile; exit 3 exited 3 after \d+s$/);
      expect(lines.at(-2)).toBe("broken-lockfile");
      expect(readdirSync(result.where)).toEqual([]);
    } finally {
      cleanup();
    }
  });

  test("without the key no setup line is written (AC-8)", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    try {
      const result = runPreview(dir, port, "exit 3");
      expect(result.log).not.toContain("worktree setup");
    } finally {
      cleanup();
    }
  });
});

describe("aide-preview stops what it started when no board comes up", () => {
  // Each sleep has a duration nothing else on the machine sleeps for.
  const quick = { AIDE_PREVIEW_STOP_GRACE: "1" };

  test("a descendant that ignores TERM is stopped within the grace, and an unrelated process is not", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    const unrelated = Bun.spawn(["sleep", "43.1"]);
    try {
      const result = runPreview(dir, port, `(trap "" TERM; exec sleep 41.3) & sleep 41.9; true`, "2", { leader: true, env: quick });
      expect(result.log).toContain("nothing answered");
      expect(running("sleep 41.3")).toBe(false);
      expect(running("sleep 43.1")).toBe(true);
    } finally {
      unrelated.kill();
      cleanup();
    }
  });

  test("a command that exits leaves nothing it started behind", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    try {
      const result = runPreview(dir, port, "sleep 42.7 & exit 3", "20", { leader: true, env: quick });
      expect(result.log).toContain("exited with code 3 before anything answered");
      expect(running("sleep 42.7")).toBe(false);
    } finally {
      cleanup();
    }
  });
});

describe("aide-preview moves the shared checkout only under its lock", () => {
  const shortWait = { AIDE_WORKTREE_LOCK_WAIT_SECONDS: "2" };

  test("while another owner holds the lock, the branch is neither fetched nor moved", async () => {
    const { dir: origin, cleanup } = checkout();
    const clone = mkdtempSync(join(tmpdir(), "aide-preview-clone-"));
    git(clone, "clone", "-q", origin, ".");
    git(clone, "branch", "aide/1-demo", "origin/aide/1-demo");
    git(origin, "checkout", "-q", "aide/1-demo");
    git(origin, "commit", "-q", "--allow-empty", "-m", "newer");
    const before = git(clone, "for-each-ref", "refs/heads/aide/1-demo", "refs/remotes/origin/aide/1-demo");
    const held = holdLock(clone);
    try {
      const result = runPreview(clone, await freePort(), "exit 3", "20", { env: shortWait });
      expect(result.log).toContain("timed out waiting for the worktree lock");
      expect(git(clone, "for-each-ref", "refs/heads/aide/1-demo", "refs/remotes/origin/aide/1-demo")).toBe(before);
    } finally {
      held.release();
      rmSync(clone, { recursive: true, force: true });
      cleanup();
    }
  });

  test("a failed preview whose lock is held keeps its worktree and says why", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    const lock = join(dir, ".git", "aide-run-spec-worktree.lock");
    const holder = Bun.spawn(["sleep", "60"]);
    try {
      // The command takes the lock itself, for a process that stays alive.
      const result = runPreview(dir, port, `mkdir '${lock}' && echo ${holder.pid} > '${lock}/pid'; exit 3`, "20", { env: shortWait });
      expect(result.log).toContain("exited with code 3 before anything answered");
      expect(result.log).toContain("the worktree is left");
      expect(git(dir, "worktree", "list").trim().split("\n")).toHaveLength(2);
    } finally {
      rmSync(lock, { recursive: true, force: true });
      holder.kill();
      cleanup();
    }
  });

  test("the worktree of a board that ends is removed only once the lock is free", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    const result = runPreview(dir, port, `python3 -m http.server $PORT --bind 127.0.0.1`, "20", { env: { AIDE_WORKTREE_LOCK_WAIT_SECONDS: "20" } });
    const pid = Number(/board up: pid (\d+)/.exec(result.log)![1]);
    const held = holdLock(dir);
    const worktrees = () => git(dir, "worktree", "list").trim().split("\n").length;
    try {
      process.kill(pid, "SIGTERM");
      await new Promise((r) => setTimeout(r, 3_000));
      expect(worktrees()).toBe(2);
      held.release();
      const deadline = Date.now() + 10_000;
      while (worktrees() === 2 && Date.now() < deadline) await new Promise((r) => setTimeout(r, 200));
      expect(worktrees()).toBe(1);
    } finally {
      held.release();
      cleanup();
    }
  });
  test("the watcher of a checkout that has gone ends at once rather than wait for its lock", async () => {
    const { dir, cleanup } = checkout();
    const port = await freePort();
    const result = runPreview(dir, port, `python3 -m http.server $PORT --bind 127.0.0.1`);
    const pid = Number(/board up: pid (\d+)/.exec(result.log)![1]);
    cleanup();
    process.kill(pid, "SIGTERM");
    const deadline = Date.now() + 6_000;
    while (running(dir) && Date.now() < deadline) await new Promise((r) => setTimeout(r, 200));
    expect(running(dir)).toBe(false);
  });
});

describe("aide-preview reads worktreeLinks as the runner does", () => {
  test("a quoted entry with a comment after it is linked by its name", async () => {
    const { dir, cleanup } = checkout(undefined, `"node_modules" # dependencies`);
    const port = await freePort();
    const result = runPreview(dir, port, `python3 -m http.server $PORT --bind 127.0.0.1`);
    try {
      const pid = Number(/board up: pid (\d+)/.exec(result.log)![1]);
      expect(await (await fetch(`http://127.0.0.1:${port}/node_modules/marker`)).text()).toBe("installed\n");
      process.kill(pid, "SIGTERM");
    } finally {
      cleanup();
    }
  });

  test("a build output the runner refuses to link is not linked", async () => {
    const { dir, cleanup } = checkout(undefined, "node_modules dist");
    mkdirSync(join(dir, "dist"));
    writeFileSync(join(dir, "dist", "out.js"), "built\n");
    const port = await freePort();
    const result = runPreview(dir, port, `python3 -m http.server $PORT --bind 127.0.0.1`);
    try {
      const pid = Number(/board up: pid (\d+)/.exec(result.log)![1]);
      expect((await fetch(`http://127.0.0.1:${port}/dist/out.js`)).status).toBe(404);
      process.kill(pid, "SIGTERM");
    } finally {
      cleanup();
    }
  });
});
