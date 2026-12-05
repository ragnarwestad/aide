// The deploy job's run, in the process the restart takes down: its five marked
// steps, the wait for a landing before the fetch and before the restart, and
// the result it leaves for the runner. Git, the install and the restart are
// fakes; the queue store is the real one.

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { GitRunner } from "../../../src/git/process/index.ts";
import type { Sentence } from "../../../src/messages/types.ts";
import { runDeploy, type DeployRunDeps } from "../../../src/serve/deploy-job/run.ts";
import type { DeployFailure } from "../../../src/serve/state.ts";
import { createRootLock } from "../../../src/serve/serve-helpers";
import { canCancelDeploy } from "../../../src/queue/job-rules/activity.ts";
import { cleanupHarness, dir, enqueue, resetHarness, store } from "../../queue/runner/runner-fixtures.ts";

beforeEach(resetHarness);
afterEach(cleanupHarness);

const ROOT = "/srv/aide";
const HEAD = "abc1234deadbeef";
const BEFORE = "0001111aaaabbbb";
const OLDER = "9999999cafefeed";

interface Setup {
  deps: DeployRunDeps;
  id: string;
  git: string[];
  calls: { install: number; restart: number; restartWhenSettled: number };
  faults: (Sentence | null)[];
  failures: (DeployFailure | null)[];
  lock: ReturnType<typeof createRootLock>;
  writes: () => number;
  result: () => Record<string, unknown> | undefined;
  marks: () => string[];
}

/** A deploy job, enqueued and started. */
function startedDeploy() {
  const job = enqueue({ specFolder: "deploy", steps: ["deploy"] });
  const resultFile = join(dir, `${job.id}.json`);
  const streamFile = join(dir, `${job.id}.deploy.stream.jsonl`);
  store.transition(job.id, "start", {
    pid: process.pid,
    pgid: 0,
    resultFile,
    streamFile,
    startedAt: new Date().toISOString(),
    stepStartedAt: new Date().toISOString(),
  });
  return { job, resultFile, streamFile };
}

/** The checkout's git, which records every command. */
function deployGit(mergeFails: boolean) {
  const git: string[] = [];
  // The checkout stands at BEFORE until the fetch's merge moves it to HEAD.
  let merged = false;
  const gitRun: GitRunner = async (_dir, args) => {
    const line = args.join(" ");
    git.push(line);
    if (line.startsWith("merge")) merged = true;
    if (line === "rev-parse --abbrev-ref HEAD") return { code: 0, stdout: "master\n" };
    if (line === "rev-parse HEAD") return { code: 0, stdout: `${merged ? HEAD : BEFORE}\n` };
    if (line.startsWith("merge") && mergeFails) return { code: 1, stdout: "", stderr: "not a fast-forward" };
    return { code: 0, stdout: "" };
  };
  return { git, gitRun };
}

/** A started deploy job and the dependencies its run is given. */
function setup(over: Partial<DeployRunDeps> = {}, opts: { mergeFails?: boolean } = {}): Setup {
  const { job, resultFile, streamFile } = startedDeploy();
  const { git, gitRun } = deployGit(opts.mergeFails === true);
  const calls = { install: 0, restart: 0, restartWhenSettled: 0 };
  const faults: (Sentence | null)[] = [];
  const failures: (DeployFailure | null)[] = [];
  const lock = createRootLock();
  let updates = 0;
  const deps: DeployRunDeps = {
    queue: {
      list: () => store.list(),
      get: (i) => store.get(i),
      update: (i, patch) => {
        if ("errorReason" in patch) updates += 1;
        return store.update(i, patch);
      },
    },
    projectRoot: () => ROOT,
    isBoard: (root) => root === ROOT,
    gitRun,
    branchStatus: { defaultBranch: async () => "master", commitsBehindOrigin: async () => 0 },
    mergeLock: lock,
    installCheckout: async () => {
      calls.install += 1;
      return { ok: true };
    },
    restartRegistered: async () => false,
    restartWhenSettled: async () => {
      calls.restartWhenSettled += 1;
      return false;
    },
    readServing: () => ({ sha: HEAD, repoRoot: ROOT }),
    setFailure: (_p, f) => void failures.push(f),
    setFault: (f) => void faults.push(f),
    startedAt: "2026-10-13T08:00:00.000Z",
    lockPollMs: 5,
    restartWaitMs: 60_000,
    ...over,
  };
  return {
    deps,
    id: job.id,
    git,
    calls,
    faults,
    failures,
    lock,
    writes: () => updates,
    result: () => (existsSync(resultFile) ? (JSON.parse(readFileSync(resultFile, "utf-8")) as Record<string, unknown>) : undefined),
    marks: () => {
      const log = streamFile.replace(/\.stream\.jsonl$/, ".run.log");
      return existsSync(log)
        ? readFileSync(log, "utf-8").split("\n").filter((l) => l.includes("--- Step")).map((l) => l.replace(/^.*?(--- Step)/, "$1"))
        : [];
    },
  };
}

