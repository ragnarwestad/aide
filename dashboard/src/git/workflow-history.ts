// Which steps a spec has HAD, read off the runner's own
// commits.
//
// It used to be read off one line of `4-status.md`, written by the
// model that ran the step — and on 2026-08-21 that line was wrong in
// both directions on the same day. One spec's implement finished RED
// and GREEN and was killed by the step's time limit before the model
// reached the part that writes the file, so the row said "implement not
// run" about a spec whose code was already committed on its branch.
// Another spec's four files were copied from a sibling whose analyze had
// landed, so a folder minutes old claimed three steps it had never had.
//
// A commit cannot be copied into existence and does not depend on the
// model getting as far as the last instruction: `aide-run-spec` makes it
// in the section that runs whatever the step's outcome was. So the
// commits are the record, and the file is a warning when it disagrees.
//
// Asked of git the way `description-freshness.ts` already asks it, with
// two differences that matter: every step rather than just `analyze`,
// and every ref rather than just `HEAD` — `implement` deliberately
// lands nothing until `archive` runs, so its commit sits on
// `aide/<spec-folder>` for as long as the spec takes.

import type { GitRunner } from "./process/index.ts";
import { specCopy, type BranchFileStepsChecker, type FileStepsAnswer } from "./branch-file-steps.ts";
import { DEFAULT_TTL_MS } from "./branch-status.ts";
import { leavesStepUndone } from "../format/stop-reason.ts";
import { WORKFLOW_ARC_RETIRED, workflowArc } from "../workflow-steps.ts";

export { BranchFileStepsChecker, specCopy } from "./branch-file-steps.ts";
export type { BranchFileStepsOptions, BranchPeek, FileStepsAnswer, SpecCopy } from "./branch-file-steps.ts";

/** The four stages a spec passes through, in workflow order — the same
 *  list `parse-status.ts` reads off the file, and deliberately NOT the
 *  nine the runner will execute: `explore` is a
 *  thing you can queue, not a place a spec gets to. Read from
 *  `core/scripts/lib/workflow-steps.json`, the same file
 *  `core/scripts/aide-run-spec` reads with jq. */
export const HISTORY_STEPS: readonly string[] = workflowArc().map((step) => step.name);

/** A step name retired FROM the arc, kept recognized when READING old
 *  commits (the requirement that "every archived spec
 *  whose history contains a review-plan run still displays that
 *  history"). `review-plan` folded into `analyze` and is gone from
 *  `HISTORY_STEPS` and `WORKFLOW_STEPS` (queue.ts) both — a NEW run can
 *  neither be asked for it nor write it as its own step's name — but a
 *  commit made before this change is still on disk, and
 *  `readWorkflowSubjects` below has to keep recognizing it or an
 *  archived spec's history silently loses a step it actually had.
 *  Never grows for a step retired WITHOUT that requirement: `resolve`
 *  was never part of this arc and needed no such entry.
 *
 *  `core/scripts/aide-run-spec` reads the same value from
 *  `workflow-steps.json`'s `workflowArcRetired`. */
export const HISTORY_STEPS_RETIRED: readonly string[] = WORKFLOW_ARC_RETIRED;

/** The steps after `analyze` in the arc: a completed analyze cancels the
 *  ones before it. `core/scripts/lib/run-spec/record/records.sh` spells the same
 *  two out (`implement|archive`), so a change to the arc touches both. */
const AFTER_ANALYZE: readonly string[] = HISTORY_STEPS.slice(HISTORY_STEPS.indexOf("analyze") + 1);

