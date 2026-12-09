// What a queued job looks like to a page. Both the list and the
// single-job page need this, and neither owns it.

import type { ProviderLimit } from "../../../queue/queue.ts";
import type { TestChange } from "../../../queue/runner/types.ts";
import type { TddPhase } from "../../../queue/aide-run-store.ts";
import type { Sentence } from "../../../messages/types.ts";
import type { ErrorReason, JobState } from "../../../job-states.ts";

export interface QueueRowView {
  id: string;
  /** The execution group the job runs for, when it is a group member's. */
  executionGroupId?: string;
  project: string;
  specFolder: string;
  /** What a `create` job is making, in words. A create job's
   *  `specFolder` is a provisional key until the spec lands, and a row
   *  labelled `new-abc123de` tells the reader nothing about what is
   *  running. Absent on every other job, whose spec has a real name. */
  createTitle?: string;
  steps: string[];
  stepIndex: number;
  /** The steps whose box a reader may still tick or untick while this
   *  job runs: the tail that has not started, plus every
   *  later phase the job does not have. Worked out server-side, by the
   *  same function that decides what the edit route accepts — a box
   *  drawn live for an edit the store would refuse is a click that
   *  answers with a refusal instead of a change. Absent, or empty, for
   *  every job that is not running: then the row locks as it always
   *  did. */
  editableSteps?: string[];
  /** The job's place for each step it has waiting in the board-wide waiting
   *  order, keyed by step, including blocked work and pending merges. */
  waitingPhases?: Record<string, NonNullable<QueueRowView["queuePosition"]>>;
  /** The job's place in the board-wide waiting order: `n` of `total` entries,
   *  the entry's `id`, the step it waits to run and why it waits. A merge or
   *  deploy already waiting for its lock is the place shown. */
  queuePosition?: { n: number; total: number; id?: string; reason?: string; operation?: string };
  state: JobState;
  landing?: unknown;
  branch?: string;
  mergeTarget?: string;
  mergeActivity?: "testing" | "merging" | "running";
  landPushStarted?: boolean;
  /** A Merge's branch is no longer on origin, so it cannot be started again. */
  branchGone?: boolean;
  /** Remove took the job off Jobs. */
  removedAt?: string;
  deploy?: { restartedAt?: string };
  spentUsd: number;
  /** The same figure in tokens. A NUMBER here, not the stored
   *  split: the page shows a compact total and nothing else, and the
   *  render layer has no business knowing the shape of a result file.
   *  Absent means nothing measured it — the cell shows a dash. */
  spentTokens?: number;
  timeoutSec: number;
  createdAt: string;
  startedAt?: string;
  /** When the job ended, as the queue recorded it: a job whose process died
   *  has this though it left no result to take an end from. */
  finishedAt?: string;
  /** The commit a deploy's fetch reached. */
  deployCommit?: string;
  /** The render-side mirror of `Job.stepStartedAt`: when the
   *  step now in flight was actually spawned. Absent whenever the job has
   *  no step actually running right now — including while merely `queued`
   *  for its next one. */
  stepStartedAt?: string;
  stopReason?: string;
  /** When the board starts a job stopped on its AI's usage limit again —
   *  the render-side mirror of `Job.usageLimitWait`. Absent once it has
   *  started, or for a stop that has no restart. */
  usageLimitWait?: { until: string; resetKnown: boolean };
  /** The name of the provider the current step runs, or ran, on. */
  provider?: string;
  /** The pull request a `pr`-mode run opened for this job's code branch
   *  Stored on the job rather than derived at render time —
   *  only the run that called `gh` knows the URL, and there is nothing
   *  on this machine to re-derive it from. */
  prUrl?: string;
  /** Why the branch itself did not reach origin. Shown beside
   *  the branch: the step succeeded and its work is committed, only the
   *  push failed. Why `gh` opened no pull request is NOT here — that one
   *  is the step's own answer, on `StepResultView.prError` below. */
  pushError?: string;
  error?: Sentence | Sentence[];
  /** Why the job's own landing was refused, when it was refused for
   *  something the row can offer a way out of. Stored on the job
   *  and read from here: a landing happens with nobody's
   *  browser attached, so the reason cannot ride in a redirect the way
   *  a button's refusal does.
   */
  errorReason?: ErrorReason;
  /** The job's own persisted landing failure, independent of
   *  `state`/`error` — see `Job.landingError`. */
  landingError?: Sentence | Sentence[];
  /** Raw git/tool output behind `error` — see
   *  `Job.errorDetail`. */
  errorDetail?: string;
  dependencyNotice?: Sentence;
  /** What this job ran on. Shown next to the cost, because a figure
   *  without its model cannot be compared with the next one. */
  model?: string;
  /** The model id the run of that step reported (`claude-opus-5-5`), when
   *  it reported one — shown beside `model`. */
  modelId?: string;
  /** The job's own per-step model choices, so an attempt built for one
   *  step can carry THAT step's model rather than the row's (which is
   *  the running or last step's). */
  stepModels?: Record<string, string>;
  /** The provider each step runs on, as a key. */
  stepProviders?: Record<string, string>;
  /** The effort level this step ran at, when one was chosen.
   *  Absent means none was — a real, valid resting state, unlike
   *  `model`, which a job always carries a real value for. */
  effort?: string;
  /** Which third of an `implement` step is running RIGHT NOW,
   *  from the report `/aide-implement` sends at each TDD
   *  boundary. Set by the server only for a running implement whose
   *  session the store has an answer for — every other row leaves it
   *  absent and reads exactly as it did before. Absent is the ordinary
   *  case, not an error: a run whose reports never arrived says
   *  "running" and fills nothing. */
  tddPhase?: TddPhase;
  /** One entry per step the job has FINISHED, in the order they ran.
   *  A job is not one step: `steps[stepIndex]` names only the last one
   *  it reached, and placing a two-step job by that alone left the
   *  first step's line speaking for an older attempt: a finished
   *  analysis read as failed. */
  results?: StepResultView[];
}

