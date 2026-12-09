// The workflow's own vocabulary: which steps exist, which order they
// run in, and which states a job passes through — the piece every
// other file in this split reaches for first.

import type { Job } from "./types.ts";
import { RESULT_TOOLS, RUNNABLE_TOOLS, type ResultTool, type RunnableTool } from "./providers/tools.ts";
import { WORKFLOW_STEP_RECORDS, requireWorkflowStep, workflowControls } from "../workflow-steps.ts";
import effortLevelsData from "../../../core/scripts/lib/effort-levels.json" with { type: "json" };
import { inFlight } from "./job-rules/activity.ts";
export { inFlight, jobActivity, writing, type JobActivity } from "./job-rules/activity.ts";
import {
  ACCEPTANCE_CRITERIA_UNTICKED,
  isRunStop,
  type StopReason,
} from "../step-endings.ts";
import { isScheduleKey } from "../project/spec-names.ts";
import { JOB_STATES, type JobState } from "../job-states.ts";

export { ACCEPTANCE_CRITERIA_UNTICKED, isRunStop };
export type { StopReason };
export { JOB_STATES, type JobState };

// `core/scripts/aide-run-spec` reads the same list from
// core/scripts/lib/workflow-steps.json — the shared file both
// sides import/read instead of declaring their own copy.
//
// There is deliberately no `resolve` step: a merge
// that fails is the merging step's problem, so `archive` resolves the
// conflict itself rather than a sixth phase standing beside the five.
//
// `reopen` is a step too: an archived spec whose work has to be
// done again is taken back into the active list by a step like any
// other, so that the dashboard's control and `/aide-reopen` in a
// terminal are one operation with one path. Queueable, but deliberately
// NOT part of the workflow arc (`HISTORY_STEPS`, `parse-status.ts`'s own
// list, the bash `WORKFLOW_ARC`) — it is not a stage a spec passes
// through, and draws no phase line: `specPhases()` returns the four
// and the Logs tab lists the step.
//
// `schedule` is a step too: a project's own recurring job — a
// cron entry naming a prompt file in its repo, not an aide skill — runs
// through this same store, runner and render machinery. Its
// `specFolder` is a `schedule-<name>` tracking key that never resolves
// under the specs root, the same SHAPE `create`'s provisional key
// already has, though the exemption is separate new logic in
// `parseJobRequest` below rather than a copy of `create`'s (which lives
// in a wholly different parser, `parseCreateRequest`). Queueable and,
// like `explore`/`reopen`, deliberately not part of
// the workflow arc: a schedule run is not a stage any spec passes
// through.
//
// `deploy` is the board's own: Deploy on the project the board runs from is
// a job of its own, run by the server and finished by the process that
// starts after its restart (`serve/deploy-job/`). Its `specFolder` is the
// tracking key `deploy`, which no spec folder is.

// TypeScript cannot infer a literal union from a JSON import (an array
// of strings types as `string[]`), and `WorkflowStep` is consumed as a
// literal union across thirteen other files — so this one type-level
// list is hand-written, and its only job is to exist for the type
// checker. The assertion below is what keeps it honest: importing this
// module throws the moment its members and workflow-steps.json's
// `workflowSteps` disagree, in every process that loads it (the
// dashboard and every test alike).
export type WorkflowStep = string;

/** The steps the server runs itself, in its own process (`runBy: "board"`
 *  in workflow-steps.json), so `aide-run-spec --command` never takes one.
 *  They are queued, started and ended like any other step, but take no
 *  slot. */
export const BOARD_STEPS = WORKFLOW_STEP_RECORDS.filter((step) => step.runBy === "board").map((step) => step.name);
export const WORKFLOW_STEPS: readonly WorkflowStep[] = WORKFLOW_STEP_RECORDS.map((step) => step.name);

// The effort levels a step may be run at, read the same way
// WORKFLOW_STEPS is above — one shared file, a hand-written literal
// union for the type checker, and a runtime assertion that throws the
// moment the two disagree. `ultracode` is deliberately not a member
// (see core/scripts/lib/effort-levels.json's own comment).
export type EffortLevel = "low" | "medium" | "high" | "xhigh" | "max";

const KNOWN_EFFORT_LEVELS: readonly EffortLevel[] = ["low", "medium", "high", "xhigh", "max"];

export const EFFORT_LEVELS = effortLevelsData.effortLevels as readonly EffortLevel[];

if (
  EFFORT_LEVELS.length !== KNOWN_EFFORT_LEVELS.length ||
  !KNOWN_EFFORT_LEVELS.every((l) => (EFFORT_LEVELS as readonly string[]).includes(l))
) {
  throw new Error(
    `dashboard/src/queue/steps.ts's EffortLevel union and ` +
      `core/scripts/lib/effort-levels.json disagree: file has ` +
      `${JSON.stringify(EFFORT_LEVELS)}, union has ${JSON.stringify(KNOWN_EFFORT_LEVELS)}`,
  );
}