const sentenceKey = (s: Setup): unknown => (s.result()?.sentence as { key?: string } | undefined)?.key;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("a deploy with nothing to restart", () => {
  test("installs its checkout through the deployment interface and ends done when the service runs it (AC-1)", async () => {
    let installedRoot: string | undefined;
    const s = setup({
      installCheckout: async (root) => {
        installedRoot = root;
        return { ok: true };
      },
    });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toMatchObject({ ok: true, terminalReason: "completed", tool: "none", costMeasured: false });
    expect(s.marks().map((m) => m.replace(/^--- Step (\d) of 5: .* — /, "$1 "))).toEqual([
      "1 started", "1 done", "2 started", "2 done", "3 skipped", "4 skipped", "5 started", "5 done",
    ]);
    expect(store.get(s.id)?.deploy).toMatchObject({ root: ROOT, from: BEFORE, commit: HEAD });
    expect(s.git).toContain("merge -q --ff-only origin/master");
    expect(installedRoot).toBe(ROOT);
    expect(s.calls.restartWhenSettled).toBe(0);
  });

  test("ends failed when the service runs an older commit than the checkout, and says so at the top", async () => {
    const s = setup({ readServing: () => ({ sha: OLDER, repoRoot: ROOT }) });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toMatchObject({ ok: false, terminalReason: "deploy-failed" });
    expect(s.result()?.sentence).toEqual({ key: "landing.deployNoRestart", values: { served: OLDER.slice(0, 7), head: HEAD.slice(0, 7) } });
    expect(s.faults.at(-1)).toMatchObject({ key: "landing.deployNoRestart" });
  });

  test("ends done when the served commit is not known yet", async () => {
    const s = setup({ readServing: () => ({ sha: null, repoRoot: null }) });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toMatchObject({ ok: true });
  });
});

describe("a deploy that fails stops where it failed", () => {
  test("a fetch that cannot fast-forward ends failed with that sentence, installs nothing and restarts nothing", async () => {
    const s = setup({ restartRegistered: async () => true }, { mergeFails: true });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toMatchObject({ ok: false, terminalReason: "deploy-failed" });
    expect(sentenceKey(s)).toBe("landing.deployCannotFastForward");
    expect(s.marks().at(-1)).toContain("Step 1 of 5");
    expect(s.marks().at(-1)).toContain("stopped");
    expect(s.calls.install).toBe(0);
    expect(s.calls.restartWhenSettled).toBe(0);
    expect(s.failures.at(-1)).toMatchObject({ step: "fetch" });
  });

  test("an install that fails ends failed with its sentence and what it printed, and restarts nothing (AC-6)", async () => {
    const said = "make: *** [install] Error 1";
    const s = setup({
      restartRegistered: async () => true,
      installCheckout: async () => ({
        ok: false,
        error: { key: "landing.installCommandFailed", values: { command: "make install", code: 2 } },
        detail: said,
      }),
    });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toMatchObject({ ok: false, sentence: { key: "landing.installCommandFailed" } });
    expect(String(s.result()?.error)).toContain(said);
    expect(s.failures.at(-1)).toMatchObject({ step: "install", sentence: { key: "landing.installCommandFailed" }, detail: said });
    expect(s.marks().at(-1)).toContain("Step 2 of 5");
    expect(s.marks().at(-1)).toContain("stopped");
    expect(s.calls.restartWhenSettled).toBe(0);
    expect(s.failures.at(-1)).toMatchObject({ step: "install" });
  });

  test("a checkout with no default branch to fetch ends failed with the board's own sentence", async () => {
    const s = setup({ branchStatus: { defaultBranch: async () => undefined, commitsBehindOrigin: async () => 0 } } as never);
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(sentenceKey(s)).toBe("landing.deployNoDefaultBranch");
    expect(s.failures.at(-1)).toMatchObject({ step: "fetch" });
  });

  test("an error none of its steps foresaw ends failed with the board's sentence, and the error behind the (?)", async () => {
    const s = setup({
      installCheckout: async () => {
        throw new Error("ENOSPC: no space left on device");
      },
    });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(sentenceKey(s)).toBe("landing.deployBroke");
    expect(s.failures.at(-1)?.detail).toContain("ENOSPC: no space left on device");
  });

  test("a checkout that is not the board's ends failed before anything is fetched", async () => {
    const s = setup({ isBoard: () => false });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toMatchObject({ ok: false, terminalReason: "deploy-failed" });
    expect(s.git).toEqual([]);
    expect(s.calls.install).toBe(0);
  });
});

