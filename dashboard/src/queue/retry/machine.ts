// A step's automatic retry, as one XState machine. A failure the board may
// retry sends the first attempt to a retry: at once, or after a pause when
// the model was at capacity. The attempt is read off the job's `retry`
// record (`attemptOf`); nothing else is stored.

import { getNextSnapshot, setup } from "xstate";

/** How many attempts one press gets: the first and one automatic retry. */
export const MAX_ATTEMPTS = 2;

/** Where one press of a step stands between its first attempt and its one
 *  automatic retry. */
export const RETRY_STATES = [
  /** The run the press started. */
  "first-attempt",
  /** The first attempt failed on a model at capacity; the retry waits for a pause to pass. */
  "retry-due",
  /** The retry may start. */
  "retry-ready",
  /** The automatic retry is running. */
  "second-attempt",
  /** The retry failed too: the board retries no more. */
  "exhausted",
] as const;
export type RetryState = typeof RETRY_STATES[number];

export type RetryEvent =
  /** The attempt failed in a way the board may retry at once. */
  | { type: "FAILED" }
  /** The attempt failed on a model at capacity: retried after a pause. */
  | { type: "FAILED_LATER" }
  /** The pause has passed. */
  | { type: "DUE" }
  /** The retry started. */
  | { type: "STARTED" };

export const retryMachine = setup({ types: { events: {} as RetryEvent } }).createMachine({
  id: "retry",
  initial: "first-attempt",
  states: {
    "first-attempt": { on: { FAILED: "retry-ready", FAILED_LATER: "retry-due" } },
    "retry-due": { on: { DUE: "retry-ready" } },
    "retry-ready": { on: { STARTED: "second-attempt" } },
    "second-attempt": { on: { FAILED: "exhausted", FAILED_LATER: "exhausted" } },
    exhausted: {},
  },
});

export const nextRetryState = (state: RetryState, event: RetryEvent): RetryState =>
  getNextSnapshot(retryMachine, retryMachine.resolveState({ value: state, context: {} }), event).value as RetryState;

/** The state of the attempt numbered `attempt` (1 for the first). */
export const attemptState = (attempt: number): RetryState => attempt >= MAX_ATTEMPTS ? "second-attempt" : "first-attempt";
