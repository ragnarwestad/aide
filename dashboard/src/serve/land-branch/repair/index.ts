import { landingPolicy } from "../policy/index.ts";
import type { Job, QueueStore } from "../../../queue/queue.ts";
import { runProjectSuiteBeforePush } from "../test-gate.ts";
import { greenResultsForLand } from "../seen-green.ts";
import { testRepairSession } from "./session.ts";
import type { GateVerdict } from "../test-gate.ts";
import type { GatedJob } from "../seen-green.ts";
/** A merge whose tests went red on the merged result, handed to an AI session
 *  that may fix the failing tests on the source branch before the merge is rebuilt and tested again. */
export interface RepairRequest { root: string; branch: string; verdict: GateVerdict; job: GatedJob }
export function repairable(verdict: GateVerdict): boolean {
  return !verdict.ok && !verdict.terminalReason && typeof verdict.error === "object" && verdict.error.key === "landing.testsRedOnMerge"
    && !!verdict.failedTests?.length && verdict.failedTests.every((test) => !!test.file);
}
export function repairLanding(run: (request: RepairRequest) => Promise<boolean>) {
  let rounds = 0;
  return async (request: RepairRequest): Promise<boolean> => {
    if (rounds >= 2 || !repairable(request.verdict)) return false;
    rounds++;
    return run(request);
  };
}

export function createLandingGate(queue: QueueStore, scriptDir?: string, queueMirrorPath?: string) {
  const repairs = new Map<string, ReturnType<typeof repairLanding>>();
  // What the attempt before a repair found red, for the attempt after it.
  const reds = new Map<string, GateVerdict["red"]>();
  return async (root: string, job: Job, branch: string, button: string) => {
    const policy = landingPolicy(job.steps[job.stepIndex]);
    const gatedJob = policy.sharesGreenResults ? greenResultsForLand(job, queue.list()) : job;
    let repair = repairs.get(job.id);
    if (!repair && policy.repairsTests) {
      repair = repairLanding(testRepairSession(queue.defaults, job, scriptDir, () => queue.get(job.id)?.state === "cancelled"));
      repairs.set(job.id, repair);
    }
    try {
      const verdict = await runProjectSuiteBeforePush(root, gatedJob, branch, { scriptDir, queueMirrorPath, button, repair, red: reds.get(job.id) });
      if (verdict.repaired) reds.set(job.id, verdict.red);
      else { repairs.delete(job.id); reds.delete(job.id); }
      return verdict;
    } catch (error) {
      repairs.delete(job.id);
      reds.delete(job.id);
      throw error;
    }
  };
}
