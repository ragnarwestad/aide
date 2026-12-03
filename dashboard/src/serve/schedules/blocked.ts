// Which queued jobs the runner must NOT start on this tick, and why —
// split out of schedules.ts by theme: that file keeps every peek fed,
// this one decides what a tick is allowed to run.

import { proseSteps } from "../../project/discover/spec-files.ts";
import { discoverProjects, manifestInside, type DiscoveredProject, type SpecRef } from "../../project/discover";
import { readSpecState } from "../../project/parse-spec-state.ts";
import { specPendingChoice } from "../../project/approach-choice.ts";
import type { BoardMessage } from "../../messages/types.ts";
import { GATED, resolveDependencyFolder } from "../serve-helpers";
import { deployHold, deployWaitsFor } from "../deploy-job/landing-hold.ts";
import { jobKind, type Job } from "../../queue/queue.ts";
import type { DependencyHolds } from "../../queue/runner/dependency-hold.ts";
import type { ScheduleContext } from "./";
import { readSpecProgress, type SpecProgress } from "./spec-progress.ts";

/** Which queued jobs are waiting on a dependency that is not archived
 *  yet — job id → the folder it is waiting for.
 *
 *  The same question `aide-run-spec`'s guard asks, asked HERE so the
 *  answer arrives before a job is spawned rather than after: a job
 *  that reached the script was refused, marked `failed`, and had to be
 *  pressed again by hand (97 three times, 102 twice, against
 *  dependencies that merged minutes later).
 *
 *  Computed fresh immediately before every `tick()`, never cached
 *  across calls: a job enqueued a line of code ago must be judged
 *  against data that existed after it did. `archivedOnOrigin` carries
 *  no TTL cache at all, the same way the merge answer under the
 *  old check was asked fresh (`isMerged(..., true)`) for the
 *  same reason: a 30 s cached answer once released two jobs against a
 *  dependency that had not landed, and the script — which asks origin
 *  every time — refused them. Only `targets()` is still cached here,
 *  for 5 s, and it decides nothing on its own: a spec that names no
 *  dependency is the cheap half. */
/** How long a job waits on a dependency origin cannot be asked about
 *  before it is released as it always was. A fetch that fails for a
 *  moment — a lock taken by a landing in the same checkout — held
 *  nothing and let the job start into the script's refusal; an origin
 *  that stays unreachable must not park a job for good. */
export const UNCONFIRMED_HOLD_MS = 10 * 60_000;

/** When each job's dependency first could not be confirmed, by job id. */
const unconfirmedSince = new Map<string, number>();

/** Whether the job is still within the time a dependency that cannot be
 *  confirmed holds it, counting from the first time it could not be. */
function stillUnconfirmed(ctx: ScheduleContext, jobId: string): boolean {
  const now = (ctx.now ?? Date.now)();
  const since = unconfirmedSince.get(jobId) ?? now;
  unconfirmedSince.set(jobId, since);
  return now - since < UNCONFIRMED_HOLD_MS;
}

/** Whether no waiting job can name a dependency, by the cached scan alone. */
function namesNothing(ctx: ScheduleContext, waiting: Job[], named: Map<string, string[]>): boolean {
  // An open branch may have dropped a dependency the checkout still names,
  // and the runner's own gate reads the checkout.
  const branchAnswers = (j: Job) =>
    ctx.readBranchFileSteps().peekFileSteps(ctx.readScan()?.dirs.get(specKey(j)) ?? "", j.specFolder).steps?.dependsOn !== undefined;
  // A spec the cached scan does not hold yet — one `create` landed a
  // moment ago — has not said it names nothing: it is read off disk below.
  return !waiting.some((j) => !named.has(specKey(j)) || (named.get(specKey(j)) ?? []).length > 0 || branchAnswers(j));
}

const specKey = (j: { project: string; specFolder: string }) => `${j.project}/${j.specFolder}`;

