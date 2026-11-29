// The queue keeps its newest jobs up to a cap. A scheduled entry's latest
// job is never the one dropped: whether the entry is due is worked out from
// that job, and without it a window already run would read as never run.

import { isScheduleKey } from "../../project/spec-names.ts";
import type { Job } from "../types.ts";

/** Drops the oldest jobs until `jobs` is within `cap`, keeping each
 *  scheduled entry's latest job. `jobs` is in the order they were added. */
export function evictOverCap(jobs: Map<string, Job>, cap: number): void {
  if (jobs.size <= cap) return;
  const latest = new Map<string, string>();
  for (const job of jobs.values()) if (isScheduleKey(job.specFolder)) latest.set(`${job.project}/${job.specFolder}`, job.id);
  const kept = new Set(latest.values());
  for (const id of [...jobs.keys()]) {
    if (jobs.size <= cap) return;
    if (!kept.has(id)) jobs.delete(id);
  }
}
