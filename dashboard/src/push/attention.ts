// Who needs a person, decided from two things a job holds: its state and
// how many step results it has. Compared with what the observer saw last
// time, that is enough to tell "just entered a waiting state" from "was
// already there and has been updated again" — see `index.ts` for the
// snapshot itself.

import type { MessageKey } from "../messages/catalog.ts";
import { specNumber } from "../project/spec-folder.ts";
import { createEndedWithoutSpec } from "../queue/create-failure.ts";
import { jobKind, type Job } from "../queue/queue.ts";
import { MAX_ATTEMPTS } from "../queue/runner/retry.ts";
import type { ScheduleNotify } from "../queue/schedule.ts";
import {
  ACCEPTANCE_CRITERIA_UNTICKED, WAITS_FOR_PERSON, waitsForPerson, type JobState, type StopReason,
} from "../queue/steps.ts";
import { isSpecFolder } from "../project/spec-names.ts";

/** What the observer remembers of a job between two changes. */
export interface Seen {
  state: JobState;
  results: number;
  /** Whether it was a create that had ended without a spec. */
  createFailed?: boolean;
}

export const seenOf = (job: Job): Seen => ({
  state: job.state,
  results: job.results.length,
  createFailed: createEndedWithoutSpec(job),
});

/** A change in a job that earns a push notification, and what it says. */
export interface Attention {
  /** What happened:
   *  - `failed`: a spec's job entered a state that waits for a person;
   *  - `archive-held-back`: an archive ended the job `done` with nothing
   *    archived, because acceptance criteria are still unticked;
   *  - `create-failed`: a create ended without a spec;
   *  - `schedule-run`: a scheduled run ended, when its entry asks to hear. */
  kind: "failed" | "archive-held-back" | "create-failed" | "schedule-run";
  step: string;
  reason?: StopReason;
  /** How a scheduled run ended, for `schedule-run`. */
  outcome?: ScheduleOutcome;
  /** The numbers of the specs a shared-files stop added to the analysis's record. */
  specs?: string[];
  attempts?: number;
}

export type ScheduleOutcome = "done" | "failed";

/** The entry's choice for a scheduled job, read only when asked; null
 *  when the entry is gone. */
export type ScheduleChoice = () => ScheduleNotify | null;

const SCHEDULE_OUTCOMES = new Set<JobState>(["done", "failed"]);

/** One notification when a scheduled run ENDS (the edge into a final
 *  state), by the entry's own choice. `cancelled` is a person's own act
 *  and has no outcome here. */
function scheduleRunAttention(prev: Seen | undefined, job: Job, choice?: ScheduleChoice): Attention | null {
  if (!SCHEDULE_OUTCOMES.has(job.state) || job.state === prev?.state) return null;
  const wanted = choice?.();
  if (!wanted || wanted === "never") return null;
  if (wanted === "failure" && job.state === "done") return null;
  return { kind: "schedule-run", step: "schedule", outcome: job.state as ScheduleOutcome };
}

const DIED_WITHOUT_RESULT = new Set(["runner.runVanished", "runner.serverRestarted"]);
const diedWithoutResult = (job: Job): boolean =>
  [job.error ?? []].flat().some((e) => typeof e !== "string" && DIED_WITHOUT_RESULT.has(e.key));

export function attentionFor(prev: Seen | undefined, job: Job, scheduleChoice?: ScheduleChoice): Attention | null {
  // A create that ended without a spec names its project and title and
  // opens New spec, once: the edge of the rule, not the state, is the trigger.
  if (createEndedWithoutSpec(job)) return prev?.createFailed ? null : { kind: "create-failed", step: "create" };
  if (jobKind(job) === "schedule") return scheduleRunAttention(prev, job, scheduleChoice);
  // A create still under way has no spec to name and none to open.
  if (!isSpecFolder(job.specFolder)) return null;
  const last = job.results.at(-1);
  if (job.state !== prev?.state && WAITS_FOR_PERSON.has(job.state)) {
    // A step whose process died left no result of its own, so the step
    // that was in flight is the one at `stepIndex`; the others ended with one.
    const step = diedWithoutResult(job) ? job.steps[job.stepIndex] : (last?.step ?? job.steps[job.stepIndex]);
    const specs =
      job.stopReason === "shared-files"
        ? (last?.sharedFiles ?? []).map((s) => specNumber(s.spec))
        : undefined;
    return {
      kind: "failed",
      step: step ?? "implement",
      reason: job.stopReason,
      attempts: job.retry?.action === step && job.retry.previousAttempt ? job.retry.attempts : undefined,
      ...(specs?.length ? { specs } : {}),
    };
  }
  if (
    job.state === "done" &&
    job.results.length > (prev?.results ?? 0) &&
    last?.terminalReason === ACCEPTANCE_CRITERIA_UNTICKED
  ) {
    return { kind: "archive-held-back", step: "archive" };
  }
  return null;
}

/** How many specs wait for a person: a spec of a project the board serves
 *  whose newest job, by `createdAt`, waits for a person (`waitsForPerson`).
 *  A cancelled job is a person ending a run, so it is not the newest: the
 *  Running tab (`jobsShown`) skips it the same way.
 *  Only spec folders count (`isSpecFolder`): not a scheduled job, a deploy, or
 *  a create that has no number yet. Two jobs with the same `createdAt` are
 *  settled by the order given, which is newest first as `queue.list()` has it. */
export function waitingCount(jobs: readonly Job[], serves: (project: string) => boolean): number {
  const latest = new Map<string, Job>();
  for (const job of jobs) {
    if (job.state === "cancelled" || !serves(job.project) || !isSpecFolder(job.specFolder)) continue;
    const key = `${job.project}/${job.specFolder}`;
    const seen = latest.get(key);
    if (!seen || job.createdAt > seen.createdAt) latest.set(key, job);
  }
  let n = 0;
  for (const job of latest.values()) if (waitsForPerson(job)) n += 1;
  return n;
}

const SCHEDULE_KEYS: Record<ScheduleOutcome, MessageKey> = {
  done: "push.scheduleDone",
  failed: "push.scheduleFailed",
};

export function messageKeyFor(a: Attention): MessageKey {
  if (a.kind === "schedule-run") return SCHEDULE_KEYS[a.outcome ?? "failed"];
  if (a.kind === "archive-held-back") return "push.archiveHeldBack";
  if (a.kind === "create-failed") return "push.createFailed";
  // A run stopped early says why; any other failure says only that it failed.
  if (a.reason === "tests-red") return "push.stoppedTestsRed";
  if (a.reason === "acceptance-criteria") return "push.stoppedAcceptanceCriteria";
  if (a.reason === "shared-files") return a.specs?.length ? "push.stoppedSharedFilesNamed" : "push.stoppedSharedFiles";
  if (a.reason === "model-at-capacity") return "push.stoppedModelAtCapacity";
  if (a.reason === "sent-back") return "push.stoppedSentBack";
  if (a.reason === "timeout") return a.attempts === MAX_ATTEMPTS ? "push.stoppedTimeoutAfterTwoAttempts" : "push.stoppedTimeout";
  return a.attempts === MAX_ATTEMPTS ? "push.failedAfterTwoAttempts" : "push.failed";
}
