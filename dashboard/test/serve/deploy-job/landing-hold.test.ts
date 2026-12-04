// A deploy held back by a landing says which spec is landing and which step,
// in the words its row uses, so the reader can find it on the board.

import { describe, expect, test } from "bun:test";
import { formatMessage } from "../../../src/messages/format.ts";
import { gerund } from "../../../src/format/gerund.ts";
import { deployHold, deployWaitsFor, waitForDeploy } from "../../../src/serve/deploy-job/landing-hold.ts";
import type { Job } from "../../../src/queue/queue.ts";

const job = (o: Partial<Job>): Job =>
  ({ id: "j", project: "aide", specFolder: "745-list-the-ways", steps: ["analyze", "implement", "archive"], stepIndex: 2, state: "running", ...o }) as Job;

describe("deployHold", () => {
  test("names a landing spec as project:number with the step that is landing, and counts the others", () => {
    const queuedLanding = job({ id: "b", project: "skjera", specFolder: "96-code-health", state: "queued", stepIndex: 2, landing: "merging" });
    const hold = deployHold([
      job({ id: "a", landing: "merging" }),
      queuedLanding,
      job({ id: "c" }),
    ]);
    expect(hold.key).toBe("runner.landingPause");
    expect(hold.inner).toEqual({
      key: "runner.landingAndMore",
      values: { count: 1 },
      inner: { key: "runner.landingRunning", values: { doing: "archive", spec: "aide:745" } },
    });
    expect(deployHold([queuedLanding]).inner).toEqual({ key: "runner.landingRunning", values: { doing: "implement", spec: "skjera:96" } });
  });

  test("names a Merge by its branch and project, not as a spec", () => {
    const hold = deployHold([job({ id: "m", specFolder: "land", steps: ["land"], stepIndex: 0, branch: "fix/deploy-hold-wording", landing: "merging" })]);
    expect(hold.inner).toEqual({ key: "runner.mergeOfRunning", values: { branch: "fix/deploy-hold-wording", project: "aide" } });
  });

  test("leaves out the deploy job itself", () => {
    const hold = deployHold([job({ id: "d", specFolder: "deploy", steps: ["deploy"], stepIndex: 0, landing: "merging" })], "d");
    expect(hold.inner).toEqual({ key: "runner.landingUnnamed" });
  });

  test("with no landing job to name, it says that something is still finishing", () => {
    expect(deployHold([]).inner).toEqual({ key: "runner.landingUnnamed" });
  });
});

describe("a {doing} value", () => {
  test("is drawn as the step's word on the row, not as the step's id", () => {
    const text = formatMessage("nb", { key: "runner.landingRunning", values: { doing: "archive", spec: "aide:745" } });
    expect(text.toLowerCase()).toContain(gerund("nb", "archive").toLowerCase());
    expect(text).toContain("aide:745");
  });
});


test("queued Deploy waits for every landing under way, admitted at its repository or not, and ignores historical capture (AC-6)", () => {
  const deploy = job({ id: "deploy", specFolder: "deploy", steps: ["deploy"], stepIndex: 0, state: "queued", deployWaitForLandings: ["first"] });
  const jobs = [deploy, job({ id: "first", landing: "merging" }), job({ id: "later", landing: "merging" })];
  expect(deployWaitsFor(jobs, deploy.id, new Set(["later"])).map((j) => j.id)).toEqual(["first", "later"]);
  for (const landing of jobs.slice(1)) landing.landing = undefined;
  expect(deployWaitsFor(jobs, deploy.id)).toEqual([]);
});

test("a later landing waits outside the merge lock until Deploy ends or is cancelled", async () => {
  for (const state of ["done", "cancelled", "failed"] as const) {
    const deploy = job({ id: "deploy", specFolder: "deploy", steps: ["deploy"], stepIndex: 0, state: "running", deployWaitForLandings: ["first"] });
    const first = job({ id: "first", landing: "merging" });
    const later = job({ id: "later", landing: "merging" });
    const jobs = [deploy, first, later];
    const queue = {
      list: () => jobs,
      get: (id: string) => jobs.find((j) => j.id === id),
      update: (id: string, patch: Partial<Job>) => Object.assign(jobs.find((j) => j.id === id)!, patch),
    };
    expect(await waitForDeploy(queue, first.id, 1)).toBe(true);
    let released = false;
    const wait = waitForDeploy(queue, later.id, 1).then((ok) => { released = ok; });
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(released).toBe(false);
    expect(later.errorReason).toBe("held-back");
    Object.assign(deploy, { state });
    await wait;
    expect(released).toBe(true);
    expect(later.errorReason).toBeUndefined();
  }
});


test("queued Deploy lets a landing register its pending merge (AC-1)", async () => {
  const deploy = job({ id: "deploy", steps: ["deploy"], stepIndex: 0, state: "queued" });
  const landing = job({ id: "landing", landing: "merging" });
  const jobs = [deploy, landing];
  expect(await waitForDeploy({ list: () => jobs, get: id => jobs.find(j => j.id === id), update: () => undefined }, landing.id)).toBe(true);
});
