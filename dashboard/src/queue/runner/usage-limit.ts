// A used-up usage limit, as the queue sees it. A step its provider's limit
// stopped carries when it starts again (`Job.usageLimitWait`); until then
// the board starts no other queued step on that provider, and when the time
// comes it queues the stopped step again by itself, on the same provider.
//
// Everything here is worked out from the jobs alone, each tick, so the
// queue mirror is the one record and a restart of the board keeps it. Which
// state a provider is in and where a tick takes it is the machine in
// `../usage-limit/machine.ts`, one instance per provider. The
// provider a job runs on is handed in (`providerOf`): this module reads
// neither the config nor the render layer.
//
// Only Claude's and Codex's readers ever end a step with `provider-limit`
// (`docs/job-states.md`), so an OpenCode or Copilot job never makes a
// wait and is never held by one made on another AI.

import { automaticProviderWait } from "../job-rules/activity.ts";
import type { BoardMessage } from "../../messages/types.ts";
import type { UsageLimitHoldKey } from "../../messages/usage-limit/catalog.ts";
import { type Job, type QueueStore } from "../queue.ts";
import { requireWorkflowStep } from "../../workflow-steps.ts";
import { providerLimit } from "./types.ts";
import { holdState, nextHoldState, type HoldState } from "../usage-limit/machine.ts";

/** What the board waits when the AI named no reset time, and between two
 *  tries after a step started again has hit the limit once more. */
export const USAGE_LIMIT_RETRY_MS = 60 * 60 * 1000;

/** The provider a job's current step runs on, as a hold key: the
 *  provider's key, or the tool's name for a step with none. */
export type ProviderOf = (job: Job) => string;

/** What a hold key is called in a sentence: the provider's name. */
export type NameOf = (key: string) => string;

/** The sentence a usage-limit hold puts on a queued job: its key is always
 *  one of `USAGE_LIMIT_HOLD_KEYS`, the list every reader checks against. */
export type UsageLimitHold = BoardMessage & { key: UsageLimitHoldKey };

type Wait = NonNullable<Job["usageLimitWait"]>;

const ms = (iso: string | undefined): number => (iso === undefined ? Number.NaN : Date.parse(iso));
const isoOf = (at: number): string => new Date(at).toISOString();

/** The wait a step's outcome writes on its job: the reset time the tool
 *  named when it is later than the stop, an hour after the stop when it
 *  named none or one that is not ahead. Nothing for any other outcome. */
export function usageLimitWait(
  outcome: { terminalReason?: string; providerLimit?: unknown },
  stoppedAt: string,
): { usageLimitWait?: Wait } {
  if (outcome.terminalReason !== "provider-limit") return {};
  const stop = ms(stoppedAt);
  const reset = ms(providerLimit(outcome.providerLimit)?.resetsAt);
  if (reset > stop) return { usageLimitWait: { until: isoOf(reset), resetKnown: true } };
  return { usageLimitWait: { until: isoOf(stop + USAGE_LIMIT_RETRY_MS), resetKnown: false } };
}

/** A stopped job the board will start again. */
const isWaiting = automaticProviderWait;

/** A job started again with no reset time to go on, whose step has not
 *  ended yet: no result exists at the index the probe recorded. */
const isProbeOut = (job: Job): boolean =>
  (job.state === "queued" || job.state === "running") &&
  job.usageLimitProbe !== undefined &&
  job.results.length <= job.usageLimitProbe.results;

/** A step the probe sent ahead that stopped on the limit again: what it
 *  reports is the AI's newest word, and the placeholder waits the other
 *  stopped steps were given at the probe no longer count. */
const probeStoppedAgain = (job: Job): boolean =>
  job.usageLimitProbe !== undefined &&
  job.results[job.usageLimitProbe.results]?.terminalReason === "provider-limit" &&
  ms(job.finishedAt) >= ms(job.usageLimitProbe.at);

/** The wait that decides when a provider's stopped steps start again: the
 *  newest stop's, since that is the AI's latest word on its limit. Stops
 *  made at the same moment take the latest of their waits. */
function decidingWait(waiting: readonly Job[]): { until: number; known: boolean } {
  const again = waiting.filter(probeStoppedAgain);
  const pool = again.length > 0 ? again : waiting;
  const newest = Math.max(...pool.map((w) => ms(w.finishedAt)).filter(Number.isFinite));
  const latest = Number.isFinite(newest) ? pool.filter((w) => ms(w.finishedAt) === newest) : pool;
  const waits = latest.map((w) => w.usageLimitWait!);
  return { until: Math.max(...waits.map((w) => ms(w.until))), known: waits.every((w) => w.resetKnown) };
}

