// A reopen that resets the files discards the round, and the phases ticked
// for it go with it before the step's landing starts. A reopen that kept
// the files, or one that failed, keeps the choice.

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { QueueStore, type Job } from "../../../src/queue/queue.ts";
import { stepDoneHandler } from "../../../src/serve/runner-setup/index.ts";
import { DEFAULTS } from "../../queue/runner/runner-fixtures.ts";

const SPEC = "81-queue-and-runner";
const KEY = `aide/${SPEC}`;

let dir: string;
let store: QueueStore;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "aide-reopen-choice-"));
  store = new QueueStore({ defaults: DEFAULTS, resolve: () => ({ specFolders: [SPEC] }), pendingStepsPath: join(dir, "pending-steps.json") });
  store.setPendingSteps("aide", SPEC, ["implement", "archive"]);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** Ends a reopen as `outcome` says and returns the choice the landing saw
 *  when it started, and the choice left once the handler returned. */
const endReopen = (resetFiles: boolean, outcome: { ok: boolean; terminalReason: string }) => {
  const seen: { atLanding: string[] | undefined | "no landing" } = { atLanding: "no landing" };
  const handle = stepDoneHandler({
    store,
    specDir: (_project: string, folder: string) => folder,
    peekMachinerySpecDir: (_project: string, found: string) => join(dir, found),
    machineryProjectDir: () => dir,
    machinerySpecsRoot: () => join(dir, "specs"),
    forgetSpecCaches: () => {},
    rereadSpecCaches: () => {},
    landStepBranch: () => {
      seen.atLanding = store.pendingSteps[KEY];
      return Promise.resolve();
    },
    landStoppedStepBranch: () => Promise.resolve(),
  } as unknown as Parameters<typeof stepDoneHandler>[0]);
  handle({ id: "j", project: "aide", specFolder: SPEC, steps: ["reopen"], stepIndex: 0, resetFiles, results: [] } as unknown as Job, "reopen", outcome);
  return { atLanding: seen.atLanding, after: store.pendingSteps[KEY] };
};

describe("a reopen and the spec's saved phase choice", () => {
  test("a finished reopen that reset the files drops the choice before its landing starts", () => {
    const { atLanding, after } = endReopen(true, { ok: true, terminalReason: "completed" });
    expect(atLanding).toBeUndefined();
    expect(after).toBeUndefined();
  });

  test("a finished reopen that kept the files keeps the choice", () => {
    const { atLanding, after } = endReopen(false, { ok: true, terminalReason: "completed" });
    expect(atLanding).toEqual(["implement", "archive"]);
    expect(after).toEqual(["implement", "archive"]);
  });

  test("a reopen that failed keeps the choice, even one asked to reset", () => {
    expect(endReopen(true, { ok: false, terminalReason: "cli-error" }).after).toEqual(["implement", "archive"]);
  });
});
