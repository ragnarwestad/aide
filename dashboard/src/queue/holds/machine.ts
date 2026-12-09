// Why a queued job does not start, as one XState machine per job. Each pass
// of the runner finds the first hold that applies (`runner/holds.ts`). The
// state is read off the job: a `held-back` sentence on it, or none.

import { getNextSnapshot, setup } from "xstate";

/** Whether a hold keeps a queued job from starting on this pass of the
 *  runner, and whether its row says why. */
export const HOLD_STATES = [
  /** No hold applies: the job is free to start. */
  "free",
  /** A hold with no sentence applies: the job waits, its row says nothing. */
  "held-quietly",
  /** A hold with a sentence applies: the job waits with that sentence on its row. */
  "held",
] as const;
export type HoldState = typeof HOLD_STATES[number];

export type HoldEvent =
  /** A hold with a sentence applies. */
  | { type: "HOLD" }
  /** A hold with no sentence applies. */
  | { type: "WAIT" }
  /** No hold applies. */
  | { type: "FREE" };

const anyPass = { HOLD: "held", WAIT: "held-quietly", FREE: "free" } as const;

export const holdMachine = setup({ types: { events: {} as HoldEvent } }).createMachine({
  id: "hold",
  initial: "free",
  states: {
    free: { on: anyPass },
    "held-quietly": { on: anyPass },
    held: { on: anyPass },
  },
});

export const nextHoldState = (state: HoldState, event: HoldEvent): HoldState =>
  getNextSnapshot(holdMachine, holdMachine.resolveState({ value: state, context: {} }), event).value as HoldState;

/** A job's state, read off it: a `held-back` sentence means held. */
export const heldState = (job: { errorReason?: string }): HoldState => job.errorReason === "held-back" ? "held" : "free";
