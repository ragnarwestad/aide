// The handful of `let`s `createServer` used to hold directly, now on one
// object so the staged setup functions it calls (setup/watch.ts,
// setup/project-resolution.ts, setup/schedules.ts, setup/land.ts, and
// createServer's own remaining body) can all read and write the same
// mutable state without passing a getter/setter pair per field across
// every boundary.
//
// Every existing context type downstream (`RoutesContext`,
// `ScheduleContext`, `SseWatchersContext`, `SpecLookupContext`,
// `LandContext`, `SpecViewsContext`) still takes plain getter/setter
// functions, unchanged — this object is what those functions close
// over now instead of a bare local.

import { createCheckoutFaults, type CheckoutFaults } from "../render/ui/checkout-faults.ts";
import type { Sentence } from "../messages/types.ts";
import { setDeployFaultNotice } from "../render/ui/faults/deploy-fault.ts";
import { setPendingRestartNotice } from "../render/ui/pending-restart.ts";
import type { SpecTarget } from "../render";
import type { SpecRef } from "../project/discover";
import type { Runner } from "../queue/runner";
import type { PullRequestAnswer } from "../integrations/pull-requests.ts";

export interface Scan {
  at: number;
  targets: SpecTarget[];
  archived: string[];
  dirs: Map<string, string>;
  refs: Map<string, SpecRef>;
  /** Where each project's specs are checked out. Off the
   *  same walk, because the landing's verification and the
   *  archived-with-an-open-branch set both ask origin about the specs
   *  repo as well as the code one — and re-walking the projects root
   *  to learn a path this scan already read would be a second answer
   *  to a settled question. */
  specsRoots: Map<string, string>;
}

export interface ServerState {
  // Project names resolve through a short-lived scan: fresh enough
  // that a new spec shows up, cheap enough for a page that refreshes.
  scan: Scan | null;
  /** `project/folder` of every ARCHIVED spec whose own `aide/<folder>`
   *  is STILL on origin in one of its two roots.
   *
   *  Being archived used to answer "did this spec finish" with
   *  certainty. It does not: three specs reached the archive with
   *  their code sitting on a branch and every row saying done. This is
   *  the exception, and the same set answers both halves of it — which
   *  rows survive archiving on the specs list, and which archive rows
   *  carry the not-landed mark. One source, two readers.
   *
   *  Refreshed by `refreshSpecCaches` on a schedule of its own
   *  — never inside a request, and never on the enqueue path. The
   *  filter is the BRANCH, deliberately, and not the job's
   *  `errorReason`: 146 carried no reason at all, and a stale reason on
   *  an old job would resurrect a row for a spec that is genuinely
   *  finished. */
  unlanded: string[];
  /** The SUBSET of `unlanded` that is open on purpose: a
   *  project whose manifest says `codeLanding: pr` archives with its
   *  code branch still on origin, for as long as the review takes.
   *
   *  A subset, not a set of its own, and deliberately: every existing
   *  reader of `unlanded` goes on seeing exactly what it saw, and what
   *  splits is only what the two pages CALL it. Only when the branch is
   *  open in the CODE root alone — a specs root that still holds it is
   *  a landing that genuinely did not finish. */
  prOpen: string[];
  /** GitHub's last answer about the pull request of each ARCHIVED spec
   *  of a `codeLanding: pr` project whose branch is still on origin,
   *  keyed `project/folder` like `prOpen`. Filled by the sweep
   *  (`refreshPullRequestAnswers`); the row and the Delete branch press
   *  read it. A question GitHub did not answer leaves the last answer in
   *  place, and an answer is dropped once the spec is not archived and
   *  open any more. */
  pullRequests: Map<string, PullRequestAnswer>;
  /** The address each live spec's branch has been built on, keyed
   *  `project/folder`: only a `cloudflare-pages` project's spec whose
   *  build has succeeded has one. Filled by the sweep
   *  (`refreshBranchPreviews`); the row reads it. */
  branchPreviews: Map<string, string>;
  notifySoon: ReturnType<typeof setTimeout> | null;
  /** Filled once `Bun.serve()` has run. A getter closing over this is
   *  never evaluated before then — `spawn` is only ever called later,
   *  from the polling `runner.tick()` timer. */
  server: { port: number | undefined } | null;
  /** Filled once the runner stage has run. Read by `scheduleCtx`, built
   *  earlier, only when a schedule timer actually fires. */
  runner: Runner | null;
  /** This process's own commit and the repo it runs from, read once at
   *  boot and never refreshed — exactly the signal a stale
   *  restart needs. Both start `null` and STAY `null`, not "loading",
   *  until the read resolves: `/api/version` and the project-page
   *  comparison both treat `null` as "cannot claim anything", the same
   *  fail-open rule `commitsBehindOrigin` already keeps
   *  (`branch-status.ts`) — never a stale default, never a thrown
   *  error. */
  servingSha: string | null;
  servingRepoRoot: string | null;
  /** Non-null exactly while a Deploy press's restart is being held back
   *  by landings in flight — the Deploy tab's own "waiting" state,
   *  read fresh on every GET the way `servingSha` already is. */
  pendingRestart: { jobs: string[] } | null;
  /** Set by `stop()`: a git answer that lands after it belongs to nobody,
   *  and must not put a checkout fault at the top of pages the process
   *  draws for another board. */
  stopped: boolean;
  /** The faults found in this server's own checkouts, for its header and
   *  its drift poll. */
  checkoutFaults: CheckoutFaults;
  /** What a finished deploy left wrong at the top of every page — the
   *  running service is older than the dashboard's own checkout — or
   *  `null`. Lives as long as the process: a restart starts without it,
   *  which is "until a later deploy or restart fixes it". */
  deployFault: Sentence | null;
  /** The step the board's last deploy job failed at, and why, until the
   *  next deploy starts: the Deploy tab draws it. Lives as long as the
   *  process, like `deployFault`. */
  deployFailures: Map<string, DeployFailure>;
}