// --- the commit-subject grammar ---------------------------------------------
//
// Read here by `parseStepSubject`, and in bash by `aide_read_step_subject`
// (core/scripts/lib/spec-reference.sh), which also writes it;
// test/git/history/step-subject.test.ts runs both readers on one table.
//
//     Run /aide-<step> for <spec-folder>[ (headless)][ (model: <tool> [<model>])][ (stopped: <reason>)]
//
// - `<step>` is the step's own name, exactly as `--command` names it.
// - `<spec-folder>` is the folder, never the numeric id: a `create` run
//   names the folder it just made.
// - ` (headless)` is present for a run `aide-run-spec` made and absent
//   for one committed at somebody's keyboard. Both count.
// - ` (model: <tool> [<model>])` says who ran the step. The
//   tool is always known, the model value only when the caller named
//   one. Nothing here reads the value — the field it feeds is written
//   into `4-status.md` by `aide-run-spec` — but the group has to be in
//   the pattern all the same, because the pattern anchors on `$` and a
//   subject carrying a suffix it does not know about does not degrade:
//   it stops matching, and the step vanishes from the history.
//   It comes BEFORE the stop reason, which is read greedily to the end
//   of the subject and would otherwise swallow it.
// - ` (stopped: <reason>)` is present only when the run did NOT
//   complete, and carries `terminal_reason` verbatim (`timeout`,
//   `provider-limit`, …). Such a step has RUN but is not DONE.
// - The newest commit for a step is the one that speaks for it: a
//   re-run supersedes whatever the attempt before it said.
// - A completed `analyze` is newer than every `implement` and `archive`
//   before it, and those no longer count: the plan they were made from
//   has been replaced. The log is read newest first (`--date-order`, so a
//   commit is never listed before one made on top of it), and an
//   `implement` or `archive` below a completed `analyze` is skipped and
//   reported in `superseded`. A stopped `analyze` supersedes nothing.
// - Anything else with the same words in it — a revert, a merge, a
//   subject with more after it — is not a step. The match is the whole
//   subject or nothing.

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** What every step's subject starts with. */
export const STEP_SUBJECT_PREFIX = "Run /aide-";

/** The subject up to the folder: what a fixed-string `git log --grep` narrows on. */
export const stepSubjectStart = (step: string, specFolder: string): string => `${STEP_SUBJECT_PREFIX}${step} for ${specFolder}`;

const subjectPattern = (specFolder: string): RegExp =>
  new RegExp(
    `^${escapeRegExp(STEP_SUBJECT_PREFIX)}([a-z][a-z-]*) for ${escapeRegExp(specFolder)}` +
      `(?: \\(headless\\))?(?: \\(model: ([^)]+)\\))?(?: \\(stopped: (.+)\\))?$`,
  );

/** A step's subject for `specFolder` read: the step, and the model and the stop reason when it
 *  names them; undefined for any other subject. */
export function parseStepSubject(subject: string, specFolder: string): { step: string; model?: string; stopped?: string } | undefined {
  const m = subject.match(subjectPattern(specFolder));
  if (!m) return undefined;
  return { step: m[1]!, ...(m[2] !== undefined ? { model: m[2] } : {}), ...(m[3] !== undefined ? { stopped: m[3] } : {}) };
}

export interface WorkflowHistory {
  /** The spec's done-set: steps whose newest commit COMPLETED, in
   *  workflow order. Such a commit is a completion commit — a step subject
   *  (the grammar above) with no ` (stopped: …)`. */
  done: string[];
  /** Steps whose newest commit stopped, by step, with the reason the
   *  run gave. A step here is not in `done`: it ran, and did not
   *  finish. */
  stopped: Record<string, string>;
  /** Steps a completed analyze cancelled: an implement or archive
   *  commit sits below it, and none newer stands above. Not done, not
   *  stopped — the record says they have not run in this round. */
  superseded: string[];
}

const EMPTY: WorkflowHistory = { done: [], stopped: {}, superseded: [] };

/** What to ask git. `--all` because an `implement` commit has not
 *  landed and will not until `archive` runs — a HEAD-only log is blind
 *  to exactly the step incident 147 was about. Narrowed server-side by
 *  a FIXED string naming this spec, the way `lastAnalyzeCommit` narrows
 *  its own: cheap on a long history, and the grammar above decides the
 *  rest. */
