import { deployBlockingLanding } from "../../queue/job-rules/deploy-priority.ts";
import type { BoardMessage } from "../../messages/types.ts";
import { type Job, type QueueStore } from "../../queue/queue.ts";
import { landingStepIndex } from "../../format/gerund.ts";
import { specReference } from "../../project/spec-folder.ts";
import { landingCancelRequested, sendLanding } from "../../queue/landing/machine.ts";

/** The landings a deploy waits for. A queued deploy waits for every one
 *  in flight, admitted at its repository or not: the deploy restarts the
 *  server, and a landing the restart catches is cut short. The queue's
 *  order decides only which of a deploy and a Merge not yet started goes
 *  first. */
export function deployWaitsFor(jobs: Job[], exceptJobId?: string, _admitted?: ReadonlySet<string>): Job[] {
  const deploy = jobs.find((job) => job.id === exceptJobId);
  return jobs.filter((job) => job.id !== exceptJobId && job.landing &&
    (deploy?.state === "queued" || !deploy?.deployWaitForLandings || deploy.deployWaitForLandings.includes(job.id)));
}

/** A landing that is merging, testing or pushing, rather than waiting its turn. */
const MERGING_NOW = new Set(["merging", "testing", "pushing"]);

/** One landing, as its row names it. */
function landingMessage(job: Job): BoardMessage {
  // A Merge is named as its row is: by its branch, not as a spec.
  if (job.steps[job.stepIndex] === "land" && job.branch) {
    return { key: "runner.mergeOfRunning", values: { branch: job.branch, project: job.project } };
  }
  return {
    key: "runner.landingRunning",
    values: {
      doing: job.steps[landingStepIndex(job.state, job.stepIndex)] ?? "archive",
      spec: specReference(job.project, job.specFolder),
    },
  };
}

/** `position` is the deploy's place in the queue: past first, the jobs
 *  ahead of it start before it does, so the hold names its place too.
 *  It names one landing, one merging now if there is one, and counts the
 *  rest, so the sentence stays one line however many are in flight. */
export function deployHold(jobs: Job[], exceptJobId?: string, admitted?: ReadonlySet<string>, position?: number): BoardMessage {
  const waitsFor = deployWaitsFor(jobs, exceptJobId, admitted);
  const first = waitsFor.find((job) => MERGING_NOW.has(job.landing ?? "")) ?? waitsFor[0];
  const inner: BoardMessage = !first ? { key: "runner.landingUnnamed" }
    : waitsFor.length > 1 ? { key: "runner.landingAndMore", values: { count: waitsFor.length - 1 }, inner: landingMessage(first) }
    : landingMessage(first);
  return position !== undefined && position > 1
    ? { key: "runner.landingPauseQueued", values: { position }, inner }
    : { key: "runner.landingPause", inner };
}

export async function waitForDeploy(
  queue: Pick<QueueStore, "list" | "get" | "update">,
  jobId: string,
  pollMs = 250,
): Promise<boolean> {
  let held = false;
  while (deployBlockingLanding(queue.list(), jobId)) {
    if (landingCancelRequested(queue.get(jobId))) return false;
    if (!held) {
      queue.update(jobId, { error: { key: "runner.deployPriority" }, errorReason: "held-back" });
      sendLanding(queue, jobId, { type: "WAIT_FOR_DEPLOY" });
      held = true;
    }
    await new Promise((resolve) => setTimeout(resolve, pollMs));
  }
  if (held && queue.get(jobId)?.errorReason === "held-back") queue.update(jobId, { error: undefined, errorReason: undefined });
  return !landingCancelRequested(queue.get(jobId));
}
