// Holding a queued job: the reason it waits is written on its row, only
// when it changed, and taken off again by the first pass that does not
// hold it.

import { heldState, nextHoldState } from "../holds/machine.ts";
import { pendingDeploy } from "../job-rules/deploy-priority.ts";
import type { BoardMessage } from "../../messages/types.ts";
import type { Job, QueueStore } from "../queue.ts";
import { specReference } from "../../project/spec-folder.ts";
import { jobKind, takesSlot, writing } from "../steps.ts";
import { dependencyHold, NOT_CHECKED, type DependencyHolds } from "./dependency-hold.ts";
import { usageLimitStopSuperseded } from "./usage-limit.ts";

export interface HoldAnswers {
  dependencies?: DependencyHolds;
  notAnalyzed?: Map<string, BoardMessage>;
  approachChoice?: Map<string, BoardMessage>;
  deployWaitsForLanding?: Map<string, BoardMessage>;
  usageLimit?: Map<string, BoardMessage>;
  switchedOff?: Map<string, BoardMessage>;
  /** Not a hold: these archives end before the hold loop. */
  acceptanceOpen?: Set<string>;
}

/** A hold is a reason the runner's tick leaves a queued job queued instead
 *  of starting it. They are checked in this order and the first that
 *  applies wins, so the row names one reason at a time. */
export const HOLD_NAMES = [
  "retry-not-due",
  "provider-switched-off",
  "usage-limit",
  /** Every runner slot is taken; only a step that takes one waits. */
  "no-free-slot",
  /** The job's own Merge is still under way; its next step waits for it. */
  "own-landing",
  /** Another job for the same spec is running. */
  "same-spec-running",
  /** An archive waits while work on any spec folder it moves is still open. */
  "spec-work-open",
  /** An archive or Merge waits while a deploy is running. */
  "deploy-priority",
  /** An archive or Merge waits for another archive or Merge in its project. */
  "project-landing",
  /** A deploy waits while a Merge is in flight: it restarts the process that runs it. */
  "deploy-waits-for-landing",
  "not-analyzed",
  /** An implement waits until one of the spec's approaches is chosen. */
  "approach-choice",
  /** The job waits until a spec it depends on has archived. */
  "dependency",
] as const;
export type HoldName = (typeof HOLD_NAMES)[number];

/** Skip this tick without putting a sentence on the row. */
export const WAIT = Symbol("wait");
type HoldAnswer = BoardMessage | typeof WAIT | undefined;

export interface HoldContext {
  jobs: () => readonly Job[];
  maxConcurrent: number;
  now: string;
  answers: HoldAnswers;
  /** Whether `candidate`'s merge is still waiting, behind `job` in the queue. */
  mergeWaitsBehind?: (candidate: Job, job: Job) => boolean;
}

interface Hold {
  name: HoldName;
  check: (job: Job, at: HoldContext) => HoldAnswer;
}

const answer = (answers: Map<string, BoardMessage> | undefined, id: string): BoardMessage | undefined => answers?.get(id);
const stepOf = (job: Job) => job.steps[job.stepIndex];

