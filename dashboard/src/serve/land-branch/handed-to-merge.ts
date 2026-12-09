// What `landBranch` hands `mergeBranchIntoDefault` for one repo: the
// test gate (code roots only), the create finalizer (a `create` landing
// only) and the hook that runs before the shared checkout moves.
//
// The hook is where the page's view is settled: the checkout's
// fast-forward makes a landed folder visible (the watcher rescans on
// it), and two things are settled there rather than when the whole
// landing is over, seconds later — otherwise a create job keeps its
// provisional key while the scan already shows the numbered folder (two
// rows for one spec), and the cached open-branch set still names the
// branch (the archived row reads "still on origin — re-run archive").

import { realPathOrOriginal as real } from "../../git/real-path.ts";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

import type { CreateFinalizer } from "../../git/create-finalizer.ts";
import type { LandingGate } from "../../git/branch-merge/index.ts";
import type { MergeHooks } from "../../git/merge-hooks.ts";
import type { SpecFolderLanding } from "../../git/spec-folder-landing.ts";
import type { Job } from "../../queue/queue.ts";
import type { LandContext, Landing } from "./types.ts";
import { checkLandingCancel } from "./cancel-landing.ts";
import { sendLanding } from "../../queue/landing/machine.ts";
import { keepLandingFailedTests } from "./stopped-reason.ts";
import { stepButton } from "../../format/step-label.ts";
import { landingPolicy, type LandingPolicy } from "./policy/index.ts";
import { squashMessage } from "../../git/branch-merge/squash.ts";
import { specTitle } from "../../project/discover/spec-files.ts";

/** The roots the open-branch cache is keyed by that this repo holds:
 *  the cache is asked per spec root — the project dir, and the specs
 *  path, which for a specs repo with a project subfolder sits BELOW the
 *  repo root the merge is about — so a forget under the repo root alone
 *  never reached the cached answer the archived row reads. */
export function cacheRootsWithin(
  ctx: Pick<LandContext, "machineryProjectDir" | "machinerySpecsRoot">,
  project: string,
  root: string,
): string[] {
  const top = resolve(root);
  const inside = (d: string): boolean => resolve(d) === top || resolve(d).startsWith(top + sep);
  const candidates = [root, ctx.machineryProjectDir(project), ctx.machinerySpecsRoot(project)].filter(
    (d): d is string => !!d,
  );
  return [...new Set(candidates.filter(inside))];
}

/** A branch whose delete failed IS still on origin: put it back under
 *  the same roots it was forgotten under before the checkout moved. */
export function rememberUnderRoots(
  ctx: Pick<LandContext, "machineryProjectDir" | "machinerySpecsRoot" | "branchStatus">,
  project: string,
  root: string,
  branch: string,
): void {
  for (const r of cacheRootsWithin(ctx, project, root)) ctx.branchStatus.rememberOpenSpecBranch(r, branch);
}

/** The same roots, for the other half of that answer: a merge whose delete
 *  failed left a branch that is part of the default branch already, and
 *  the archived row reads it as merged rather than as a landing that did
 *  not finish. */
export function rememberMergedUnderRoots(
  ctx: Pick<LandContext, "machineryProjectDir" | "machinerySpecsRoot" | "branchStatus">,
  project: string,
  root: string,
  branch: string,
): void {
  for (const r of cacheRootsWithin(ctx, project, root)) ctx.branchStatus.rememberMerged(r, branch);
}

export function handedToMerge(
  ctx: LandContext,
  job: Job,
  what: Pick<Landing, "step" | "progress">,
  root: string,
  branch: string,
  codeRoots: Pick<Set<string>, "has">,
): { gate?: LandingGate; finalizeCreate?: CreateFinalizer; hooks: MergeHooks; specOnly?: SpecFolderLanding } {
  const policy = landingPolicy(what.step);
  const gate = codeRoots.has(root) && ctx.landingGate ? gateFor(ctx, job, what, branch, policy) : undefined;
  // A `create` job's folder exists only under its literal
  // provisional key until this runs, under the SAME per-repo lock the
  // merge takes — the one place two landings for this repo cannot both
  // be renaming a folder at once.
  const specsRootAbs = policy.numbersSpec ? ctx.machinerySpecsRoot(job.project) : undefined;
  const finalizeCreate = ctx.finalizeCreateSpec && specsRootAbs
    ? (work: string) => ctx.finalizeCreateSpec!(work, root, specsRootAbs, job.specFolder)
    : undefined;
  const hooks = hooksFor(ctx, job, what, root, branch, codeRoots, !!(gate && policy.repairsConflicts));
  const paths = policy.specFolderOnly && codeRoots.has(root)
    ? specPathsIn(root, ctx.machinerySpecsRoot(job.project), job.specFolder)
    : undefined;
  const specOnly = paths
    ? {
        paths,
        message: `Land ${job.specFolder}'s spec files from ${branch}`,
        deleteBranch: policy.codeRoot === "discard",
        hooks,
      }
    : undefined;
  return { gate, finalizeCreate, hooks, specOnly };
}