/** A review or a verification of an implement step, as the list draws its
 *  line: how it ended, how long it took, and its own dollars and tokens
 *  (the total alone). */
export interface SideRunView {
  outcome: string;
  tool?: string;
  durationSec?: number;
  costUsd?: number;
  tokens?: number;
  /** The model id the session's own log named, when it named one. */
  modelId?: string;
  provider?: { key: string; name: string };
  providerLimit?: ProviderLimit;
}

/** The little of a step's result the LIST needs. The job page's
 *  `JobStepResultView` carries more and stays assignable to this — one
 *  shape, seen at two altitudes. `step` is optional because a result
 *  written by an older runner has no step name; such an entry matches no
 *  phase rather than the wrong one. */
export interface StepResultView {
  step?: string;
  ok: boolean;
  /** Which CLI ran this step — what a phase line names beside a model
   *  whose choice name is no longer configured. */
  tool?: string;
  /** How the step ended, in the runner's own words — what tells a guard
   *  refusal (`not-implemented-yet`, `acceptance-criteria-unticked`)
   *  apart from a run that was actually tried. */
  terminalReason?: string;
  /** An analyze that found nothing to change, which ended the job. */
  noChangeNeeded?: boolean;
  costUsd: number;
  /** When this step ENDED. Absent on a result written before
   *  the runner recorded it, and then that step simply has no duration
   *  to show. */
  at?: string;
  /** When this step STARTED — the render-side mirror of
   *  `StepResult.startedAt`. Absent on a result written before the runner
   *  recorded one, or before this field existed; the step's duration then
   *  falls back to the boundary it always used. */
  startedAt?: string;
  /** This step's own token total, absent when the run did not measure
   *  one. Per STEP, because a phase line speaks for its own attempt and
   *  not for the job's running total. */
  tokens?: number;
  /** The model id this step's own log named, when it named one. */
  modelId?: string;
  /** The review and the verification of an implement step, when they ran.
   *  `costUsd` and `tokens` above are the total over them and the step's own
   *  session. */
  review?: SideRunView;
  verify?: SideRunView;
  /** The tests the step's own commits added and removed, by directory. */
  testChanges?: TestChange[];
  /** The usage limit that stopped this step, as the tool reported it —
   *  present only on such a step. */
  providerLimit?: ProviderLimit;
  /** The provider this step ran on, as it was named then. */
  provider?: { key: string; name: string };
  /** Whether `costUsd` was READ off the tool's own output or stood in
   *  for it. A killed step reports 0, because a SIGKILLed run prints no
   *  usage and there is nothing to measure it from.
   *  Absent means measured: every record written before the flag
   *  existed came from a run that printed its own figure. */
  costMeasured?: boolean;
  /** Why `gh` opened no pull request for this step's branch — the
   *  render-side mirror of `StepResult.prError`. Per STEP, and shown on
   *  that step's own phase line for the same reason its duration is:
   *  one step called `gh`, and the row has a line for it. */
  prError?: string;
}

/** What a step's review and verification spent between them, in dollars and
 *  tokens: a part that is missing counts as 0. */
export function sidesSpent(result: StepResultView): { usd: number; tokens: number } {
  const sides = [result.review, result.verify];
  return {
    usd: sides.reduce((sum, s) => sum + (s?.costUsd ?? 0), 0),
    tokens: sides.reduce((sum, s) => sum + (s?.tokens ?? 0), 0),
  };
}

/** Whether anything summed over these steps was a stand-in rather than a
 *  measurement. The job page's Steps table marks each step for itself;
 *  this is what the TOTALS built on top of them ask, so a
 *  spec total of "41.13" cannot read as money spent when 35 of it is a
 *  ceiling nobody measured. */
export function anyCostUnmeasured(results: StepResultView[] | undefined): boolean {
  return (results ?? []).some((r) => r.costMeasured === false);
}
