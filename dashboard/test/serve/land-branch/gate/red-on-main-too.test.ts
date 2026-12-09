// A landing whose tests are red twice runs them once more on the default
// branch alone, without the spec. Red there too, the failure is main's, and
// the sentence says so, rather than stop an archive as if the spec had
// broken a browser test that is broken on main.
import { expect, test } from "bun:test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runProjectSuiteBeforePush } from "../../../../src/serve/land-branch/test-gate.ts";
import { namingRecorder } from "../../../helpers/naming-recorder.ts";

import { cancelLanding, landingProcessGroups, readLandingCancelsFrom } from "../../../../src/serve/land-branch/cancel-landing.ts";
import { signalGroup } from "../../../../src/serve/serve-helpers/signal-group.ts";
import { gateTemps, git, mergedRepo } from "./gate-fixtures.ts";

const { temp } = gateTemps();

/** main, and the merge checked out on top of it carrying the spec's change. */
function merged(): string {
  return mergedRepo(temp("aide-red-on-main-"));
}

/** A recorder red wherever `redWhen` holds for the tree it is run in. */
function recorder(redWhen: "always" | "with the spec" | "different"): void {
  const bin = temp("aide-red-on-main-bin-");
  writeFileSync(join(bin, "resolve"), `#!/bin/sh\nprintf '{"ok":true,"commands":["true"]}\\n'\n`, { mode: 0o755 });
  const test = redWhen === "always" ? 'echo "(fail) a test"; exit 1'
    : redWhen === "different" ? 'if [ -f "$2/spec-change" ]; then echo "(fail) merge only"; else echo "(fail) main only"; fi; exit 1'
    : '[ -f "$2/spec-change" ] && { echo "(fail) a test"; exit 1; }; exit 0';
  writeFileSync(join(bin, "record"), namingRecorder(test), { mode: 0o755 });
  process.env.AIDE_RESOLVE_TEST_CMD_BIN = join(bin, "resolve");
  process.env.AIDE_RECORD_TEST_RUN_BIN = join(bin, "record");
  process.env.AIDE_TEST_GATE_LOG = join(bin, "gate.log");
}

const job = { project: "aide", specFolder: "81-x" };

test("main's result records green, red and not checked with its reason (AC-1, AC-2)", async () => {
  const root = merged();
  git(root, "branch", "-D", "main");
  recorder("with the spec");
  const verdict = await runProjectSuiteBeforePush(root, job, "aide/81-x", { button: "Archive" });
  expect(verdict.error).toEqual({
    key: "landing.testsMainNotChecked",
    values: { reason: "the default branch was not found", branch: "aide/81-x", button: "Archive" },
  });
  expect(verdict.failedTests).toBeUndefined();
}, 30_000);

test("when main and the merge fail different tests, the merge-only test and main outcome are recorded (AC-3, AC-4)", async () => {
  recorder("different");
  const root = merged();
  const streamFile = join(root, "different.archive.stream.jsonl");
  writeFileSync(join(root, "different.archive.run.log"), "");
  const verdict = await runProjectSuiteBeforePush(root, { ...job, streamFile, stepStartedAt: new Date().toISOString() }, "aide/81-x", { button: "Archive" });
  expect(verdict.error).toEqual({
    key: "landing.testsRedOnMergeToo",
    values: { count: 1, branch: "aide/81-x", button: "Archive" },
    lists: { tests: ["merge only"] },
  });
  expect(readFileSync(join(root, "different.archive.run.log"), "utf-8")).toContain("the tests are red on main; 1 failing test is unique to the merge");
}, 30_000);

test("Cancel stops the tests running on main after a red merge", async () => {
  const root = merged();
  recorder("always");
  const marker = join(root, "main-test-pid");
  writeFileSync(process.env.AIDE_RECORD_TEST_RUN_BIN!, namingRecorder(
    `if [ -f "$2/spec-change" ]; then echo "(fail) merge"; exit 1; fi; echo "$$" > "${marker}"; sleep 20; exit 1`
  ), { mode: 0o755 });
  const id = "cancel-main-test";
  const stages = new Map<string, "merging" | "cancel-requested" | undefined>([[id, "merging"]]);
  const store = { get: (jobId: string) => ({ landing: stages.get(jobId) }), update: (jobId: string, patch: { landing?: "merging" | "cancel-requested" }) => { stages.set(jobId, patch.landing); } };
  readLandingCancelsFrom(store);
  let settled = false;
  const work = runProjectSuiteBeforePush(root, { ...job, id }, "aide/81-x", { button: "Archive" }).finally(() => { settled = true; });
  const outcome = work.then(() => undefined, (error: unknown) => error);
  let pid = 0;
  let tracked = false;
  let stopped = false;
  try {
    for (let i = 0; i < 200 && !existsSync(marker); i++) await Bun.sleep(10);
    expect(existsSync(marker)).toBe(true);
    pid = Number(readFileSync(marker, "utf8").trim());
    tracked = landingProcessGroups().includes(pid);
    cancelLanding(store, id);
    for (let i = 0; i < 100 && !settled; i++) await Bun.sleep(10);
    stopped = settled;
  } finally {
    if (pid > 1) signalGroup(pid, "SIGKILL");
    await outcome;
    readLandingCancelsFrom({ get: () => undefined });
  }
  expect(tracked).toBe(true);
  expect(stopped).toBe(true);
  expect(await outcome).toEqual(new Error("landing cancelled by user"));
}, 30_000);