describe("a deploy waits for a landing before its fetch", () => {
  test("it fetches nothing while a landing holds the checkout, the job carries the hold, and both go when it clears", async () => {
    const s = setup();
    let release = (): void => {};
    const landing = enqueue({ specFolder: "81-queue-and-runner", steps: ["archive"] });
    store.writeUnchecked(landing.id, { state: "done", landing: "merging" });
    store.update(s.id, { deployWaitForLandings: [landing.id] });
    const held = s.lock.run(ROOT, () => new Promise<void>((r) => (release = r)));
    const running = runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    await wait(60);
    expect(s.git.some((l) => l.startsWith("fetch"))).toBe(false);
    expect(store.get(s.id)?.error).toEqual({ key: "runner.landingPause", inner: { key: "runner.landingRunning", values: { doing: "archive", spec: "aide:81" } } });
    expect(store.get(s.id)?.errorReason).toBe("held-back");
    expect(s.writes()).toBe(1);

    store.update(landing.id, { landing: undefined });
    release();
    await held;
    await running;
    expect(s.git.some((l) => l.startsWith("fetch"))).toBe(true);
    expect(store.get(s.id)?.error).toBeUndefined();
    expect(store.get(s.id)?.errorReason).toBeUndefined();
    expect(s.result()).toMatchObject({ ok: true });
  });
});

describe("a deploy whose service can be restarted", () => {
  /** A restart that waits for a landing for three polls, then clears and fires. */
  function restarting() {
    const snap: { during?: ReturnType<typeof store.get>; after?: ReturnType<typeof store.get>; writesBefore?: number } = {};
    const own = { id: "", writes: () => 0 };
    let fired = 0;
    const s = setup({
      restartRegistered: async () => true,
      restartWhenSettled: async (h) => {
        fired += 1;
        snap.writesBefore = own.writes();
        for (let i = 0; i < 3; i++) h.onWait(["aide:81-queue-and-runner"]);
        snap.during = store.get(own.id);
        h.onWait([]);
        snap.after = store.get(own.id);
        h.beforeFire();
        return true;
      },
    });
    own.id = s.id;
    own.writes = s.writes;
    return { s, snap, fired: () => fired };
  }

  test("goes through the restart that waits, with the hold on the job written once while it waits, and gone after", async () => {
    const { s, snap, fired } = restarting();
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(fired()).toBe(1);
    expect(snap.during?.error).toEqual({ key: "runner.landingPause", inner: { key: "runner.landingUnnamed" } });
    expect(snap.during?.errorReason).toBe("held-back");
    expect(snap.after?.error).toBeUndefined();
    expect(snap.after?.errorReason).toBeUndefined();
    // Once when the wait starts, once when it ends — not on every poll.
    expect(s.writes() - snap.writesBefore!).toBe(2);
  });

  test("records the restart in the job before the process goes, marks the wait started, and writes no result itself", async () => {
    const { s } = restarting();
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    const after = store.get(s.id);
    expect(after?.state).toBe("running");
    expect(after?.deploy?.restartedAt).toBeDefined();
    expect(after?.deploy?.leaving).toBe("2026-10-13T08:00:00.000Z");
    expect(after?.deploy?.commit).toBe(HEAD);
    expect(s.marks().at(-2)).toContain("Step 3 of 5");
    expect(s.marks().at(-2)).toContain("done");
    expect(s.marks().at(-1)).toContain("Step 4 of 5");
    expect(s.marks().at(-1)).toContain("started");
    expect(s.result()).toBeUndefined();
  });

  test("a process still alive when the wait for the new one ends fails the job with the no-answer sentence", async () => {
    const s = setup({
      restartRegistered: async () => true,
      restartWhenSettled: async (h) => {
        h.beforeFire();
        return true;
      },
      restartWaitMs: 30,
    });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    expect(s.result()).toBeUndefined();
    await wait(120);
    expect(s.result()).toMatchObject({ ok: false, terminalReason: "deploy-failed" });
    expect(sentenceKey(s)).toBe("landing.deployNoAnswer");
  });

  test("the wait ends quietly for a job that is no longer running", async () => {
    const s = setup({
      restartRegistered: async () => true,
      restartWhenSettled: async (h) => {
        h.beforeFire();
        return true;
      },
      restartWaitMs: 30,
    });
    await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
    store.transition(s.id, "step-succeeded-last", { finishedAt: new Date().toISOString() });
    await wait(120);
    expect(s.result()).toBeUndefined();
  });
});