/** Every hold in the order a queued job is checked. */
export const HOLDS: readonly Hold[] = [
  { name: "retry-not-due", check: (job, at) =>
    job.retry?.dueAt && Date.parse(job.retry.dueAt) > Date.parse(at.now) ? WAIT : undefined },
  { name: "provider-switched-off", check: (job, at) => answer(at.answers.switchedOff, job.id) },
  { name: "usage-limit", check: (job, at) => answer(at.answers.usageLimit, job.id) },
  { name: "no-free-slot", check: (job, at) => takesSlot(job) &&
    at.jobs().filter((candidate) => candidate.state === "running" && takesSlot(candidate)).length >= at.maxConcurrent
    ? WAIT : undefined },
  { name: "own-landing", check: (job) => job.landing ? WAIT : undefined },
  // Only a spec's own steps share a folder: every Land, Deploy and cleanup
  // carries the same key, and one waiting for another is named below.
  { name: "same-spec-running", check: (job, at) => jobKind(job) === "spec" && at.jobs().some((candidate) =>
    candidate.state === "running" && candidate.project === job.project && candidate.specFolder === job.specFolder)
    ? WAIT : undefined },
  // An archive moves every folder it takes; work still queued, running or
  // waiting for a usage limit on one of them would find its folder gone. A
  // waiting step a newer job for its spec took over is never started again.
  { name: "spec-work-open", check: (job, at) => {
    if (stepOf(job) !== "archive") return undefined;
    const folders = new Set([job.specFolder, ...(job.groupMembers ?? [])]);
    const jobs = at.jobs();
    const open = jobs.find((candidate) => candidate.id !== job.id && candidate.project === job.project &&
      folders.has(candidate.specFolder) && jobKind(candidate) === "spec" && stepOf(candidate) !== "archive" &&
      (candidate.state === "queued" || candidate.state === "running" ||
        (candidate.state === "waiting" && !usageLimitStopSuperseded(jobs, candidate))));
    return open ? { key: "runner.archiveWaitsForSpecWork", values: { spec: specReference(open.project, open.specFolder) } } : undefined;
  } },
  { name: "deploy-priority", check: (job, at) =>
    (stepOf(job) === "archive" || stepOf(job) === "land") && pendingDeploy(at.jobs())
      ? { key: "runner.deployPriority" } : undefined },
  { name: "project-landing", check: (job, at) => {
    const step = stepOf(job);
    if (step !== "archive" && step !== "land") return undefined;
    const held = at.jobs().find((candidate) => {
      if (candidate.id === job.id || candidate.project !== job.project) return false;
      const other = stepOf(candidate);
      if (step === "land") return candidate.landing && (other === "archive" || other === "land") && !at.mergeWaitsBehind?.(candidate, job);
      return (other === "archive" && writing(candidate)) || (other === "land" && candidate.landing);
    });
    if (!held) return undefined;
    return stepOf(held) === "land" && held.branch
      ? { key: "runner.waitingForMerge", values: { branch: held.branch, project: held.project } }
      : { key: "runner.archiveRunning" };
  } },
  { name: "deploy-waits-for-landing", check: (job, at) => answer(at.answers.deployWaitsForLanding, job.id) },
  { name: "not-analyzed", check: (job, at) => answer(at.answers.notAnalyzed, job.id) },
  { name: "approach-choice", check: (job, at) => answer(at.answers.approachChoice, job.id) },
  { name: "dependency", check: (job, at) => {
    const dependency = dependencyHold(at.answers.dependencies, job.id);
    if (dependency === NOT_CHECKED) return WAIT;
    return dependency === undefined ? undefined : {
      key: "runner.dependencyNotArchived",
      values: { dependency: specReference(job.project, dependency) },
    };
  } },
];

/** The first hold that applies, with a sentence when the row has one. */
export function holdFor(job: Job, at: HoldContext): { name: HoldName; reason?: BoardMessage } | undefined {
  for (const hold of HOLDS) {
    const result = hold.check(job, at);
    if (result === WAIT) return { name: hold.name };
    if (result) return { name: hold.name, reason: result };
  }
  return undefined;
}

/** Hold one job with the reason it is held for RIGHT NOW. Written
 *  only when it changed: an unconditional update would rewrite the
 *  mirror every two seconds for a job that is doing nothing. `held`
 *  collects the ids this pass held. */
export function holdJob(store: QueueStore, held: Set<string>, job: Job, reason: BoardMessage): void {
  held.add(job.id);
  // Every caller reaches this with a job that IS queued right now,
  // so the reason it holds for is always the current one — whatever
  // `errorReason` an earlier, unrelated attempt left behind (a refused
  // landing's own record lives in `landingError`,
  // which this never touches, not in `error`/`errorReason`).
  const current = job.error;
  const same = !!current && typeof current === "object" && !Array.isArray(current) &&
    current.key === reason.key && JSON.stringify(current.values) === JSON.stringify(reason.values);
  if (!same && nextHoldState(heldState(job), { type: "HOLD" }) === "held") store.update(job.id, { error: reason, errorReason: "held-back" });
}

/** Take the hold-back sentence off every queued job this pass did not
 *  hold. The reason is gone; the row must not go on naming it. Only
 *  `held-back` sentences — a stopped job's own error is its record,
 *  not a wait. */
export function clearStaleHolds(store: QueueStore, held: Set<string>): void {
  for (const job of store.list()) {
    if (job.state !== "queued" || held.has(job.id)) continue;
    // A pass that held it only quietly, or not at all, takes its sentence off.
    if (heldState(job) === "held" && nextHoldState("held", { type: "FREE" }) !== "held") store.update(job.id, { error: undefined, errorReason: undefined });
  }
}