/** Keep only jobs after the newest round-discarding job that completed and
 *  landed: a reopen that reset the files. */
export function currentWorkRoundJobs<T extends {
  steps: readonly string[];
  state: string;
  landing?: unknown;
  resetFiles?: boolean;
  createdAt: string;
  startedAt?: string;
}>(
  jobs: T[],
): T[] {
  const at = (job: T): number => Date.parse(job.startedAt ?? job.createdAt) || 0;
  const discardsTheRound = (job: T): boolean =>
    job.steps.includes("reopen") && job.resetFiles === true;
  const boundary = jobs
    .filter((job) => job.state === "done" && !job.landing && discardsTheRound(job))
    .reduce((latest, job) => Math.max(latest, at(job)), -Infinity);
  return boundary === -Infinity ? jobs : jobs.filter((job) => at(job) > boundary);
}

/** The steps a spec's row draws a box for, in the order they run — and
 *  so the steps a running job's tail may be given. It is
 *  narrower than `WORKFLOW_STEPS` on purpose: `create` cannot be run
 *  for a spec that exists, `explore` is not a phase of the work.
 *
 *  `queue-list.ts` keeps the same list, because the render layer does
 *  not import this module; the two are hand-paired: change one and
 *  change the other. */
export const PHASE_STEPS = workflowControls().map((step) => step.name);

/** Which steps a reader may still tick or untick on a job, in workflow
 *  order — the tail that has not started, plus every phase the job does
 *  not have that would run AFTER the one running now.
 *
 *  One function for two callers: the store refuses anything it does not
 *  name, and `serve.ts` puts it on the row so a box is never drawn live
 *  for an edit the store would refuse. Nothing but a RUNNING job has an
 *  editable tail — a job between two steps is a job whose next step may
 *  start in the same instant, and the window is under two seconds. */
export function tailEdits(job: Pick<Job, "steps" | "stepIndex" | "state">): string[] {
  if (job.state !== "running") return [];
  const current = job.steps[job.stepIndex];
  if (current === undefined) return [];
  const rank = WORKFLOW_STEPS.indexOf(current as WorkflowStep);
  const tail = new Set(job.steps.slice(job.stepIndex + 1));
  return PHASE_STEPS.filter(
    (s) => tail.has(s) || (!job.steps.includes(s) && WORKFLOW_STEPS.indexOf(s) > rank),
  );
}

// Why a run ended early. A job that did not finish, and that nobody
// stopped, is `failed`; the stop reason says why. The one exception is a
// usage limit: the board starts the step again when the limit resets, so
// that job is `waiting`.
// `tests-red`: the landing ran the project's own suite on the merged
// result and it went red, so nothing was pushed.
// `acceptance-criteria` is an analyze the runner stopped at the spec's
// `criteriaChecks: stop`: the description needs putting right first.
// `shared-files` is an analyze the runner stopped because another open
// spec's analysis lists the same files: the two specs must be ordered first.
// `model-at-capacity` is a step the provider had no room for: unlike a
// usage limit it has no reset to wait for, and another model runs at once.
// `sent-back` is an implement that found its spec, analysed short, not small
// after all: the board queues a full analysis and implement again.
/** The states in which a job waits for a person. `cancelled` is not one:
 *  a person ended it themselves, and `waiting` goes on by itself. */
export const WAITS_FOR_PERSON = new Set<JobState>(["failed"]);

/** Whether a finished job waits for a person: it failed (a conflict is a
 *  failure), or it is an archive held back on unticked acceptance criteria. */
export const waitsForPerson = (
  job: { state: string; results?: readonly { terminalReason?: string }[] },
): boolean =>
  WAITS_FOR_PERSON.has(job.state as JobState) ||
  (job.state === "done" && job.results?.at(-1)?.terminalReason === ACCEPTANCE_CRITERIA_UNTICKED);

/** States where a job still owns its work. Anything else has released
 *  it, and the same step may be queued again.
 *
 *  There is no `awaiting-approval` state: every step lands its own
 *  work, so there is nothing between steps to hold a job for. */
export const UNFINISHED = new Set<string>(["queued", "running"]);

/** Every event that can move a job's state, named for what
 *  actually triggers it rather than for the state it produces — two of
 *  these ("step-succeeded" and "step-succeeded-last") share a trigger
 *  the runner already distinguishes before it writes anything, so the
 *  table stays a pure function of (state, event). */
