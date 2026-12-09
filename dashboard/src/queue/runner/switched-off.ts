// The switched-off hold, worked out from the jobs each tick like the
// usage-limit holds, so switching the provider on is all it takes.

import type { BoardMessage } from "../../messages/types.ts";
import { type Job } from "../queue.ts";
import { requireWorkflowStep } from "../../workflow-steps.ts";
import { switchedOff, type Provider } from "../providers/index.ts";
import type { ProviderOf } from "./usage-limit.ts";

/** The switched-off hold: a queued step whose provider is switched off in
 *  the Providers page waits until the provider is switched on again, or the
 *  step is given another provider. Returns the queued jobs it holds, with
 *  the sentence each is held with; a step the board runs itself, or a job
 *  whose merge is under way, is never held. */
export function switchedOffHolds(
  jobs: readonly Job[],
  providerOf: ProviderOf,
  providers: Record<string, Provider> | undefined,
): Map<string, BoardMessage> {
  const held = new Map<string, BoardMessage>();
  for (const job of jobs) {
    if (job.state !== "queued" || job.landing) continue;
    if (requireWorkflowStep(job.steps[job.stepIndex] ?? "").runBy === "board") continue;
    const key = providerOf(job);
    if (switchedOff(key, providers)) held.set(job.id, { key: "runner.providerSwitchedOff", values: { provider: providers![key]!.name } });
  }
  return held;
}
