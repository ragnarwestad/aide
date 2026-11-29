// A provider's used-up usage limit, as one XState machine with one instance
// per provider (Claude, Codex, ...). Nothing stores an instance: each tick
// reads the provider's state off its jobs (`holdState`) and asks the machine
// where that tick's event takes it, and `usage-limit.ts` does what the answer
// says. The jobs stay the one record, so a restart keeps the hold.
//
// - free: none of the provider's steps waits for a reset.
// - held-known / held-unknown: a step waits for a reset, with or without a
//   reset time the AI named.
// - probing: one step was sent ahead to find out whether the limit reset.

import { getNextSnapshot, setup } from "xstate";

export const HOLD_STATES = ["free", "held-known", "held-unknown", "probing"] as const;
export type HoldState = typeof HOLD_STATES[number];

export type HoldEvent =
  /** A step on the provider completed after the stops, or a probe did: the limit has reset. */
  | { type: "RELEASED" }
  /** The deciding wait's time has come. */
  | { type: "RESET_DUE" };

export const usageLimitMachine = setup({ types: { events: {} as HoldEvent } }).createMachine({
  id: "usageLimit",
  initial: "free",
  states: {
    free: {},
    "held-known": { on: { RELEASED: "free", RESET_DUE: "free" } },
    "held-unknown": { on: { RELEASED: "free", RESET_DUE: "probing" } },
    // The probe's own outcome ends it: a completed step releases the
    // others, another limit stop holds the provider again.
    probing: {},
  },
});

/** The state a provider is in, read off its hold. */
export function holdState(hold: { probe?: unknown; known: boolean } | undefined): HoldState {
  if (!hold) return "free";
  if (hold.probe) return "probing";
  return hold.known ? "held-known" : "held-unknown";
}

/** Where `event` takes a provider in `state`; the state itself when the
 *  machine does not take the event there. */
export function nextHoldState(state: HoldState, event: HoldEvent): HoldState {
  const snapshot = usageLimitMachine.resolveState({ value: state, context: {} });
  return getNextSnapshot(usageLimitMachine, snapshot, event).value as HoldState;
}
