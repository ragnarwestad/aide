// The one machine every change of a finished step's merge stage goes
// through (`LandingState`).
//
// The step's work is handed over when the step ends, may wait for a running
// Deploy, then waits for the repository's merge lock, merges, tests and
// pushes, one repository at a time. Cancel is kept on the job like every
// other stage, so a restart cannot lose it, and an event that arrives after
// it cannot overwrite it.

import { getNextSnapshot, setup } from "xstate";

/** The stage a finished step's merge is in, kept on its job as `landing`;
 *  a job with no `landing` has no merge in flight. "Landing" is the code's
 *  word for what the board calls Merge. */
export const LANDING_STATES = [
  /** The step ended and handed its work over to be merged. */
  "handed",
  /** A running Deploy holds the merge back. */
  "deploy-wait",
  /** Waits for a repository's merge lock. */
  "lock-wait",
  "merging",
  /** The project's tests run on the merged result. */
  "testing",
  /** The merge is pushed and its branch deleted; a Cancel no longer stops it. */
  "pushing",
  /** A repository's merge is on its default branch and the next one's follows. */
  "pushed",
  /** A person pressed Cancel: the merge sees it at its next check, or boot
   *  after a restart, and ends the job cancelled. */
  "cancel-requested",
  /** In flight when the server stopped; run again at boot. */
  "cut",
] as const;

export type LandingState = typeof LANDING_STATES[number];

export type LandingEvent =
  /** The step ended with work to merge, or a cut merge is run again at boot. */
  | { type: "HANDED" }
  /** A running Deploy holds the merge back. */
  | { type: "WAIT_FOR_DEPLOY" }
  /** The merge asks for a repository's lock: the first, the next, or again after a refusal. */
  | { type: "WAIT_FOR_LOCK" }
  /** The lock was given and the merge began. */
  | { type: "LOCK_TAKEN" }
  /** The project's tests run on the merged result. */
  | { type: "TESTS" }
  /** The merge is pushed and its branch deleted. */
  | { type: "PUSH" }
  /** A repository's merge reached its default branch. */
  | { type: "REPO_LANDED" }
  /** A person pressed Cancel. */
  | { type: "CANCEL" }
  /** The merge ended, whatever its outcome. */
  | { type: "SETTLED" }
  /** The server stopped with the merge in flight. */
  | { type: "CUT" };

const IN_FLIGHT = { CANCEL: "cancel-requested", SETTLED: "idle", CUT: "cut" } as const;

export const landingMachine = setup({ types: { events: {} as LandingEvent } }).createMachine({
  id: "landing",
  initial: "idle",
  states: {
    idle: { on: { HANDED: "handed" } },
    handed: { on: { ...IN_FLIGHT, WAIT_FOR_DEPLOY: "deploy-wait", WAIT_FOR_LOCK: "lock-wait" } },
    "deploy-wait": { on: { ...IN_FLIGHT, WAIT_FOR_LOCK: "lock-wait" } },
    "lock-wait": { on: { ...IN_FLIGHT, LOCK_TAKEN: "merging" } },
    merging: { on: { ...IN_FLIGHT, TESTS: "testing", PUSH: "pushing", WAIT_FOR_LOCK: "lock-wait" } },
    testing: { on: { ...IN_FLIGHT, PUSH: "pushing", WAIT_FOR_LOCK: "lock-wait" } },
    // Pushing: a Cancel here would stop nothing. A push refused because the
    // default branch moved goes back to testing the merge on the new one.
    pushing: { on: { SETTLED: "idle", CUT: "cut", WAIT_FOR_LOCK: "lock-wait", TESTS: "testing", REPO_LANDED: "pushed" } },
    // A repository's merge is on its default branch, and the next one's
    // follows: the job takes no Cancel, which would read cancelled with
    // work already landed.
    pushed: { on: { SETTLED: "idle", CUT: "cut" } },
    // Kept across a restart: boot ends the job cancelled instead of merging.
    "cancel-requested": { on: { SETTLED: "idle" } },
    cut: { on: { HANDED: "handed", CANCEL: "cancel-requested", SETTLED: "idle" } },
  },
});

/** Where `event` takes a merge in `state` (absent: none in flight), or
 *  `state` itself when the machine does not take the event there. */
export function nextLandingState(state: LandingState | undefined, event: LandingEvent): LandingState | undefined {
  const snapshot = landingMachine.resolveState({ value: state ?? "idle", context: {} });
  if (!snapshot.can(event)) return state;
  const next = getNextSnapshot(landingMachine, snapshot, event).value as LandingState | "idle";
  return next === "idle" ? undefined : next;
}

/** A store a merge's stage is written through. */
export interface LandingStore {
  get(id: string): { landing?: LandingState } | undefined;
  update(id: string, patch: { landing?: LandingState }): unknown;
}

/** Moves job `id`'s merge on `event` and writes the stage when it changed.
 *  Returns the stage the job's merge is in afterwards. */
export function sendLanding(store: LandingStore, id: string, event: LandingEvent): LandingState | undefined {
  const job = store.get(id);
  if (!job) return undefined;
  const next = nextLandingState(job.landing, event);
  if (next !== job.landing) store.update(id, { landing: next });
  return next;
}

/** Whether a Cancel can still stop the merge: not once it is pushing. */
export const landingCancelTaken = (state: LandingState | undefined): boolean =>
  nextLandingState(state, { type: "CANCEL" }) === "cancel-requested";

/** Whether a person has asked for this job's merge to stop. */
export const landingCancelRequested = (job: { landing?: LandingState } | undefined): boolean =>
  job?.landing === "cancel-requested";

/** A stage read back from the queue file: a merge that was in flight when
 *  the last process stopped is `cut`, a Cancel asked for stays asked for.
 *  `true` and `landingCut` are how earlier versions wrote the same. */
export function restoredLanding(raw: { landing?: unknown; landingCut?: unknown }): LandingState | undefined {
  if (raw.landing === "cancel-requested") return "cancel-requested";
  return raw.landing || raw.landingCut ? "cut" : undefined;
}