export type TransitionEvent =
  | "start" // queued -> running: tick, a slot is free
  | "no-step-left" // queued -> done: tick, nothing left to run
  | "cancel" // queued|running -> cancelled: a person pressed Cancel
  | "step-succeeded" // running -> queued: step ok, more steps left
  | "step-succeeded-last" // running -> done: step ok, last step
  | "step-failed" // running -> failed: the step reported failure
  | "run-stopped" // running -> failed: the run was stopped early (timeout, criteria checks, ...)
  | "limit-reached" // running -> waiting: a provider's usage limit; started again at its reset
  | "process-gone" // running -> failed: the process died with no result
  | "retry" // running -> queued: one eligible automatic second attempt
  | "retry-late" // failed|waiting|done -> queued: a post-run check spends the same allowance
  | "landing-failed" // done -> failed: a landing did not finish
  | "landing-held" // done -> failed: the landing's suite went red
  | "landing-cancelled" // done -> cancelled: Cancel pressed while it merged
  | "cancel-schedule-wait" // waiting -> cancelled: Cancel pressed on a scheduled quota wait
  | "replace-schedule-wait" // waiting|queued -> failed: the next scheduled run was due while it waited or was held by a usage limit
  | "limit-reset" // waiting -> queued: its provider's usage limit has reset
  | "wait-taken-over" // waiting -> cancelled: a newer job for its spec has the step it waited to run
  | "restart" // failed|cancelled -> queued: Start pressed on a failed or cancelled Merge
  | "restart-unbegun"; // running -> queued: the server restarted before a Merge was let into the repository

/** Every `(from, event) -> to` the job machine allows (`job-rules/job-machine.ts`),
 *  read off it for the documentation's diagram and its tests. */
export { TRANSITIONS } from "./job-rules/job-machine.ts";

/** The one step an archived spec may be asked for. A literal
 *  step name and never a denylist of the others: a list to be kept in
 *  step with `WORKFLOW_STEPS` is the drift this repo already names
 *  three times over. */
export const ARCHIVE_ONLY_STEP = "reopen";

export { RUNNABLE_TOOLS, type RunnableTool };

/** A tool name off a file, or undefined when it is not one of ours. */
export function asRunnableTool(value: unknown): RunnableTool | undefined {
  return typeof value === "string" && (RUNNABLE_TOOLS as readonly string[]).includes(value)
    ? (value as RunnableTool)
    : undefined;
}

/** The same, widened by the one value a result file carries that is not
 *  a CLI at all: `none` is the deterministic `create` path. */
export function asResultTool(value: unknown): ResultTool | undefined {
  return (RESULT_TOOLS as readonly unknown[]).includes(value) ? (value as ResultTool) : undefined;
}

/** Whether a landing is under way in `project`. A landing moves that
 *  project's own checkouts and no other's, so Reset, Close and a test
 *  server wait for this one — never for a landing somewhere else on the
 *  board. */
export function landingInProject(jobs: Job[], project: string): boolean {
  return jobs.some((job) => job.landing && job.project === project);
}

/** The tracking key of a deploy job. A tracking key is what a job that
 *  works on no spec carries in `specFolder` — `deploy`, `land` or
 *  `schedule-<name>` (`scheduleTrackingKey`); no spec folder is called this. */
export const DEPLOY_KEY = "deploy";
/** The tracking key of a Merge job: a board-run job that tests and merges a
 *  branch already on origin (`aide merge`), with no AI. The code says
 *  "land"/"landing" where the UI and docs say "Merge". */
export const LAND_KEY = "land";

/** What a job is, read from the step it is on: one of a spec's own steps,
 *  or a job the Running page draws as a row of its own. */
export type JobKind = "spec" | "schedule" | "deploy" | "land" | "close" | "reopen";

/** A Close or a Reopen is drawn as a row of its own, never as its spec's;
 *  a reopen that has gone on to the spec's next step is the spec's again. */
export function jobKind(job: { steps: readonly string[]; stepIndex: number; specFolder: string }): JobKind {
  const step = job.steps[job.stepIndex ?? 0];
  if (step === "deploy" || step === "land" || step === "close" || step === "reopen") return step;
  return step === "schedule" && isScheduleKey(job.specFolder) ? "schedule" : "spec";
}

export function deployUnderWay(jobs: readonly Job[], project: string): "queued" | "running" | undefined {
  const job = jobs.find((candidate) => candidate.project === project && jobKind(candidate) === "deploy" && inFlight(candidate));
  return job?.state === "queued" || job?.state === "running" ? job.state : undefined;
}

/** Whether the job's CURRENT step holds one of the runner's slots. A slot is
 *  one unit of the queue's concurrency limit, `maxConcurrent` steps running
 *  at once. A step that takes none neither counts against it nor waits for
 *  it; the same job's next step is asked again when it starts. A board step
 *  (deploy, land) runs in the server's own process, and a create takes about
 *  a minute and gives a spec its number, so neither takes a slot. */
export const takesSlot = (job: { steps: readonly string[]; stepIndex: number }): boolean =>
  requireWorkflowStep(job.steps[job.stepIndex] ?? "").takesSlot;
