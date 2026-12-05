// The final assembly: every earlier stage's own pieces, gathered into
// the one context `handleRoutes` reads. Split out of serve.ts (split
// serve.ts by theme, restructuring createServer into staged setup
// functions to get it under 500 lines) — built last, since it is the
// one stage that reads every other one.

import type { ServerState } from "../state.ts";
import { countedChangedEvent } from "../sse-watchers.ts";
import { type RoutesContext } from "../routes";
import { hostCleanupDependencies, runCleanup } from "../process-cleanup";
import { jobWorktreeBase } from "../runner-setup/paths.ts";

/** Everything `RoutesContext` needs, minus the handful of fields
 *  this stage builds itself off `state` — the same "the getters live
 *  here, the values arrive from every earlier stage" split
 *  `RoutesContext`'s own doc comment already describes for
 *  `readScan`/`invalidateScan`. */
export type QueueContextInputs = Omit<
  RoutesContext,
  "readScan" | "invalidateScan" | "notifyQueueChanged" | "readServing" | "readPendingRestart" | "readDeployFailure" | "readBranchPreview" | "selfStopExit" | "runCleanup"
>;

/** The fields this stage builds itself, off `state` and the watchers. */
function stateReads(state: ServerState, inputs: QueueContextInputs): Omit<RoutesContext, keyof QueueContextInputs> {
  return {
    readScan: () => state.scan,
    invalidateScan: () => {
      state.scan = null;
    },
    // Off the same watchers and writer the page's event stream uses, with
    // the tab counts: a route can change them without moving a job.
    notifyQueueChanged: () => {
      const event = countedChangedEvent();
      for (const c of [...inputs.watchers]) inputs.writeTo(c, event);
    },
    readServing: () => ({ sha: state.servingSha, repoRoot: state.servingRepoRoot }),
    readPendingRestart: () => state.pendingRestart,
    readDeployFailure: (project) => state.deployFailures.get(project),
    readBranchPreview: (project, specFolder) => state.branchPreviews.get(`${project}/${specFolder}`),
    // Never a bare `process.exit()` in the route itself — a
    // test posting to `/api/self-stop` must not end the `bun test`
    // runner it is running inside.
    selfStopExit: inputs.opts.selfStopExit ?? (() => process.exit(0)),
    runCleanup: inputs.opts.runCleanup ?? (() => runCleanup(hostCleanupDependencies(() => inputs.queue.list(), inputs.testServers.store, jobWorktreeBase(inputs.opts.queueResultDir)))),
  };
}

/** The fields every earlier stage built, handed on as they are. */
function passedOn(inputs: QueueContextInputs): QueueContextInputs {
  return {
    opts: inputs.opts,
    nav: inputs.nav,
    allowed: inputs.allowed,
    scheduleStore: inputs.scheduleStore,
    forgetSpec: inputs.forgetSpec,
    specProgress: inputs.specProgress,
    rereadSpec: inputs.rereadSpec,
    rereadProject: inputs.rereadProject,
    targets: inputs.targets,
    withFreshness: inputs.withFreshness,
    specsScanned: inputs.specsScanned,
    whenSpecsScanned: inputs.whenSpecsScanned,
    specDir: inputs.specDir,
    specRef: inputs.specRef,
    specsRoot: inputs.specsRoot,
    machinerySpecDir: inputs.machinerySpecDir,
    watchers: inputs.watchers,
    phaseWatchers: inputs.phaseWatchers,
    writeTo: inputs.writeTo,
    queue: inputs.queue,
    displayProjectDir: inputs.displayProjectDir,
    machineryProjectDir: inputs.machineryProjectDir,
    ownedSpecsRoot: inputs.ownedSpecsRoot,
    ensureCheckout: inputs.ensureCheckout,
    gitRun: inputs.gitRun,
    branchStatus: inputs.branchStatus,
    mergeLock: inputs.mergeLock,
    runner: inputs.runner,
    tickRunner: inputs.tickRunner,
    serverPort: inputs.serverPort,
    jobRow: inputs.jobRow,
    deploy: inputs.deploy,
    deleteLeftBehindBranch: inputs.deleteLeftBehindBranch,
    persistAllowlist: inputs.persistAllowlist,
    answerProjectChange: inputs.answerProjectChange,
    archivedSpecRows: inputs.archivedSpecRows,
    archivedSpecSummaries: inputs.archivedSpecSummaries,
    specPageView: inputs.specPageView,
    jobDetailView: inputs.jobDetailView,
    pdfCacheDir: inputs.pdfCacheDir,
    pdfGeneratorBin: inputs.pdfGeneratorBin,
    pdfToolAvailable: inputs.pdfToolAvailable,
    testServers: inputs.testServers,
    push: inputs.push,
    toolReadings: inputs.toolReadings,
    boardInfo: inputs.boardInfo,
    checkoutFaults: inputs.checkoutFaults,
    roundProgress: inputs.roundProgress,
  };
}

export function setupQueueContext(state: ServerState, inputs: QueueContextInputs): RoutesContext {
  return { ...passedOn(inputs), ...stateReads(state, inputs) };
}
