// Server-wide constants and the per-repo merge lock.

import { availableParallelism } from "node:os";
import { DESCRIPTION_MAX, TITLE_MAX } from "../../queue/parse-request.ts";
import type { QueueDefaults } from "../../queue/queue.ts";
import { withShortNames } from "../../queue/providers/short-name.ts";
import type { ProcessSettings } from "../../render/pages/settings-page/process.ts";
import { WORKFLOW_STEP_RECORDS } from "../../workflow-steps.ts";

export const MAX_BODY = 4096;

/** What the save route accepts instead. A description is not
 *  an action post: this spec's own `1-description.md` was 4182 raw
 *  bytes before a single character of form-urlencoding overhead, so
 *  `MAX_BODY` would have refused the very file the editor was written
 *  for. 64 KiB is roughly fifteen times that — headroom for a
 *  description that grows, without becoming an unbounded body. */
export const MAX_SAVE_BODY = 65536;

/** What the create route accepts: worked out from the character limits
 *  the New spec page enforces, so no description the page allows is
 *  refused for its size. A UTF-16 unit is at most three UTF-8 bytes, and
 *  form-encoding writes each byte as three characters ("%E2"); the other
 *  fields fit in `MAX_BODY`. */
export const MAX_CREATE_BODY = (TITLE_MAX + DESCRIPTION_MAX) * 9 + MAX_BODY;

/** How long the project's own install may run after its code merged.
 *  The same bounded-timeout discipline every git call already has
 *  (`createGitRunner`): a hung install must not tie up a request
 *  handler, whatever the server's idle timeout is set to. */
export const INSTALL_TIMEOUT_MS = 120_000;

export const QUEUE_DEFAULTS: QueueDefaults = {
  // Per step. 1200 is unchanged for everything else;
  // `implement` gets 5400 because an implement was killed at the 45-minute
  // mark with RED and GREEN done and its tests green, mid-way through
  // writing documentation on a twenty-file change. A correction from
  // two data points, not a measurement — it lives in `queue-config.json`
  // on the serving host and should be revisited once more have run.
  // `analyze` gets 2400 for the same reason: the reviewer
  // routine that used to be its own `review-plan` step now runs inside
  // `analyze`, so one run does what used to be two, and the default
  // budget for one step is no longer enough for both.
  timeoutSec: { default: 1200, implement: 5400, analyze: 2400 },
  permissionMode: { implement: "bypassPermissions", default: "acceptEdits" },
  // Every step runs on Claude Code's Opus until Settings saves another
  // choice for it.
  model: { default: "opus" },
  // One provider for each tool, each on that tool's normal login, with the
  // short names a stored table would be given.
  providers: withShortNames({
    Claude: { name: "Claude", tool: "claude" },
    Codex: { name: "Codex", tool: "codex" },
    OpenCode: { name: "OpenCode", tool: "opencode" },
    Antigravity: { name: "Antigravity", tool: "antigravity" },
  }),
};

/** One repo, one merge at a time. Pressing Merge on two specs a few
 *  milliseconds apart ran two full `status`/`fetch`/`switch`/`pull`/
 *  `merge`/`push` sequences against the SAME working tree, and the
 *  second lost the race for `index.lock` — reported as "cannot
 *  fast-forward main … merge it by hand", which is what a genuinely
 *  diverged base says. Both went through on a retry, which is what
 *  told them apart.
 *
 *  Per repo ROOT, not global: two requests that touch no directory in
 *  common cannot collide, and serializing them would only add latency.
 *  This is additive to `git/branch-merge/retry.ts`'s `index.lock` retry, which
 *  guards a collision this cannot see — `aide-run-spec` is a different
 *  process.
 *
 *  Exported so the lock can be proven on its own: that it serializes,
 *  that different roots do not wait for each other, that a thrown turn
 *  does not poison the next, and that the map lets go of a root once
 *  nothing is waiting on it. A map a server never empties is a map
 *  that grows for as long as the server is up. */