export function workflowLogArgs(specFolder: string, boundarySha?: string): string[] {
  return [
    "log",
    "--all",
    // `--not <sha>` excludes every commit REACHABLE from the
    // reopen mark — exactly the earlier round, since the mark is the
    // specs repo's default-branch tip at the moment of reopening and
    // that round's commits were landed onto that branch by its own
    // archive step. A commit made AFTER the mark is a descendant, never
    // an ancestor, so the new round is untouched.
    //
    // It has to FOLLOW `--all`: `--not` names no positive rev of its
    // own, and a revision argument stops git from defaulting to HEAD —
    // so `--not <sha>` alone walks nothing at all. Measured.
    //
    // Optional, and absent for the overwhelming majority: a spec that
    // has never been reopened takes the exact call it took before this
    // parameter existed.
    ...(boundarySha ? ["--not", boundarySha] : []),
    "--format=%s",
    // A commit is never listed before one made on top of it, whatever
    // their dates say: the rule compares the order of two steps' commits.
    "--date-order",
    "--fixed-strings",
    `--grep=${STEP_SUBJECT_PREFIX}`,
    `--grep= for ${specFolder}`,
    "--all-match",
  ];
}

/** The subjects, newest first, folded into one answer per step.
 *
 *  Separated from the git call so the rule can be tested without one:
 *  what is under test here is the grammar and which commit wins, never
 *  whether git works. */
export function readWorkflowSubjects(subjects: string[], specFolder: string): WorkflowHistory {
  // `git log` prints newest first, and the first sighting of a step is
  // therefore the one that speaks for it — every later line for the
  // same step is an attempt it superseded.
  const seen = new Map<string, string | null>();
  let analyzedSince = false;
  const cancelled = new Set<string>();
  for (const line of subjects) {
    const read = parseStepSubject(line.trim(), specFolder);
    if (!read) continue;
    const { step, stopped: reason } = read;
    if (!HISTORY_STEPS.includes(step) && !HISTORY_STEPS_RETIRED.includes(step)) continue;
    // The model is read too, and nothing on this side uses it. Newest
    // first: everything below a completed analyze is older than it.
    if (step === "analyze" && reason === undefined) analyzedSince = true;
    if (seen.has(step)) continue;
    if (analyzedSince && AFTER_ANALYZE.includes(step)) {
      cancelled.add(step);
      continue;
    }
    seen.set(step, reason ?? null);
  }
  const stopped: Record<string, string> = {};
  for (const [step, reason] of seen) if (reason !== null) stopped[step] = reason;
  // Current arc order first, then retired steps: a retired step is not
  // woven back into its old position in the arc, only kept from
  // vanishing — the same order `aide-run-spec`'s bash twin produces.
  return {
    done: [...HISTORY_STEPS, ...HISTORY_STEPS_RETIRED].filter((step) => seen.get(step) === null),
    stopped,
    superseded: AFTER_ANALYZE.filter((step) => cancelled.has(step)),
  };
}

export interface WorkflowHistoryOptions {
  run: GitRunner;
  /** How long one answer stands. Without it, the five-second refresh of
   *  the queue would spawn a git process per spec on every tick — the
   *  same reason `DescriptionFreshnessChecker` caches. */
  ttlMs?: number;
  now?: () => number;
}

export class WorkflowHistoryChecker {
  private readonly run: GitRunner;
  private readonly ttlMs: number;
  private readonly now: () => number;
  private readonly cache = new Map<string, { at: number; history: WorkflowHistory; succeeded: boolean; stale?: boolean }>();

  constructor(opts: WorkflowHistoryOptions) {
    this.run = opts.run;
    this.ttlMs = opts.ttlMs ?? DEFAULT_TTL_MS;
    this.now = opts.now ?? Date.now;
  }

  /** What git can PROVE this spec has had. A checkout git cannot read,
   *  a spec outside git, a timeout — all of them answer "nothing known
   *  to have run", which reads on the page as a spec still ahead of its
   *  workflow. That is visible and is fixed by running the step; a
   *  guess in the other direction is neither. */
  async read(dir: string, specFolder: string, boundarySha?: string): Promise<WorkflowHistory> {
    // JSON rather than a separator character, for the reason
    // branch-status.ts gives: a NUL here makes git treat the source
    // file as binary, and every future diff of it pays for that.
    //
    // The boundary is part of the QUESTION and so part of the key:
    // a spec reopened while the dashboard is running would
    // otherwise answer from the pre-reopen entry for the whole TTL —
    // which is exactly the "everything shows done" the reopen exists to
    // end.
    const key = JSON.stringify([dir, specFolder, boundarySha ?? null]);
    const hit = this.cache.get(key);
    const at = this.now();
    if (hit && !hit.stale && at - hit.at < this.ttlMs) return hit.history;

    let history = EMPTY;
    let succeeded = false;
    try {
      const out = await this.run(dir, workflowLogArgs(specFolder, boundarySha));
      if (out.code === 0) {
        history = readWorkflowSubjects(out.stdout.split("\n"), specFolder);
        succeeded = true;
      }
    } catch {
      history = EMPTY;
    }

    this.cache.set(key, { at, history, succeeded });
    return history;
  }

