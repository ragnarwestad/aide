// Cancel while a finished step's work is being merged and tested. The job
// reads `done` then — its step ended — so Cancel asks the merge itself to
// stop: the request is kept on the job (`src/queue/landing/machine.ts`), the scripts
// the merge runs for the job are stopped, and the merge ends the job
// `cancelled` at its next check. The scripts are tracked here by the job's
// id, since a process belongs to this server and nothing else.

import { landingCancelRequested, sendLanding, type LandingStore } from "../../queue/landing/machine.ts";
import { signalGroup } from "../../integrations/signal-group.ts";

const running = new Map<string, Set<number>>();
let jobs: Pick<LandingStore, "get"> | undefined;

/** The store the checks below read a Cancel from: the server's queue. */
export function readLandingCancelsFrom(store: Pick<LandingStore, "get">): void {
  jobs = store;
}

export function landingProcessGroups(): number[] {
  return [...running.values()].flatMap((pids) => [...pids]);
}

/** A script started for this job's landing, in a group of its own. */
export function trackLandingProcess(jobId: string, pid: number): void {
  const pids = running.get(jobId) ?? new Set<number>();
  pids.add(pid);
  running.set(jobId, pids);
}

export function untrackLandingProcess(jobId: string, pid: number): void {
  const pids = running.get(jobId);
  if (!pids) return;
  pids.delete(pid);
  if (pids.size === 0) running.delete(jobId);
}

/** Cancel pressed on a job whose landing is under way: the request is
 *  kept on the job and its scripts are stopped. */
export function cancelLanding(store: LandingStore, jobId: string): void {
  sendLanding(store, jobId, { type: "CANCEL" });
  for (const pid of running.get(jobId) ?? []) signalGroup(pid);
}

export function checkLandingCancel(jobId: string | undefined): void {
  if (jobId && landingCancelRequested(jobs?.get(jobId))) throw new Error("landing cancelled by user");
}
