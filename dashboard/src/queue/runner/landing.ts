import type { QueueStore, WorkflowStep } from "../queue.ts";
import { nextLandingState, sendLanding, type LandingState } from "../landing/machine.ts";

interface LandingStep {
  index: number;
  step: WorkflowStep;
  now: () => string;
}

/** Stamp the named result when it is still the same unstamped step. */
export function stampStep(
  store: Pick<QueueStore, "get" | "update">,
  jobId: string,
  landed: LandingStep,
): void {
  const current = store.get(jobId);
  const entry = current?.results[landed.index];
  if (!entry || entry.step !== landed.step || entry.at !== undefined) return;
  const results = [...current.results];
  results[landed.index] = { ...entry, at: landed.now() };
  store.update(jobId, { results });
}

/** The merge's stage once its work is handed over, for the caller's own
 *  write, and the merge settled when the work does, stamping that step at
 *  the same instant when named. */
export function holdLanding(
  store: Pick<QueueStore, "get" | "update">,
  jobId: string,
  work: unknown,
  landed?: LandingStep,
): { patch: { landing: LandingState | undefined }; settled: Promise<void> } {
  const settle = (): void => {
    if (landed) stampStep(store, jobId, landed);
    sendLanding(store, jobId, { type: "SETTLED" });
  };
  const settled = Promise.resolve(work).then(settle, settle);
  return { patch: { landing: nextLandingState(store.get(jobId)?.landing, { type: "HANDED" }) }, settled };
}