/** Holds the job on the first dependency origin does not have archived, or
 *  cannot be asked about for less than `UNCONFIRMED_HOLD_MS`. */
async function holdOnDependency(
  ctx: ScheduleContext, job: Job, project: DiscoveredProject, spec: SpecRef, ids: Set<string>, blocked: DependencyHolds,
): Promise<void> {
  for (const id of ids) {
    const dep = resolveDependencyFolder(project, id);
    // An unknown identifier, or the spec itself: both are refusals
    // the script makes on its own, and neither is something waiting
    // could ever fix. Parking on one would hide a typo forever.
    if (!dep || dep.folder === spec.folder) continue;
    if (doneEarlierInGroup(ctx, spec, dep)) continue;
    // `dep.archived` is a LOCAL filesystem scan and can be stale in
    // either direction — origin decides, every
    // time, even for a dependency already known archived locally, the
    // same reason a local checkout is no longer trusted for
    // "has this step's commit landed."
    //
    // Asked against the SPECS root alone, the last entry `specRoots`
    // gives (the project root when it IS the specs root too):
    // whether a spec is archived is a fact about one folder's
    // location in one repository, never about the project root the
    // way a code branch can differ per repo.
    const roots = ctx.specRoots(job.project);
    const specsRoot = roots[roots.length - 1];
    if (!specsRoot) continue;
    const archived = await ctx.branchStatus.archivedOnOrigin(specsRoot, dep.folder);
    if (archived === null) {
      if (!stillUnconfirmed(ctx, job.id)) continue;
      blocked.set(job.id, dep.folder);
      return;
    }
    unconfirmedSince.delete(job.id);
    if (!archived) {
      blocked.set(job.id, dep.folder);
      return;
    }
  }
}

export async function blockedDependencies(ctx: ScheduleContext): Promise<DependencyHolds> {
  const blocked: DependencyHolds = new Map<string, string>();
  if (!ctx.projectRoot) return blocked;
  // Every job queued as the question is asked: one queued while origin is
  // being asked is left for the next tick (`dependency-hold.ts`).
  const checked = new Set(ctx.queue.list().filter((job) => job.state === "queued").map((job) => job.id));
  blocked.checked = checked;
  const waiting = ctx.queue.list().filter((job) => {
    if (job.state !== "queued") return false;
    const step = job.steps[job.stepIndex];
    return step !== undefined && GATED.has(step);
  });
  if (waiting.length === 0) return blocked;
  // The cheap half first, off the scan the page already keeps: a spec
  // that names nothing costs neither a walk of the specs root nor a
  // git call, the same way a spec without the field asks origin
  // nothing in the script.
  const named = new Map(ctx.targets().map((t) => [specKey(t), t.dependsOn ?? []]));
  if (namesNothing(ctx, waiting, named)) return blocked;

  // Not `targets()`: that drops archived specs, and an archived
  // dependency is precisely the case that must resolve — to
  // "satisfied", without asking origin anything.
  const projects = new Map(discoverProjects(ctx.projectRoot, undefined, manifestInside(ctx.machineryProjectDir)).map((p) => [p.name, p]));
  for (const job of waiting) {
    const project = projects.get(job.project);
    const spec = project?.specs.find((s) => s.folder === job.specFolder && !s.archived);
    if (!project || !spec) {
      // The step after a `create` can be queued before the landing that
      // numbered its spec reaches the checkout this scan reads. Not found
      // is not "names nothing": the job waits a tick, for as long as an
      // origin that cannot be asked holds one, and then starts as before.
      if (job.steps[job.stepIndex - 1] === "create" && stillUnconfirmed(ctx, job.id)) checked.delete(job.id);
      continue;
    }
    await holdOnDependency(ctx, job, project, spec, new Set([...(named.get(specKey(job)) ?? []), ...spec.dependsOn]), blocked);
  }
  return blocked;
}

/** Whether the dependency is an earlier member of the same group whose
 *  Implement step is already on the group's shared branch. */