/** What a failed deploy job leaves for the Deploy tab. */
export interface DeployFailure {
  step: string;
  /** Worded at render time, in the reader's language. */
  sentence: Sentence;
  /** What the failed command printed, behind the (?). */
  detail?: string;
}

/** When this process booted. `/api/version` answers it, so the page
 *  can tell the process it is leaving from the one that replaced it. */
export const STARTED_AT = new Date().toISOString();

/** The state whose pending-restart list the shell shows. `bun test`
 *  runs many servers in one process, and a replaced server's
 *  `restartAfterLanding` wait loop can still be polling — writing the
 *  list every quarter second, after the newer server cleared it. Only
 *  the newest state gets through. */
let noticeOwner: ServerState | undefined;

export function createServerState(): ServerState {
  setPendingRestartNotice([]);
  setDeployFaultNotice(null);
  const state: ServerState = {
    scan: null, unlanded: [], prOpen: [], pullRequests: new Map(), branchPreviews: new Map(), notifySoon: null, server: null, runner: null,
    servingSha: null, servingRepoRoot: null, pendingRestart: null, stopped: false, deployFault: null, checkoutFaults: createCheckoutFaults(),
    deployFailures: new Map(),
  };
  noticeOwner = state;
  return state;
}

/** The one place that decides what a running-job list means for
 *  `pendingRestart` — called from the deploy job (the moment its restart
 *  learns jobs are running) and from `restartAfterLanding`'s own wait
 *  loop (as that answer changes or the wait ends), so the two writers
 *  can never disagree about the shape. */
export function setPendingRestart(state: ServerState, jobs: string[]): void {
  state.pendingRestart = jobs.length > 0 ? { jobs } : null;
  if (state === noticeOwner) setPendingRestartNotice(jobs, STARTED_AT);
}

/** The one place that stores what a deploy left wrong — `null` clears
 *  it. Guarded by `noticeOwner` for the same reason `setPendingRestart`
 *  is: a replaced test server must not write the shared notice. */
export function setDeployFault(state: ServerState, fault: Sentence | null): void {
  state.deployFault = fault;
  if (state === noticeOwner) setDeployFaultNotice(fault);
}

/** The one place that keeps or clears a project's failed deploy step. */
export function setDeployFailure(state: ServerState, project: string, failure: DeployFailure | null): void {
  if (failure) state.deployFailures.set(project, failure);
  else state.deployFailures.delete(project);
}