export function createRootLock() {
  const chains = new Map<string, Promise<unknown>>();
  const listeners = new Set<() => void>();
  return {
    onRelease(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; },
    tryRun<T>(root: string, fn: () => Promise<T>): Promise<T> | undefined {
      if (chains.has(root)) return undefined;
      let resolve!: (value: T | PromiseLike<T>) => void;
      let reject!: (reason: unknown) => void;
      const turn = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
      const done = turn.then(clear, clear);
      function clear(): void {
        if (chains.get(root) === done) { chains.delete(root); for (const fn of listeners) fn(); }
      }
      chains.set(root, done);
      try { resolve(fn()); } catch (error) { reject(error); }
      return turn;
    },
    run<T>(root: string, fn: () => Promise<T>): Promise<T> {
      const prev = chains.get(root) ?? Promise.resolve();
      // Settled either way: one request's failure is its own, and the
      // next request's turn must still come.
      const turn = prev.then(fn, fn);
      const done: Promise<void> = turn.then(clear, clear);
      function clear(): void {
        // Only the LAST chain clears the entry. An earlier waiter
        // deleting it would let the next request start beside the one
        // still running, which is the whole thing being prevented.
        if (chains.get(root) === done) { chains.delete(root); for (const fn of listeners) fn(); }
      }
      chains.set(root, done);
      return turn;
    },
    get size(): number {
      return chains.size;
    },
    /** Which roots have a merge in flight right now — named, not just
     *  counted, so a restart that has to proceed anyway can
     *  say specifically what it may have interrupted. */
    roots(): string[] {
      return [...chains.keys()];
    },
  };
}

/** How long the board waits for the process that starts after a deploy's
 *  restart: the browser's old probe loop, 2 s then 120 probes 1.5 s apart.
 *  The bootstrap's own retries take about ten seconds of it. */
export const DEPLOY_RESTART_WAIT_MS = 3 * 60_000;

/** How often `restartAfterLanding()` re-checks `mergeLock`
 *  while it waits for every in-flight merge to clear before restarting
 *  the dashboard server. */
export const RESTART_POLL_MS = 250;
/** How often the spec caches are refilled: every project's checkouts
 *  fetched and its open branches asked, one round trip to the git host
 *  each. A board's own actions refresh them at once; this is for what
 *  arrives from elsewhere, a push from another machine. */
export const SPEC_CACHE_POLL_MS = 5 * 60_000;

/** How long a restart waits, in all, for the landings in flight to
 *  clear — one bound for the one wait. A landing runs the project's
 *  suite, and waits for the machine's test lock first. Bounded, not
 *  indefinite — a restart that waited forever for a landing that will
 *  never finish would just trade one silent failure for a dashboard that
 *  never comes back. */
export const RESTART_DEFER_TIMEOUT_MS = 2 * 60 * 60_000;
/** The landing's test gate: both of aide's suites take about ten minutes
 *  on the serving host, plus the wait for the machine's test lock. */
export const LANDING_GATE_TIMEOUT_MS = 60 * 60_000;

/** How many steps may run at once, from the queue config's
 *  `concurrency`. FALLS BACK, it does not clamp: `mergeQueueDefaults`
 *  already ignores what it does not understand and keeps the built-in
 *  value, and one rule beats two. The upper bound of 8 is the only thing
 *  standing between a typo in a config file and sixteen `claude`
 *  sessions on the serving host. */
export const DEFAULT_QUEUE_CONCURRENCY = 2;
export const QUEUE_CONCURRENCY_MIN = 1;
export const QUEUE_CONCURRENCY_MAX = 8;

/** The 1-8 rule as a yes or no: the file reader falls back on a no,
 *  Settings' save refuses it. */
export function isQueueConcurrency(raw: unknown): raw is number {
  // 1..8: six is what the serving host runs now that a landing runs the
  // suite once and the timing tests tolerate a busy host (2026-09-03).
  return typeof raw === "number" && Number.isInteger(raw) &&
    raw >= QUEUE_CONCURRENCY_MIN && raw <= QUEUE_CONCURRENCY_MAX;
}

export function parseQueueConcurrency(raw: unknown): number {
  return isQueueConcurrency(raw) ? raw : DEFAULT_QUEUE_CONCURRENCY;
}

/** What Settings' Process tab shows: the count the running queue uses
 *  (the start-up value on a server with no runner), and this machine's
 *  cores as a guide. */
export function processSettings(
  runner: { concurrency: number } | null,
  startedWith: number | undefined,
): ProcessSettings {
  return {
    concurrency: runner?.concurrency ?? startedWith ?? DEFAULT_QUEUE_CONCURRENCY,
    cores: availableParallelism(),
    min: QUEUE_CONCURRENCY_MIN,
    max: QUEUE_CONCURRENCY_MAX,
  };
}

/** The steps a dependency holds back: `analyze`, `implement` and
 *  `archive`. Only `create` runs regardless; a plan made before the
 *  dependency lands is a plan for code that is about to change.
 *
 *  Read from `core/scripts/lib/workflow-steps.json` — the
 *  same file `core/scripts/aide-run-spec` reads with jq, so the two
 *  sides can no longer drift apart. */
export const DEPENDENCY_GATED_STEPS: readonly string[] = WORKFLOW_STEP_RECORDS.filter((step) => step.dependencyGated).map((step) => step.name);

export const GATED = new Set<string>(DEPENDENCY_GATED_STEPS);
