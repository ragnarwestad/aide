// The one place an execution group's state changes. Every writer — the
// runner, the routes, a member's job settling, an Archive's merge —
// sends an event here, and the group's next state is what this machine
// answers. An event a state does not handle leaves the state as it is.
// A member is one of the group's specs (`ExecutionGroup.members`).

import { getNextSnapshot, setup } from "xstate";
import type { JobState } from "../../job-states.ts";
import type { ExecutionGroupState } from "./types.ts";

/** A member's job was written: its state, whether its current step is the
 *  group's Archive, whether its finished step is still being merged, and
 *  whether another job of the group is queued or running. */
export interface GroupJobChanged {
  type: "JOB_CHANGED";
  jobState: JobState;
  archive: boolean;
  landing: boolean;
  othersInFlight: boolean;
}

export type GroupEvent =
  | GroupJobChanged
  /** The runner started a member's step. */
  | { type: "STEP_STARTED" }
  /** A member's job was queued: the next member, or the first on Run. */
  | { type: "MEMBER_QUEUED" }
  /** Start on the group's card queued a member. */
  | { type: "START_PRESSED" }
  /** Archive on the group's card queued the shared Archive. */
  | { type: "ARCHIVE_PRESSED" }
  /** Stop on the card, or the group could not move on. */
  | { type: "STOP" }
  /** Every member that was to be implemented is: the group waits for Archive. */
  | { type: "MEMBERS_DONE" }
  /** The Archive's merge reached the default branch. */
  | { type: "ARCHIVE_LANDED" }
  /** The Archive's merge failed; the group stays on Archive. */
  | { type: "ARCHIVE_FAILED" }
  /** The runner's own check held the Archive back; nothing merged. */
  | { type: "ARCHIVE_HELD_BACK" };

const job = (event: GroupEvent): GroupJobChanged | undefined => event.type === "JOB_CHANGED" ? event : undefined;

export const executionGroupMachine = setup({
  types: { events: {} as GroupEvent },
  guards: {
    jobStopped: ({ event }) => ["waiting", "failed"].includes(job(event)?.jobState ?? ""),
    archiveInFlight: ({ event }) => !!job(event)?.archive && ["queued", "running"].includes(job(event)!.jobState),
    jobRunning: ({ event }) => job(event)?.jobState === "running",
    jobQueued: ({ event }) => job(event)?.jobState === "queued",
    archiveDone: ({ event }) => !!job(event)?.archive && job(event)!.jobState === "done",
    archiveCancelled: ({ event }) => !!job(event)?.archive && job(event)!.jobState === "cancelled",
    lastJobSettled: ({ event }) => {
      const changed = job(event);
      return !!changed && ["done", "cancelled"].includes(changed.jobState) && !changed.othersInFlight && !changed.landing;
    },
  },
}).createMachine({
  id: "executionGroup",
  initial: "prepared",
  on: {
    JOB_CHANGED: [
      { guard: "jobStopped", target: ".stopped" },
      { guard: "archiveInFlight", target: ".archiving" },
      { guard: "jobRunning", target: ".running" },
      { guard: "jobQueued", target: ".queued" },
    ],
    STEP_STARTED: ".running",
    MEMBER_QUEUED: ".queued",
    START_PRESSED: ".queued",
    ARCHIVE_PRESSED: ".archiving",
    STOP: ".stopped",
    MEMBERS_DONE: ".waiting-acceptance",
    ARCHIVE_LANDED: ".completed",
    ARCHIVE_FAILED: ".archiving",
  },
  states: {
    prepared: {},
    queued: {
      on: {
        JOB_CHANGED: [
          { guard: "archiveDone", target: "archiving" },
          { guard: "lastJobSettled", target: "stopped" },
        ],
      },
    },
    running: {
      on: {
        JOB_CHANGED: [
          { guard: "archiveDone", target: "archiving" },
          { guard: "lastJobSettled", target: "stopped" },
        ],
        ARCHIVE_HELD_BACK: "waiting-acceptance",
      },
    },
    stopped: {},
    "waiting-acceptance": {},
    archiving: {
      on: {
        JOB_CHANGED: { guard: "archiveCancelled", target: "stopped" },
        ARCHIVE_HELD_BACK: "waiting-acceptance",
      },
    },
    // Landed: nothing moves a completed group.
    completed: { type: "final" },
  },
});

/** The state a group in `state` moves to on `event`. */
export function nextGroupState(state: ExecutionGroupState, event: GroupEvent): ExecutionGroupState {
  // A final state takes no event, not even one the whole machine handles.
  if (executionGroupMachine.states[state]?.type === "final") return state;
  const snapshot = executionGroupMachine.resolveState({ value: state, context: {} });
  return getNextSnapshot(executionGroupMachine, snapshot, event).value as ExecutionGroupState;
}