  /** Whether the latest read for this exact spec and reopen boundary
   *  completed successfully. Does not ask git. */
  readSucceeded(dir: string, specFolder: string, boundarySha?: string): boolean {
    return this.cache.get(JSON.stringify([dir, specFolder, boundarySha ?? null]))?.succeeded ?? false;
  }

  /** The LAST history this checker holds, without asking git at all
   *  the same read `peekDrift` gives the drift count, and
   *  what the spec list calls now instead of `read`.
   *
   *  `history: null` is the whole point of the shape. A real, empty
   *  history is an ANSWER — "git can prove nothing has run" — and a
   *  null one is the absence of one, and the row then keeps what the
   *  spec's own files say rather than drawing a spec still ahead of its
   *  workflow. A peek that handed back `EMPTY` for both would draw
   *  exactly that false negative.
   *
   *  Keyed the same way `read` keys, boundary included: the boundary is
   *  part of the QUESTION. */
  /** A step for this spec just ended, or its landing did: every cached
   *  answer for the spec is due for a fresh read, whatever reopen mark
   *  it was read under. Marked, not dropped — `peekHistory` keeps
   *  answering from it until `read` has replaced it, the same rule
   *  `BranchFileStepsChecker.forget` follows and for the same reason. */
  forget(dir: string, specFolder: string): void {
    for (const [key, hit] of this.cache) {
      const parsed = JSON.parse(key) as [string, string, string | null];
      if (parsed[0] === dir && parsed[1] === specFolder) this.cache.set(key, { ...hit, stale: true });
    }
  }

  peekHistory(dir: string, specFolder: string, boundarySha?: string): {
    history: WorkflowHistory | null;
    checkedAt: number | null;
  } {
    const hit = this.cache.get(JSON.stringify([dir, specFolder, boundarySha ?? null]));
    return hit ? { history: hit.history, checkedAt: hit.at } : { history: null, checkedAt: null };
  }
}

/** The steps `4-status.md`'s own line and the history do not agree
 *  about.
 *
 *  Both directions count. A file naming a step with no commit behind it
 *  is a copied folder; a file missing a step git has is a
 *  killed run. Neither decides anything — the row says so on the
 *  phase it is about, and goes on reading git.
 *
 *  `implement` looked like a structural exception for one release:
 *  it lands nothing of its own, so `4-status.md`'s write to this
 *  line — made on the spec's still-open branch — never reached the
 *  DEFAULT branch this used to read, and "git has implement, the file
 *  doesn't" was the guaranteed state of every such spec, not a killed
 *  run. That was fixed at its actual source instead: `fileSteps`
 *  now follows the open branch when one exists
 *  (`withFreshness`/`branchFileSteps`), so it sees implement's own
 *  write the moment implement makes it. With the right copy of the
 *  file read, both directions are meaningful for `implement` again
 *  exactly as they are for every other step, and a real disagreement —
 *  the branch's own file still missing a step its own commit proves —
 *  is once more something this function is supposed to catch.
 *
 *  Per step rather than per spec because the row has a line per phase
 *  and one sentence repeated down all five of them is the duplication
 *  that was already taken off this page once.
 *
 *  The truth changed: once a spec has its own
 *  `4-status.json`, that file — not git — is what the runner's own
 *  gates read, and a git-history comparison can disagree with it for
 *  reasons that mean nothing (an amended, unpushed commit
 *  whose content landed anyway, inside a later step's commit). So git
 *  is asked only when there is NO state file for this copy of the
 *  spec; once one exists, the one thing still worth
 *  a qualifier is the prose claiming a phase the state file does not
 *  have. */
