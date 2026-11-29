// Which Cancel stops a finished step's merge: a Cancel of the merge itself,
// wherever the merge is waiting, and not a Cancel of the job's next step.

import { expect, test } from "bun:test";
import { cancelLanding } from "../../../../src/serve/land-branch/cancel-landing.ts";
import { waitForDeploy } from "../../../../src/serve/deploy-job/landing-hold.ts";
import { landBranch } from "../../../../src/serve/land-branch";
import type { LandingState } from "../../../../src/queue/landing/machine.ts";
import { BRANCH, landCtx, landingGit, REPOS } from "../landing-fixtures.ts";

const LANDING = {
  step: "analyze" as const,
  repos: REPOS,
  failedNote: (why: string) => ({ key: "landing.analyzeLandingFailed" as const, values: { why } }),
};

type Row = { id: string; project: string; specFolder: string; state: string; landing?: LandingState; steps: string[]; stepIndex: number; deployWaitForLandings?: string[] };

function queueOf(jobs: Row[], transitions: string[]) {
  return {
    list: () => jobs,
    get: (id: string) => jobs.find((job) => job.id === id),
    update: (id: string, patch: object) => Object.assign(jobs.find((job) => job.id === id)!, patch),
    transition: (_id: string, event: string) => { transitions.push(event); return { ok: true }; },
    branchesFor: () => [],
    renamePendingModel: () => {},
  };
}

const land = (ctx: Record<string, unknown>, job: Row) => landBranch(
  ctx as unknown as Parameters<typeof landBranch>[0], job as unknown as Parameters<typeof landBranch>[1],
  { branch: BRANCH }, LANDING as unknown as Parameters<typeof landBranch>[3],
);

test("Cancel pressed while the merge waits for a running Deploy ends the job cancelled, and nothing is merged", async () => {
  const deploy: Row = { id: "deploy", project: "aide", specFolder: "deploy", steps: ["deploy"], stepIndex: 0, state: "running", deployWaitForLandings: [] };
  const job: Row = { id: "job-1", project: "aide", specFolder: "150-spec", steps: ["analyze"], stepIndex: 0, state: "done", landing: "handed" };
  const transitions: string[] = [];
  const git = landingGit();
  const queue = queueOf([deploy, job], transitions);
  const { ctx } = landCtx(git.run, { queue });
  ctx.beforeLanding = (j: { id: string }) => waitForDeploy(queue as never, j.id, 1);
  const work = land(ctx, job);
  await Bun.sleep(5);
  expect(job.landing).toBe("deploy-wait");
  cancelLanding(queue, job.id);
  await work;
  expect(git.calls).toEqual([]);
  expect(transitions).toEqual(["landing-cancelled"]);
});

test("a job cancelled while its finished step's merge waits still has that step's work merged", async () => {
  const job: Row = { id: "job-2", project: "aide", specFolder: "150-spec", steps: ["analyze", "implement"], stepIndex: 1, state: "cancelled", landing: "handed" };
  const transitions: string[] = [];
  const git = landingGit();
  const { ctx } = landCtx(git.run, { queue: queueOf([job], transitions) });
  await land(ctx, job);
  expect(git.calls.some((call) => call.args[0] === "merge")).toBe(true);
  expect(transitions).not.toContain("landing-cancelled");
});