test("Deploy waits for a landing even before it takes the checkout lock", async () => {
  const s = setup();
  const landing = enqueue({ specFolder: "81-queue-and-runner", steps: ["archive"] });
  store.writeUnchecked(landing.id, { state: "done", landing: "merging" });
    store.update(s.id, { deployWaitForLandings: [landing.id] });
  const running = runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
  try {
    await wait(30);
    expect(s.calls.install).toBe(0);
    expect(s.git).toEqual([]);
  } finally {
    store.update(landing.id, { landing: undefined });
    await running;
  }
  expect(s.calls.install).toBe(1);
});

test("Cancel during a landing wait prevents fetch, install and any later restart", async () => {
  const s = setup({ restartRegistered: async () => true });
  const landing = enqueue({ specFolder: "81-queue-and-runner", steps: ["archive"] });
  store.writeUnchecked(landing.id, { state: "done", landing: "merging" });
    store.update(s.id, { deployWaitForLandings: [landing.id] });
  const running = runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
  await wait(20);
  store.transition(s.id, "cancel", { finishedAt: new Date().toISOString() });
  const stopped = await Promise.race([running.then(() => true), wait(80).then(() => false)]);
  store.update(landing.id, { landing: undefined });
  await running;
  expect(stopped).toBe(true);
  expect(s.git).toEqual([]);
  expect(s.calls.install).toBe(0);
  expect(s.calls.restartWhenSettled).toBe(0);
  expect(s.result()).toBeUndefined();
});

test("a commit that lands during the restart wait is installed before the service restarts", async () => {
  let head = BEFORE;
  const installed: string[] = [];
  const s = setup({
    gitRun: async (_root, args) => ({ code: 0, stdout: args.join(" ") === "rev-parse HEAD" ? head : args[0] === "rev-parse" ? "master" : "" }),
    installCheckout: async () => { installed.push(head); return { ok: true }; },
    restartRegistered: async () => true,
    restartWhenSettled: async (h) => {
      head = HEAD;
      await h.prepare?.();
      h.beforeFire();
      return true;
    },
  });
  await runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
  expect(installed).toEqual([BEFORE, HEAD]);
  expect(store.get(s.id)?.deploy?.commit).toBe(HEAD);
});

test("Deploy fetches without waiting for a queued Land", async () => {
  const s = setup();
  const landing = enqueue({ specFolder: "land", steps: ["land"], branch: "fix/pending" });
  const running = runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
  try {
    await wait(20);
    expect(s.calls.install).toBe(1);
    expect(store.get(landing.id)?.state).toBe("queued");
  } finally {
    store.writeUnchecked(landing.id, { state: "done" });
    await running;
  }
});

test("Cancel while the deploy waits for the merge lock ends the run without a failure of its own", async () => {
  let release = () => {};
  const lock = { ...createRootLock(), roots: () => [], tryRun: () => undefined, onRelease: (fn: () => void) => { release = fn; return () => {}; } };
  const s = setup({ mergeLock: lock as never });
  s.deps.queue = { ...s.deps.queue, waiting: store.waiting };
  const running = runDeploy(s.deps, s.id, join(dir, `${s.id}.json`));
  await wait(20);
  store.transition(s.id, "cancel", { finishedAt: new Date().toISOString() });
  release();
  await running;
  expect(s.result()).toBeUndefined();
  expect(s.failures.filter(Boolean)).toEqual([]);
});

test("a deploy waiting for the merge lock can still be cancelled, and one that has begun its fetch cannot", async () => {
  let release = () => {};
  const lock = { ...createRootLock(), roots: () => [], tryRun: () => undefined, onRelease: (fn: () => void) => { release = fn; return () => {}; } };
  const waiting = setup({ mergeLock: lock as never });
  waiting.deps.queue = { ...waiting.deps.queue, waiting: store.waiting };
  const held = runDeploy(waiting.deps, waiting.id, join(dir, `${waiting.id}.json`));
  await wait(20);
  expect(canCancelDeploy(store.get(waiting.id)!)).toBe(true);
  store.transition(waiting.id, "cancel", { finishedAt: new Date().toISOString() });
  release();
  await held;

  let installed = () => {};
  const installing = setup({ installCheckout: () => new Promise((r) => { installed = () => r({ ok: true }); }) });
  const running = runDeploy(installing.deps, installing.id, join(dir, `${installing.id}.json`));
  await wait(20);
  expect(canCancelDeploy(store.get(installing.id)!)).toBe(false);
  installed();
  await running;
});