export function stepsFileDisagreesOn(fileSteps: FileStepsAnswer, history: Omit<WorkflowHistory, "superseded">): string[] {
  // `create` is left out of the comparison because the queue
  // takes it as done for every spec whose folder exists, whatever git
  // holds, so comparing it against a status file would report a
  // disagreement about a step nothing disagrees on.
  const relevant = HISTORY_STEPS.filter((step) => step !== "create");
  const claimed = new Set(fileSteps.proseSteps);
  if (fileSteps.stateSteps !== undefined) {
    const known = new Set(fileSteps.stateSteps);
    return relevant.filter((step) => claimed.has(step) && !known.has(step));
  }
  return relevant.filter((step) => claimed.has(step) !== history.done.includes(step));
}

export interface ResolvedWorkflowState {
  done: string[];
  stopped: Record<string, string>;
  fileDisagrees: string[];
  fileSteps: string[];
  /** The raw, unmerged git answer (`h.done`): which steps have a
   *  completion commit ANYWHERE in the repo's refs, landed or not
   *  (`git log --all`). Separate from `done` (which prefers the state
   *  file when one exists) because it is exactly the signal that tells
   *  "the work is on the branch" apart from "nothing was written"
   */
  historyDone: string[];
  /** Steps git proves a completed analyze cancelled (`h.superseded`) —
   *  what tells "cancelled by a new analysis" from "never ran", for a
   *  row whose queue and stamped files still remember the earlier run. */
  superseded: string[];
  /** When the two answers above were read, as epoch ms — the oldest of
   *  the history's, the branch copy's and, when the disk copy is the
   *  file source, the disk scan's. */
  checkedAt: number;
}

/** Which phases one copy of a spec records — the rule the specs list, the
 *  runner's holds and the Run route all read through. The copy's state
 *  file is what a gate reads, so it answers once one exists; git's own
 *  history when there is none; the copy's prose only while the history has
 *  not been read. `create` is always done, and a step whose newest run
 *  leaves it undone is not, whatever the copy still names. */
export function completedPhasesOf(copy: FileStepsAnswer, history: Omit<WorkflowHistory, "superseded"> | null): string[] {
  const source = copy.stateSteps ?? history?.done ?? copy.proseSteps;
  const named = source.includes("create") ? source : ["create", ...source];
  return named.filter((step) => step === "create" || !leavesStepUndone(history?.stopped[step]));
}

/** The one canonical `{ done, stopped, fileDisagrees, fileSteps }`
 *  a spec's steps resolve to — the `create` special case included — built
 *  from the same two peeks `withFreshness` used to assemble by hand.
 *  `null` when nothing has asked git about this spec yet, and the
 *  caller then keeps what the spec's own files say. */
export function resolveWorkflowState(
  history: WorkflowHistoryChecker,
  branchFileSteps: BranchFileStepsChecker,
  dir: string,
  specFolder: string,
  reopenedAfter: string | undefined,
  diskFileSteps: FileStepsAnswer | undefined,
): ResolvedWorkflowState | null {
  const { history: h, checkedAt } = history.peekHistory(dir, specFolder, reopenedAfter);
  if (h === null || checkedAt === null) return null;
  const branchPeek = branchFileSteps.peekFileSteps(dir, specFolder);
  const { answer } = specCopy(branchPeek, diskFileSteps ?? { proseSteps: [], stateSteps: undefined });
  // Only the disk answer carries `readAt`: the disk scan counts when it is the file source. The branch
  // read counts even while a write has marked it due, so a row read then is older than the run that ended.
  const reads = [checkedAt, branchPeek.checkedAt, answer.readAt].filter((at): at is number => at != null);
  return {
    done: completedPhasesOf(answer, h),
    stopped: h.stopped,
    fileDisagrees: stepsFileDisagreesOn(answer, h),
    fileSteps: answer.proseSteps,
    historyDone: h.done,
    superseded: h.superseded,
    checkedAt: Math.min(...reads),
  };
}
