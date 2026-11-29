// The one machine every change of a job's state is checked against. Each
// state lists the events it accepts and where they take the job; an event a
// state does not list is refused. `dashboard/docs/job-states.md`'s diagram
// draws this machine by hand, and `test/queue/store/transitions.test.ts`
// fails if the two ever disagree.

import { getNextSnapshot, setup } from "xstate";
import type { JobState } from "../../job-states.ts";
import type { TransitionEvent } from "../steps.ts";

export const jobMachine = setup({
  types: { events: {} as { type: TransitionEvent } },
}).createMachine({
  id: "job",
  initial: "queued",
  states: {
    queued: {
      on: {
        start: "running",
        "no-step-left": "done",
        cancel: "cancelled",
        "replace-schedule-wait": "failed",
      },
    },
    running: {
      on: {
        "step-succeeded": "queued",
        "step-succeeded-last": "done",
        "step-failed": "failed",
        "run-stopped": "failed",
        "limit-reached": "waiting",
        "process-gone": "failed",
        retry: "queued",
        "restart-unbegun": "queued",
        cancel: "cancelled",
      },
    },
    done: {
      on: {
        "retry-late": "queued",
        // A landing that failed is not a spec that is done. The STEP
        // succeeded, so `complete()` has already written `done`; only from
        // THAT state, because `complete()` may have queued the job's next
        // step before the landing settles, and a late landing failure must
        // not overwrite a job that has moved on: it is refused instead, as
        // any event this state does not list.
        "landing-failed": "failed",
        // The project's own suite went red on the merged result, so nothing
        // was pushed.
        "landing-held": "failed",
        // Cancel pressed while the finished step's work was being merged and
        // tested: nothing was pushed, and the job says a person ended it.
        "landing-cancelled": "cancelled",
      },
    },
    // A stop a post-run check may still send on: an analyze stopped on
    // shared files once its dependencies are in, a landing retried.
    failed: {
      on: {
        "retry-late": "queued",
        restart: "queued",
      },
    },
    // A provider wait can restart after reset, end as cancelled on Cancel or
    // when a newer job for its spec has the step, or fail when its schedule's
    // next run is due first.
    waiting: {
      on: {
        cancel: "cancelled",
        "wait-taken-over": "cancelled",
        "cancel-schedule-wait": "cancelled",
        "replace-schedule-wait": "failed",
        "retry-late": "queued",
        "limit-reset": "queued",
      },
    },
    // Start on a cancelled Merge or scheduled job runs it again as the same job.
    cancelled: {
      on: {
        restart: "queued",
      },
    },
  },
});

/** Where `event` takes a job in `state`, or undefined when the state refuses it. */
export function nextJobState(state: JobState, event: TransitionEvent): JobState | undefined {
  const snapshot = jobMachine.resolveState({ value: state, context: {} });
  if (!snapshot.can({ type: event })) return undefined;
  return getNextSnapshot(jobMachine, snapshot, { type: event }).value as JobState;
}

/** Every `(from, event) -> to` the machine allows, read off it. */
export const TRANSITIONS: Readonly<Partial<Record<JobState, Partial<Record<TransitionEvent, JobState>>>>> =
  Object.fromEntries(Object.entries(jobMachine.config.states ?? {}).map(([state, node]) =>
    [state, { ...(node.on as Partial<Record<TransitionEvent, JobState>>) }]));