interface AiHold {
  waiting: Job[];
  probe?: Job;
  /** When the hold began: the earliest stop it holds for. */
  since: number;
}

/** Every provider that is held right now: while one of its steps waits for
 *  a reset, or while the one step sent ahead of the others is still running. */
function heldAis(jobs: readonly Job[], providerOf: ProviderOf): Map<string, AiHold> {
  const holds = new Map<string, AiHold>();
  const of = (key: string): AiHold => {
    let hold = holds.get(key);
    if (!hold) holds.set(key, (hold = { waiting: [], since: Number.POSITIVE_INFINITY }));
    return hold;
  };
  for (const job of jobs) {
    if (isWaiting(job)) {
      const hold = of(providerOf(job));
      hold.waiting.push(job);
      const stopped = ms(job.finishedAt);
      if (Number.isFinite(stopped)) hold.since = Math.min(hold.since, stopped);
    } else if (isProbeOut(job)) {
      const hold = of(providerOf(job));
      hold.probe = job;
      hold.since = Math.min(hold.since, ms(job.usageLimitProbe!.since));
    }
  }
  return holds;
}

/** A provider's state in the machine, read off its hold. */
const stateOf = (hold: AiHold): HoldState =>
  holdState({ probe: hold.probe, known: hold.probe ? false : decidingWait(hold.waiting).known });

/** Every queued job a used-up usage limit holds, by id, with the sentence
 *  it is held with. Never held: the step sent ahead of the others, a job
 *  a person pressed after the hold began, a job whose own landing is in
 *  flight, and a step the board runs itself (a deploy), which uses no AI. */
export function usageLimitHolds(
  jobs: readonly Job[],
  providerOf: ProviderOf,
  nameOf: NameOf = (key) => key,
): Map<string, UsageLimitHold> {
  const held = new Map<string, UsageLimitHold>();
  const holds = heldAis(jobs, providerOf);
  if (holds.size === 0) return held;
  for (const job of jobs) {
    if (job.state !== "queued" || job.landing) continue;
    if (requireWorkflowStep(job.steps[job.stepIndex] ?? "").runBy === "board") continue;
    const key = providerOf(job);
    const hold = holds.get(key);
    if (!hold || hold.probe?.id === job.id) continue;
    if (job.pressed && ms(job.createdAt) > hold.since) continue;
    const state = stateOf(hold);
    if (state === "probing") {
      held.set(job.id, { key: "runner.usageLimitHeldProbe", values: { provider: nameOf(key), at: hold.probe!.usageLimitProbe!.at } });
    } else {
      const message = state === "held-known" ? "runner.usageLimitHeld" : "runner.usageLimitHeldNoReset";
      held.set(job.id, { key: message, values: { provider: nameOf(key), at: isoOf(decidingWait(hold.waiting).until) } });
    }
  }
  return held;
}

/** The provider a finished probe's step ran on: the step it recorded a
 *  result for, which the job may have moved past since. */
function probedProvider(job: Job, providerOf: ProviderOf): string {
  const step = job.results[job.usageLimitProbe!.results]?.step;
  const index = step ? job.steps.indexOf(step) : -1;
  return providerOf(index >= 0 ? { ...job, stepIndex: index } : job);
}

/** When the latest step on a provider started that then completed: proof
 *  the limit has reset for every stop made before it, whatever time those
 *  stops were given. A step the board runs itself (a deploy) uses no AI and
 *  proves nothing. */
function latestRunWithoutLimit(jobs: readonly Job[], key: string, providerOf: ProviderOf): number {
  let latest = Number.NEGATIVE_INFINITY;
  for (const job of jobs) {
    for (const result of job.results) {
      if (result.terminalReason !== "completed") continue;
      if (requireWorkflowStep(result.step).runBy === "board") continue;
      const started = ms(result.startedAt);
      if (!(started > latest)) continue;
      const index = job.steps.indexOf(result.step);
      if (providerOf(index >= 0 ? { ...job, stepIndex: index } : job) === key) latest = started;
    }
  }
  return latest;
}

/** Queue a stopped step again. Only the step sent ahead of the others
 *  gets a probe record. */
function queueAgain(store: QueueStore, job: Job, probeAt?: string): void {
  store.transition(job.id, "limit-reset", {
    usageLimitWait: undefined,
    stopReason: undefined,
    finishedAt: undefined,
    error: undefined,
    errorDetail: undefined,
    errorReason: undefined,
    ...(probeAt ? { usageLimitProbe: { results: job.results.length, at: probeAt, since: job.finishedAt ?? probeAt } } : {}),
  });
}

