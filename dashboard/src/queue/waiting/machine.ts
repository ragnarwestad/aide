// The waiting queue as two XState machines: a job's place in it
// (`EntryState`), and a claim on the merge lock (`dispatch.ts`). A claim is
// pending until the queue admits it and the lock is free, or rejected when
// its work was cancelled. A paused queue, a refusal or a busy lock leave it
// pending.

import { getNextSnapshot, setup } from "xstate";

/** Where a job stands in the waiting queue, read off the job each time the
 *  queue is refreshed (`entryState`). */
export const ENTRY_STATES = [
  /** No place: the job is neither queued nor running, or its merge is under way. */
  "unlisted",
  /** A queued group Archive, checked for open acceptance criteria before it is listed. */
  "unchecked",
  /** Queued, or held aside, with a place in the order. */
  "listed",
  /** Running; it keeps its place until it ends. */
  "started",
] as const;
export type EntryState = typeof ENTRY_STATES[number];

export type EntryEvent =
  /** The job was queued. */
  | { type: "QUEUED" }
  /** A group's Archive was queued: its acceptance criteria are checked first. */
  | { type: "ARCHIVE_QUEUED" }
  /** The runner checked the Archive and found nothing open. */
  | { type: "CHECKED" }
  /** The job started. */
  | { type: "STARTED" }
  /** The job left the queue: it ended, or its Archive had criteria open. */
  | { type: "LEFT" };

export const entryMachine = setup({ types: { events: {} as EntryEvent } }).createMachine({
  id: "waitingEntry",
  initial: "unlisted",
  states: {
    unlisted: { on: { QUEUED: "listed", ARCHIVE_QUEUED: "unchecked", STARTED: "started" } },
    unchecked: { on: { CHECKED: "listed", LEFT: "unlisted" } },
    listed: { on: { STARTED: "started", LEFT: "unlisted" } },
    started: { on: { QUEUED: "listed", LEFT: "unlisted" } },
  },
});

export const nextEntryState = (state: EntryState, event: EntryEvent): EntryState =>
  getNextSnapshot(entryMachine, entryMachine.resolveState({ value: state, context: {} }), event).value as EntryState;

/** Where a job stands, read off the job: the machine's state it is in now. */
export function entryState(
  job: { state: string; landing?: unknown; steps: readonly string[]; stepIndex: number },
  archiveChecked: boolean,
  /** A job that holds a place while it is not queued: a started Merge before
   *  its merge asks for the lock, a step a usage limit stopped, a choice of
   *  approach waiting for its answer. */
  heldAside = false,
): EntryState {
  if (heldAside) return "listed";
  if (job.landing) return "unlisted";
  if (job.state === "running") return "started";
  if (job.state !== "queued") return "unlisted";
  if (job.steps[job.stepIndex] !== "archive") return "listed";
  return archiveChecked ? "listed" : "unchecked";
}

/** Whether an entry no longer in the snapshot keeps its place in the order. */
export const keepsPlace = (state: EntryState | undefined): boolean => state === "unchecked" || state === "started";

export const CLAIM_STATES = ["pending", "admitted", "rejected"] as const;
export type ClaimState = typeof CLAIM_STATES[number];

export type ClaimEvent =
  /** The queue let the claim in and the lock was free. */
  | { type: "ADMITTED" }
  /** The work the claim was for was cancelled. */
  | { type: "CANCELLED" };

export const claimMachine = setup({ types: { events: {} as ClaimEvent } }).createMachine({
  id: "lockClaim",
  initial: "pending",
  states: {
    pending: { on: { ADMITTED: "admitted", CANCELLED: "rejected" } },
    admitted: {},
    rejected: {},
  },
});

export const nextClaimState = (state: ClaimState, event: ClaimEvent): ClaimState =>
  getNextSnapshot(claimMachine, claimMachine.resolveState({ value: state, context: {} }), event).value as ClaimState;
