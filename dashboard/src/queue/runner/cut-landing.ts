// A landing the last process never finished — stopped by a restart, a
// crash or a power cut — is run again at boot, from the step's own result
// file, through the same hook that started it. The store reads such a job
// back with its merge `cut` (`src/queue/landing/machine.ts`); a merge dropped instead
// would leave a step's work on its branch for good. Running one twice is
// safe: a branch already merged and gone is nothing to land. A Cancel asked
// for before the stop ends the job cancelled here instead.

import { isGroupMemberRun } from "../execution-groups/actions.ts";
import type { WorkflowStep } from "../queue.ts";
import type { RunnerOptions, StepOutcome } from "./types.ts";
import { holdLanding, stampStep } from "./landing.ts";
import { landingCancelRequested, sendLanding } from "../landing/machine.ts";

export function resumeCutLandings(
  o: Pick<RunnerOptions, "store" | "readResult" | "onStepDone"> & { now?: () => string },
): void {
  const now = o.now ?? (() => new Date().toISOString());
  const settle = (id: string): void => { sendLanding(o.store, id, { type: "SETTLED" }); };
  for (const job of o.store.list()) {
    // Cancel was asked for before the stop: nothing more is merged, and a
    // job whose step had ended reads cancelled, as a merge that saw it would.
    if (landingCancelRequested(job)) {
      settle(job.id);
      o.store.transition(job.id, "landing-cancelled", { finishedAt: now() });
      continue;
    }
    if (job.landing !== "cut") continue;
    const step = job.results.at(-1)?.step as WorkflowStep | undefined;
    if (step === "archive" && isGroupMemberRun(job)) {
      settle(job.id);
      o.store.transition(job.id, "landing-cancelled", { finishedAt: now() });
      continue;
    }
    const landed = step ? { index: job.results.length - 1, step, now } : undefined;
    const raw = job.resultFile ? o.readResult(job.resultFile) : null;
    if (!step || !raw) {
      settle(job.id);
      if (landed) stampStep(o.store, job.id, landed);
      console.error(`queue: ${job.project}/${job.specFolder}'s landing was cut short and has no result to land from`);
      continue;
    }
    const work = o.onStepDone?.(job, step, raw as Partial<StepOutcome>);
    if (!work) {
      settle(job.id);
      stampStep(o.store, job.id, landed!);
      continue;
    }
    // Held the way `Runner.complete` holds it: the job's next step waits.
    const hold = holdLanding(o.store, job.id, work, landed);
    o.store.update(job.id, hold.patch);
  }
}
