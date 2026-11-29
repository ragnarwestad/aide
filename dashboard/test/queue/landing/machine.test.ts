// A finished step's merge moves only through its machine, and a Cancel
// asked for is kept: no later stage overwrites it, and a restart does not
// lose it.

import { describe, expect, test } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nextLandingState, restoredLanding } from "../../../src/queue/landing/machine.ts";
import { QueueStore, type QueueDefaults } from "../../../src/queue/queue.ts";
import { resumeCutLandings } from "../../../src/queue/runner/cut-landing.ts";

describe("the stages of a merge", () => {
  test("a merge handed over waits for the lock, merges, tests, pushes and settles", () => {
    let stage = nextLandingState(undefined, { type: "HANDED" });
    for (const type of ["WAIT_FOR_LOCK", "LOCK_TAKEN", "TESTS", "PUSH"] as const) stage = nextLandingState(stage, { type });
    expect(stage).toBe("pushing");
    expect(nextLandingState(stage, { type: "SETTLED" })).toBeUndefined();
  });

  test("a Cancel is kept whatever stage the merge reports after it, until the merge settles", () => {
    let stage = nextLandingState("lock-wait", { type: "CANCEL" });
    for (const type of ["LOCK_TAKEN", "TESTS", "PUSH", "WAIT_FOR_LOCK", "HANDED", "CUT"] as const) stage = nextLandingState(stage, { type });
    expect(stage).toBe("cancel-requested");
    expect(nextLandingState(stage, { type: "SETTLED" })).toBeUndefined();
  });

  test("a stage with no merge in flight takes nothing but a hand-over", () => {
    expect(nextLandingState(undefined, { type: "CANCEL" })).toBeUndefined();
    expect(nextLandingState(undefined, { type: "LOCK_TAKEN" })).toBeUndefined();
  });
});

describe("a merge read back after a restart", () => {
  test("in flight is cut, a Cancel stays asked for, and earlier versions' flags read as cut", () => {
    expect(restoredLanding({ landing: "testing" })).toBe("cut");
    expect(restoredLanding({ landing: "cancel-requested" })).toBe("cancel-requested");
    expect(restoredLanding({ landing: true })).toBe("cut");
    expect(restoredLanding({ landingCut: true })).toBe("cut");
    expect(restoredLanding({})).toBeUndefined();
  });

  test("a Cancel asked for before the restart ends the job cancelled at boot, and nothing is merged", () => {
    const dir = mkdtempSync(join(tmpdir(), "aide-landing-machine-"));
    const mirrorPath = join(dir, "queue.json");
    const defaults: QueueDefaults = { timeoutSec: { default: 1200 }, permissionMode: { default: "acceptEdits" }, model: { default: "sonnet" } };
    const options = { mirrorPath, defaults, resolve: () => ({ specFolders: ["81-x"] }) };
    const store = new QueueStore(options);
    const made = store.enqueue({ project: "aide", specFolder: "81-x", steps: ["archive"] });
    if (!made.ok) throw new Error(made.error);
    store.writeUnchecked(made.job.id, { state: "done", landing: "cancel-requested", resultFile: join(dir, "r.json"),
      results: [{ step: "archive", ok: true, costUsd: 0, costMeasured: true, terminalReason: "completed" }] });
    writeFileSync(join(dir, "r.json"), JSON.stringify({ ok: true }));

    const restored = new QueueStore(options);
    let merged = false;
    resumeCutLandings({ store: restored, readResult: () => ({ ok: true }), onStepDone: () => { merged = true; return Promise.resolve(); } });

    expect(merged).toBe(false);
    expect(restored.get(made.job.id)).toMatchObject({ state: "cancelled", landing: undefined });
  });
});

test("a merge that is pushing takes no Cancel: its work is already on the default branch", () => {
  expect(nextLandingState("pushing", { type: "CANCEL" })).toBe("pushing");
  expect(nextLandingState("testing", { type: "CANCEL" })).toBe("cancel-requested");
});

test("once a repository's merge has landed, the rest of the merge takes no Cancel", () => {
  expect(nextLandingState("pushing", { type: "REPO_LANDED" })).toBe("pushed");
  for (const type of ["CANCEL", "WAIT_FOR_LOCK", "LOCK_TAKEN", "TESTS", "PUSH"] as const) {
    expect(nextLandingState("pushed", { type })).toBe("pushed");
  }
  expect(nextLandingState("pushed", { type: "SETTLED" })).toBeUndefined();
});

test("a push refused because the default branch moved goes back to testing, where Cancel works again", () => {
  expect(nextLandingState("pushing", { type: "TESTS" })).toBe("testing");
  expect(nextLandingState("testing", { type: "CANCEL" })).toBe("cancel-requested");
});
