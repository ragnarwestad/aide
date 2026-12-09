// The queue editor's lease, as one XState machine. Opening the editor takes
// it; renewing keeps it; Save, Cancel or the time limit running out give it
// up. Opening it again from the same tab is allowed, and from another tab is
// refused while it is held.

import { getNextSnapshot, setup } from "xstate";

/** The queue editor's lease: the one tab with the editor open holds it, and
 *  the queue is paused while it is held.
 *  - free: no tab holds it; the queue runs.
 *  - leased: one tab holds it, until it saves, cancels or runs out of time. */
export type LeaseState = "free" | "leased";

export type LeaseEvent =
  /** A tab opens the editor. */
  | { type: "OPEN" }
  /** The tab holding the lease renews or reads it. */
  | { type: "RENEW" }
  /** The tab saves the order or closes the editor, or the lease could not be issued. */
  | { type: "RELEASE" }
  /** The time limit ran out. */
  | { type: "EXPIRE" };

export const leaseMachine = setup({ types: { events: {} as LeaseEvent } }).createMachine({
  id: "lease",
  initial: "free",
  states: {
    free: { on: { OPEN: "leased" } },
    leased: { on: { OPEN: "leased", RENEW: "leased", RELEASE: "free", EXPIRE: "free" } },
  },
});

export const nextLeaseState = (state: LeaseState, event: LeaseEvent): LeaseState =>
  getNextSnapshot(leaseMachine, leaseMachine.resolveState({ value: state, context: {} }), event).value as LeaseState;