function doneEarlierInGroup(ctx: ScheduleContext, spec: SpecRef, dep: SpecRef): boolean {
  if (!spec.group || dep.group?.name !== spec.group.name || dep.group.position >= spec.group.position) return false;
  return completedSteps(ctx, dep.dir, dep.folder).includes("implement");
}

/** Which queued `implement` jobs are waiting on their own spec's
 *  `analyze` step — a job id SET, not a Map: the message is
 *  the same fixed sentence for every job it applies to, unlike a
 *  dependency's per-job folder name.
 *
 *  Same shape as `blockedDependencies`: the runner takes the answer
 *  rather than computes it, recomputed fresh before every `tick()`.
 *  Unlike that one, this asks no network question — the `Workflow
 *  steps completed` line is a local file read off the already-
 *  discovered spec directory, the same field
 *  `core/scripts/aide-run-spec`'s own gate reads for the identical
 *  refusal. */
export function blockedForMissingAnalyze(ctx: ScheduleContext): Set<string> {
  const blocked = new Set<string>();
  if (!ctx.projectRoot) return blocked;
  const waiting = ctx.queue.list().filter((job) => {
    if (job.state !== "queued") return false;
    return job.steps[job.stepIndex] === "implement";
  });
  if (waiting.length === 0) return blocked;
  const projects = new Map(discoverProjects(ctx.projectRoot, undefined, manifestInside(ctx.machineryProjectDir)).map((p) => [p.name, p]));
  for (const job of waiting) {
    const project = projects.get(job.project);
    const spec = project?.specs.find((s) => s.folder === job.specFolder && !s.archived);
    // An unresolved spec is the script's own refusal to make (unknown
    // spec), never something parking here could fix — the same rule
    // blockedDependencies already keeps for an unknown dependency id.
    if (!spec) continue;
    if (!progressOf(ctx, job, spec).completedPhases.includes("analyze")) blocked.add(job.id);
  }
  return blocked;
}

/** Which queued `implement` jobs wait for the person to choose between
 *  the approaches the analysis found: the job ran that `analyze` just
 *  before, the spec asked to choose, and two or more real alternatives
 *  stand with none chosen. An implement started on its own is never in
 *  it — a person pressed it with the approaches on the row in front of
 *  them, and it builds the recommended plan.
 *
 *  The branch copy of the plan when it has been read and is not stale —
 *  the row's choice is saved there — the disk copy otherwise. */
export function waitingForApproachChoice(ctx: ScheduleContext): Set<string> {
  const waiting = new Set<string>();
  if (!ctx.projectRoot) return waiting;
  const chained = ctx.queue.list().filter(
    (job) => job.state === "queued" && job.steps[job.stepIndex] === "implement" && job.steps[job.stepIndex - 1] === "analyze",
  );
  if (chained.length === 0) return waiting;
  const projects = new Map(discoverProjects(ctx.projectRoot, undefined, manifestInside(ctx.machineryProjectDir)).map((p) => [p.name, p]));
  for (const job of chained) {
    const spec = projects.get(job.project)?.specs.find((s) => s.folder === job.specFolder && !s.archived);
    if (!spec) continue;
    const peek = ctx.readBranchFileSteps().peekFileSteps(spec.dir, job.specFolder);
    const branch = peek.checkedAt !== null && !peek.stale ? peek.steps?.approaches : undefined;
    if (specPendingChoice(spec.dir, branch)) waiting.add(job.id);
  }
  return waiting;
}

/** Which queued deploy jobs wait for a landing to settle: the deploy
 *  fetches into the board's checkout and restarts the process that runs the
 *  landings, so it starts when none is in flight. */
export function deployWaitingForLanding(ctx: ScheduleContext): Set<string> {
  const jobs = ctx.queue.list();
  return new Set(jobs.filter((job) => job.state === "queued" && jobKind(job) === "deploy" &&
    deployWaitsFor(jobs, job.id, ctx.queue.waiting.admitted).length > 0).map((job) => job.id));
}

