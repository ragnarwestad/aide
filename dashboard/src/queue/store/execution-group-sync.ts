// What a job's write tells the execution group it belongs to: the job's
// logs, and the event that moves the group's state (`execution-groups/machine.ts`).

import type { ExecutionGroupStore } from "../execution-groups/index.ts";
import type { Job } from "../types.ts";

/** Bring `job`'s group up to date with `job`, read beside the other jobs in `queued`. */
export function syncExecutionGroup(groups: ExecutionGroupStore, queued: Iterable<Job>, job: Job): void {
  if (!job.executionGroupId || !groups.get(job.executionGroupId)) return;
  const group = groups.get(job.executionGroupId)!;
  const history = {
    id: job.id,
    specFolder: job.specFolder,
    logs: job.results.map((result) => ({ step: result.step, sessionId: result.sessionId, streamFile: result.streamFile })),
  };
  const jobs = [...group.jobs.filter((entry) => entry.id !== job.id), history];
  const othersInFlight = [...queued].some((other) =>
    other.id !== job.id && other.executionGroupId === group.id && (other.state === "queued" || other.state === "running"));
  groups.send(group.id, {
    type: "JOB_CHANGED", jobState: job.state, archive: job.steps[job.stepIndex] === "archive", landing: !!job.landing, othersInFlight,
  }, { jobs, currentMember: job.specFolder });
}