/** Queue stopped steps again once their provider's limit has reset. Run first on
 *  every tick, so a job moved back to `queued` is started by the same one.
 *
 *  For each provider with waiting jobs and no probe running:
 *  - every waiting job carries the provider's time, so its row says when it
 *    starts;
 *  - a waiting job whose spec has had a job queued for its step since the
 *    stop is ended at that time, and is not started again; one with no
 *    wait left is ended at once;
 *  - a job whose landing is in flight is left for the next tick;
 *  - after a probe of that AI, or any step that started on it after a
 *    stop, has ended without a usage-limit stop, every job that stopped
 *    before it is queued again at once;
 *  - otherwise, at the AI's time, all are queued again when the reset
 *    time was known, and when it was not only the oldest is, as the
 *    probe, while the others wait an hour from now. */
/** Whether a step a usage limit stopped has been taken over: its spec has had
 *  a job for the same step queued since the stop. Such a stop is never started
 *  again, so it holds no place in the queue either. */
export function usageLimitStopSuperseded(jobs: readonly Job[], w: Job): boolean {
  const stopped = ms(w.finishedAt);
  const step = w.steps[w.stepIndex];
  return jobs.some(
    (j) =>
      j.id !== w.id && j.project === w.project && j.specFolder === w.specFolder && ms(j.createdAt) > stopped &&
      j.steps.includes(step!),
  );
}

/** End a stopped step its spec has taken over: it is never started again. */
function endTakenOver(store: QueueStore, job: Job, nowIso: string): void {
  store.transition(job.id, "wait-taken-over", {
    usageLimitWait: undefined,
    usageLimitProbe: undefined,
    error: { key: "runner.waitTakenOver", values: { step: job.steps[job.stepIndex] ?? "" } },
    finishedAt: nowIso,
  });
}

export function restartAfterUsageLimit(store: QueueStore, providerOf: ProviderOf, now: number): void {
  const jobs = store.list();
  const nowIso = isoOf(now);
  const handled = (w: Job): boolean => usageLimitStopSuperseded(jobs, w);
  // A stop with no wait left holds nothing, so it ends as soon as it is taken over.
  for (const w of jobs) {
    if (w.state === "waiting" && !w.usageLimitWait && !w.landing && handled(w)) endTakenOver(store, w, nowIso);
  }
  for (const [key, hold] of heldAis(jobs, providerOf)) {
    const state = stateOf(hold);
    if (state === "probing") continue;
    const deciding = decidingWait(hold.waiting);
    const waiting = hold.waiting.filter((w) => !w.landing);
    if (waiting.length === 0) continue;

    const probes = jobs.filter(
      (j) =>
        j.usageLimitProbe !== undefined &&
        j.results.length > j.usageLimitProbe.results &&
        j.results[j.usageLimitProbe.results]?.terminalReason !== "provider-limit" &&
        probedProvider(j, providerOf) === key,
    );
    const ranSince = latestRunWithoutLimit(jobs, key, providerOf);
    const released = waiting.filter(
      (w) => ranSince > ms(w.finishedAt) || probes.some((p) => ms(p.usageLimitProbe!.at) > ms(w.finishedAt)),
    );
    if (released.length > 0 && nextHoldState(state, { type: "RELEASED" }) === "free") {
      for (const w of released) {
        if (handled(w)) endTakenOver(store, w, nowIso);
        else queueAgain(store, w);
      }
      continue;
    }

    if (now < deciding.until) {
      const until = isoOf(deciding.until);
      for (const w of waiting) {
        const own = w.usageLimitWait!;
        if (own.until !== until || own.resetKnown !== deciding.known) {
          store.update(w.id, { usageLimitWait: { until, resetKnown: deciding.known } });
        }
      }
      continue;
    }
    startAtReset(store, waiting.filter((w) => {
      if (!handled(w)) return true;
      endTakenOver(store, w, nowIso);
      return false;
    }), state, now);
  }
}

/** The provider's time has come: a known reset time starts every stopped
 *  step, and none starts the oldest as the probe while the rest wait an hour. */
function startAtReset(store: QueueStore, starting: Job[], state: HoldState, now: number): void {
  if (starting.length === 0) return;
  if (nextHoldState(state, { type: "RESET_DUE" }) === "free") {
    for (const w of starting) queueAgain(store, w);
    return;
  }
  const [oldest, ...rest] = [...starting].sort((a, b) => ms(a.createdAt) - ms(b.createdAt));
  queueAgain(store, oldest!, isoOf(now));
  for (const w of rest) {
    store.update(w.id, { usageLimitWait: { until: isoOf(now + USAGE_LIMIT_RETRY_MS), resetKnown: false } });
  }
}