/** Queued jobs held because Analyze has not run. */
export function notAnalyzedHolds(ctx: ScheduleContext): Map<string, BoardMessage> {
  return new Map([...blockedForMissingAnalyze(ctx)].map((id) => [id, { key: "runner.notAnalyzed" }]));
}

/** Queued implement jobs waiting for the chosen approach. */
export function approachChoiceHolds(ctx: ScheduleContext): Map<string, BoardMessage> {
  return new Map([...waitingForApproachChoice(ctx)].map((id) => [id, { key: "runner.approachChoice" }]));
}

/** Queued deploy jobs waiting for a landing to settle. */
export function deployLandingHolds(ctx: ScheduleContext): Map<string, BoardMessage> {
  const ids = deployWaitingForLanding(ctx);
  if (!ids.size) return new Map();
  const entries = ctx.queue.waiting.snapshot().entries;
  const place = (id: string): number | undefined => {
    const index = entries.findIndex((entry) => entry.jobId === id);
    return index < 0 ? undefined : index + 1;
  };
  return new Map([...ids].map((id) => [id, deployHold(ctx.queue.list(), id, ctx.queue.waiting.admitted, place(id))]));
}

/** Which queued `archive` jobs `aide-archive-spec` would only refuse,
 *  because the spec's acceptance rows are not all ticked. Only on a
 *  settled answer: this ENDS the job, and the Checks tab ticks the
 *  BRANCH copy, so an unread or due one is left to the script's own
 *  pre-check rather than judged off a copy on main archive has not
 *  updated yet. */
export function archiveWithOpenAcceptance(ctx: ScheduleContext): Set<string> {
  const open = new Set<string>();
  if (!ctx.projectRoot) return open;
  const waiting = ctx.queue.list().filter((job) => job.state === "queued" && job.steps[job.stepIndex] === "archive");
  if (waiting.length === 0) return open;
  const projects = new Map(discoverProjects(ctx.projectRoot, undefined, manifestInside(ctx.machineryProjectDir)).map((p) => [p.name, p]));
  for (const job of waiting) {
    const spec = projects.get(job.project)?.specs.find((s) => s.folder === job.specFolder && !s.archived);
    if (!spec) continue;
    const progress = progressOf(ctx, job, spec);
    if (!progress.settled) continue;
    // Only once implement has run: before that, the script's own refusal —
    // "not reached implement yet" — is the reason, and this would put the
    // lesser one on the row.
    if (!progress.completedPhases.includes("implement")) continue;
    if (progress.acceptanceOpen) open.add(job.id);
  }
  return open;
}

/** How far a queued job's spec has got, by the one rule every reader
 *  follows, under the folder the caches are keyed by: the scan's, which on
 *  the serving host is the dashboard's own checkout, while the discovered
 *  folder is the person's own. The discovered one only when the scan has none. */
function progressOf(ctx: ScheduleContext, job: Job, spec: SpecRef): SpecProgress {
  ctx.targets();
  const dir = ctx.readScan()?.dirs.get(`${job.project}/${job.specFolder}`) ?? spec.dir;
  return readSpecProgress(ctx, dir, job.specFolder);
}

/** Which workflow steps an earlier group member has completed, for
 *  `doneEarlierInGroup` alone: when an earlier member counts as met is
 *  decided here, apart from the one rule `readSpecProgress` keeps. */
function completedSteps(ctx: ScheduleContext, dir: string, folder: string): string[] {
  const branchAnswer = ctx.readBranchFileSteps().peekFileSteps(dir, folder).steps;
  return (
    branchAnswer?.stateSteps ??
    (branchAnswer?.proseSteps.length ? branchAnswer.proseSteps : undefined) ??
    readSpecState(dir)?.completedPhases ??
    proseSteps(dir)
  );
}