/** The project's test gate around a code root's merge, and what its
 *  verdict leaves on the job. */
function gateFor(
  ctx: LandContext,
  job: Job,
  what: Pick<Landing, "step">,
  branch: string,
  policy: LandingPolicy,
): LandingGate {
  return async (r: string) => {
    const verdict = await ctx.landingGate!(r, job, branch, stepButton(what.step));
    // Green only on a second run: the archived row says so, and the
    // lines the first run failed on are kept with it.
    if (verdict.ok && verdict.retriedAfter) ctx.queue.update(job.id, { testsGreenOnRetry: verdict.retriedAfter });
    // The tests the merge failed, handed to the spec's next implement;
    // a green landing, or a red one that names no such list, keeps none.
    // Not for a landing that is no spec's, such as a schedule's.
    if (policy.keepsFailedTests) keepLandingFailedTests(ctx.queue, job, verdict.ok ? undefined : verdict.failedTests);
    return verdict;
  };
}

function hooksFor(
  ctx: LandContext,
  job: Job,
  what: Pick<Landing, "progress">,
  root: string,
  branch: string,
  codeRoots: Pick<Set<string>, "has">,
  repairs: boolean,
): MergeHooks {
  return {
    progress: (stage) => {
      if (stage !== "delete") checkLandingCancel(job.id);
      if (stage === "tests") sendLanding(ctx.queue, job.id, { type: "TESTS" });
      if (stage === "push") sendLanding(ctx.queue, job.id, { type: "PUSH" });
      what.progress?.(stage);
    },
    repairConflict: repairs && ctx.conflictRepair
      ? ({ work, base, files }) => ctx.conflictRepair!(work, job, branch, base, files)
      : undefined,
    // A code root only: the translation files are the project's code.
    mergeArgs: codeRoots.has(root) && ctx.translationMergeArgs ? (work) => ctx.translationMergeArgs!(root, work) : undefined,
    // A code root's history gets one commit per landing; the specs repo
    // keeps one commit per step.
    squashMessage: codeRoots.has(root)
      ? (subjects) => squashMessage(branch, landedSpecTitle(ctx.machinerySpecsRoot(job.project), job.specFolder))(subjects)
      : undefined,
    beforeCheckoutMoves: (info) => {
      if (info.assignedSpecFolder) {
        // The pendingModels rename runs BEFORE the job's own specFolder
        // update: a crash between the two then leaves the job on its
        // ORIGINAL, still-correct provisional key, so a pick already
        // banked under it stays reachable rather than becoming orphaned
        // under a real folder the job itself has not moved to yet
        ctx.queue.renamePendingModel(job.project, job.specFolder, info.assignedSpecFolder);
        ctx.queue.update(job.id, { specFolder: info.assignedSpecFolder });
      }
      // The branch is merged on origin by now; its delete is the very
      // next thing. A delete that then fails is reported through
      // `branchDeleteError` on the job, and the landing's own fresh
      // origin check repopulates this set with the truth.
      for (const r of cacheRootsWithin(ctx, job.project, root)) ctx.branchStatus.forgetOpenSpecBranch(r, branch);
    },
  };
}

/** Whether the specs root lies inside `root`, by the very test that makes
 *  a landing from `root` carry the spec's folder alone. */
export function specsLiveInside(root: string, specsRoot: string | undefined): boolean {
  return specPathsIn(root, specsRoot, "") !== undefined;
}

/** The spec's folder and its `archive/` twin
 *  relative to `root`, or `undefined` when the specs root is not inside
 *  `root` at all. */
function specPathsIn(root: string, specsRoot: string | undefined, folder: string): string[] | undefined {
  if (!specsRoot) return undefined;
  const rel = relative(real(root), real(specsRoot));
  if (rel.startsWith("..") || isAbsolute(rel)) return undefined;
  const prefix = rel ? `${rel.split(sep).join("/")}/` : "";
  return [`${prefix}${folder}`, `${prefix}archive/${folder}`];
}

/** The title of the spec a landing is for, from its active or archived
 *  folder; none for a landing that is no spec's (a Land, a schedule). */
export function landedSpecTitle(specsRoot: string | undefined, folder: string): string | undefined {
  if (!specsRoot || !folder) return undefined;
  return specTitle(join(specsRoot, folder)) ?? specTitle(join(specsRoot, "archive", folder)) ?? undefined;
}
