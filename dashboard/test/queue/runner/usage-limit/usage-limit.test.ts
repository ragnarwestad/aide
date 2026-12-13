// The rules for a used-up usage limit, each once: what a stop writes on
// the job, which queued jobs the limit holds, and when a stopped job is
// queued again. The module is pure over the queue, so these tests build
// the queue by hand and ask it.

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { QueueStore, type Job } from "../../../../src/queue/queue.ts";
import { restartAfterUsageLimit, usageLimitHolds, usageLimitWait } from "../../../../src/queue/runner/usage-limit.ts";
import { heldByUsageLimit } from "../../../../src/queue/schedule-attempt/index.ts";
import type { BoardMessage } from "../../../../src/messages/types.ts";
import { cleanupHarness, DEFAULTS, dir, enqueue, resetHarness, store } from "../runner-fixtures.ts";

beforeEach(resetHarness);
afterEach(cleanupHarness);

const at = (hhmm: string): number => Date.parse(`2026-08-16T${hhmm}:00Z`);
const iso = (hhmm: string): string => new Date(at(hhmm)).toISOString();

/** The provider each job runs on, by job id; claude unless a test says otherwise. */
const tools = new Map<string, string>();
const toolOf = (job: Job): string => tools.get(job.id) ?? "claude";
beforeEach(() => tools.clear());

let spec = 0;
/** A queued job, made at 08:00 and a minute later for each one after it, so
 *  every job is older than the stops the tests record at 10:00. */
function job(overrides: Record<string, unknown> = {}, tool = "claude"): Job {
  const specFolder = ["81-queue-and-runner", "91-parallel-spec-runs"][spec++ % 2]!;
  const made = enqueue({ specFolder, ...overrides });
  tools.set(made.id, tool);
  return store.update(made.id, { createdAt: new Date(at("08:00") + spec * 60_000).toISOString() })!;
}

/** A job a usage limit stopped at `stoppedAt`, waiting until `until`. */
function stopped(
  made: Job,
  stoppedAt: string,
  wait: { until: string; resetKnown: boolean } | undefined,
  createdAt?: string,
): Job {
  return store.writeUnchecked(made.id, {
    state: "waiting",
    stopReason: "provider-limit",
    finishedAt: iso(stoppedAt),
    ...(createdAt ? { createdAt: iso(createdAt) } : {}),
    results: [{ step: made.steps[0]!, ok: false, terminalReason: "provider-limit" } as never],
    usageLimitWait: wait ? { until: iso(wait.until), resetKnown: wait.resetKnown } : undefined,
  })!;
}

describe("the wait a stop writes on the job", () => {
  const stop = (resetsAt?: string) => ({
    terminalReason: "provider-limit",
    providerLimit: { tool: "claude", window: "five_hour", ...(resetsAt ? { resetsAt } : {}) },
  });

  test("a reset time later than the stop is the wait, and is known (AC-2)", () => {
    expect(usageLimitWait(stop(iso("14:00")), iso("10:00"))).toEqual({
      usageLimitWait: { until: iso("14:00"), resetKnown: true },
    });
  });

  test("a reset time at or before the stop, or none, waits one hour and is not known (AC-5)", () => {
    const hourOn = { usageLimitWait: { until: iso("11:00"), resetKnown: false } };
    expect(usageLimitWait(stop(), iso("10:00"))).toEqual(hourOn);
    expect(usageLimitWait(stop(iso("10:00")), iso("10:00"))).toEqual(hourOn);
    expect(usageLimitWait(stop(iso("09:00")), iso("10:00"))).toEqual(hourOn);
    expect(usageLimitWait(stop("not a time"), iso("10:00"))).toEqual(hourOn);
  });

  test("any other way of ending writes no wait (AC-2)", () => {
    expect(usageLimitWait({ terminalReason: "timeout" }, iso("10:00"))).toEqual({});
    expect(usageLimitWait({ terminalReason: "completed" }, iso("10:00"))).toEqual({});
  });
});

describe("the hold on an AI's queued steps", () => {
  test("a queued step of the AI is held until the stopped step's reset time (AC-1)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const queued = job({ steps: ["analyze"] });
    const held = usageLimitHolds(store.list(), toolOf);
    expect(held.get(queued.id)).toEqual({ key: "runner.usageLimitHeld", values: { provider: "claude", at: iso("14:00") } });
  });

  test("a stop the board has no reset time for is held with the no-reset sentence (AC-5)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "11:00", resetKnown: false });
    const queued = job({ steps: ["analyze"] });
    expect(usageLimitHolds(store.list(), toolOf).get(queued.id)).toEqual({
      key: "runner.usageLimitHeldNoReset", values: { provider: "claude", at: iso("11:00") },
    });
  });

  test("steps of every other AI are not held (AC-4)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const codex = job({ steps: ["analyze"] }, "codex");
    const opencode = job({ steps: ["implement"] }, "opencode");
    const held = usageLimitHolds(store.list(), toolOf);
    expect(held.has(codex.id)).toBe(false);
    expect(held.has(opencode.id)).toBe(false);
  });

  test("a scheduled run is held like any other step (AC-12)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const run = enqueue({ specFolder: "schedule-nightly", steps: ["schedule"] });
    expect(usageLimitHolds(store.list(), toolOf).has(run.id)).toBe(true);
  });

  test("a deploy runs no AI, so a used-up limit never holds it", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const deploy = enqueue({ specFolder: "deploy", steps: ["deploy"] });
    expect(usageLimitHolds(store.list(), toolOf).has(deploy.id)).toBe(false);
  });

  test("a job whose own landing is in flight is never held", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const landing = job({ steps: ["analyze"] });
    store.update(landing.id, { landing: "merging" });
    expect(usageLimitHolds(store.list(), toolOf).has(landing.id)).toBe(false);
  });

  test("a stop recorded without a wait holds nothing (AC-2)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", undefined);
    const queued = job({ steps: ["analyze"] });
    expect(usageLimitHolds(store.list(), toolOf).size).toBe(0);
    expect(queued.state).toBe("queued");
  });
});

describe("queuing a stopped step again", () => {
  test("at the reset time it is queued again with the stop taken off it (AC-2)", () => {
    const made = stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    store.update(made.id, { error: { key: "runner.runVanished", values: { button: "x" } }, errorDetail: "raw" });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    const after = store.get(made.id)!;
    expect(after.state).toBe("queued");
    expect(after.stopReason).toBeUndefined();
    expect(after.usageLimitWait).toBeUndefined();
    expect(after.finishedAt).toBeUndefined();
    expect(after.error).toBeUndefined();
    expect(after.errorDetail).toBeUndefined();
    expect(after.usageLimitProbe).toBeUndefined();
  });

  test("a minute before the reset time nothing moves (AC-2)", () => {
    const made = stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    restartAfterUsageLimit(store, toolOf, at("13:59"));
    expect(store.get(made.id)?.state).toBe("waiting");
  });

  test("a stop recorded without a wait is never queued again (AC-2)", () => {
    const made = stopped(job({ steps: ["implement"] }), "10:00", undefined);
    restartAfterUsageLimit(store, toolOf, at("23:00"));
    expect(store.get(made.id)?.state).toBe("waiting");
  });

  test("once the stopped step is queued again the steps behind it are not held (AC-3)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const a = job({ steps: ["analyze"] });
    const b = job({ steps: ["implement"] });
    expect(usageLimitHolds(store.list(), toolOf).size).toBe(2);
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    const held = usageLimitHolds(store.list(), toolOf);
    expect(held.has(a.id) || held.has(b.id)).toBe(false);
  });

  test("a job whose own landing is in flight is left for the next tick", () => {
    const made = stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    store.update(made.id, { landing: "merging" });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    expect(store.get(made.id)?.state).toBe("waiting");
  });

  test("another AI's stop is not queued again by this AI's time", () => {
    const codex = stopped(job({ steps: ["implement"] }, "codex"), "10:00", { until: "16:00", resetKnown: true });
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    expect(store.get(codex.id)?.state).toBe("waiting");
  });
});

describe("a stop with no reset time sends one step ahead", () => {
  test("only the oldest is queued again, as the probe, and the rest wait an hour from then (AC-5)", () => {
    const a = stopped(job({ steps: ["implement"] }), "10:00", { until: "11:00", resetKnown: false }, "09:00");
    const b = stopped(job({ steps: ["implement"] }), "10:02", { until: "11:02", resetKnown: false }, "09:30");
    const c = job({ steps: ["analyze"] });

    restartAfterUsageLimit(store, toolOf, at("11:01"));
    expect(store.get(a.id)?.state).toBe("waiting");
    expect(store.get(b.id)?.state).toBe("waiting");

    restartAfterUsageLimit(store, toolOf, at("11:02"));
    expect(store.get(a.id)?.state).toBe("queued");
    expect(store.get(a.id)?.usageLimitProbe).toEqual({ results: 1, at: iso("11:02"), since: iso("10:00") });
    expect(store.get(b.id)?.state).toBe("waiting");
    expect(store.get(b.id)?.usageLimitWait).toEqual({ until: iso("12:02"), resetKnown: false });
    expect(usageLimitHolds(store.list(), toolOf).get(c.id)).toEqual({
      key: "runner.usageLimitHeldProbe", values: { provider: "claude", at: iso("11:02") },
    });
    expect(usageLimitHolds(store.list(), toolOf).has(a.id)).toBe(false);
  });

  test("while the probe runs nothing else is queued again (AC-5)", () => {
    const a = stopped(job({ steps: ["implement"] }), "10:00", { until: "11:00", resetKnown: false }, "09:00");
    const b = stopped(job({ steps: ["implement"] }), "10:02", { until: "11:02", resetKnown: false }, "09:30");
    restartAfterUsageLimit(store, toolOf, at("11:02"));
    expect(store.get(a.id)?.state).toBe("queued");
    restartAfterUsageLimit(store, toolOf, at("23:00"));
    expect(store.get(b.id)?.state).toBe("waiting");
  });

  test("a probe that ends without a usage-limit stop queues the rest at once and releases the queue (AC-5)", () => {
    const a = stopped(job({ steps: ["implement"] }), "10:00", { until: "11:00", resetKnown: false }, "09:00");
    const b = stopped(job({ steps: ["implement"] }), "10:02", { until: "11:02", resetKnown: false }, "09:30");
    const c = job({ steps: ["analyze"] });
    restartAfterUsageLimit(store, toolOf, at("11:02"));
    // The probe's step ends: a second result lands on the job.
    const probe = store.get(a.id)!;
    store.writeUnchecked(a.id, {
      state: "done",
      results: [...probe.results, { step: "implement", ok: true, terminalReason: "completed" } as never],
    });
    restartAfterUsageLimit(store, toolOf, at("11:20"));
    expect(store.get(b.id)?.state).toBe("queued");
    expect(usageLimitHolds(store.list(), toolOf).has(c.id)).toBe(false);
  });

  test("a probe that stops on the limit again moves the whole AI's time (AC-6)", () => {
    const a = stopped(job({ steps: ["implement"] }), "10:00", { until: "11:00", resetKnown: false }, "09:00");
    const b = stopped(job({ steps: ["implement"] }), "10:02", { until: "11:02", resetKnown: false }, "09:30");
    const c = job({ steps: ["analyze"] });
    restartAfterUsageLimit(store, toolOf, at("11:02"));
    const probe = store.get(a.id)!;
    store.writeUnchecked(a.id, {
      state: "waiting",
      stopReason: "provider-limit",
      finishedAt: iso("11:10"),
      results: [...probe.results, { step: "implement", ok: false, terminalReason: "provider-limit" } as never],
      usageLimitWait: { until: iso("15:00"), resetKnown: true },
    });
    restartAfterUsageLimit(store, toolOf, at("11:20"));
    expect(store.get(b.id)?.state).toBe("waiting");
    expect(usageLimitHolds(store.list(), toolOf).get(c.id)).toEqual({
      key: "runner.usageLimitHeld", values: { provider: "claude", at: iso("15:00") },
    });
  });
});

describe("a probe that stops again with a reset time", () => {
  test("the AI waits for that reset time, not for the other steps' placeholder wait (AC-6)", () => {
    const a = stopped(job({ steps: ["implement"] }), "10:00", { until: "11:00", resetKnown: false }, "09:00");
    const b = stopped(job({ steps: ["implement"] }), "10:02", { until: "11:02", resetKnown: false }, "09:30");
    const c = job({ steps: ["analyze"] });
    restartAfterUsageLimit(store, toolOf, at("11:02"));
    const probe = store.get(a.id)!;
    store.writeUnchecked(a.id, {
      state: "waiting", stopReason: "provider-limit", finishedAt: iso("11:10"),
      results: [...probe.results, { step: "implement", ok: false, terminalReason: "provider-limit" } as never],
      usageLimitWait: { until: iso("11:30"), resetKnown: true },
    });
    expect(usageLimitHolds(store.list(), toolOf).get(c.id)?.values).toEqual({ provider: "claude", at: iso("11:30") });
    restartAfterUsageLimit(store, toolOf, at("11:30"));
    expect(store.get(a.id)?.state).toBe("queued");
    expect(store.get(b.id)?.state).toBe("queued");
  });
});

describe("a restarted step that hits the limit again is held again", () => {
  test("it waits until the new reset time and the AI stays held until then (AC-6)", () => {
    const made = stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const queued = job({ steps: ["analyze"] });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    const restarted = store.get(made.id)!;
    store.writeUnchecked(made.id, {
      state: "waiting",
      stopReason: "provider-limit",
      finishedAt: iso("14:05"),
      results: [...restarted.results, { step: "implement", ok: false, terminalReason: "provider-limit" } as never],
      ...usageLimitWait({ terminalReason: "provider-limit", providerLimit: { tool: "claude", window: "five_hour", resetsAt: iso("19:00") } }, iso("14:05")),
    });
    expect(usageLimitHolds(store.list(), toolOf).get(queued.id)).toEqual({
      key: "runner.usageLimitHeld", values: { provider: "claude", at: iso("19:00") },
    });
    restartAfterUsageLimit(store, toolOf, at("18:59"));
    expect(store.get(made.id)?.state).toBe("waiting");
    restartAfterUsageLimit(store, toolOf, at("19:00"));
    expect(store.get(made.id)?.state).toBe("queued");
  });
});

describe("a person's press", () => {
  test("a pressed job queued after the stop is not held (AC-11)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const pressed = job({ steps: ["analyze"] });
    store.update(pressed.id, { pressed: true, createdAt: iso("10:30") });
    expect(usageLimitHolds(store.list(), toolOf).has(pressed.id)).toBe(false);
  });

  test("a job pressed before the stop is held with the rest (AC-11)", () => {
    stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const early = job({ steps: ["analyze"] });
    store.update(early.id, { pressed: true, createdAt: iso("09:00") });
    expect(usageLimitHolds(store.list(), toolOf).has(early.id)).toBe(true);
  });

  test("when the reset time comes, a stopped step a person has already pressed again is ended, not started (AC-11)", () => {
    const made = stopped(job({ steps: ["implement"], specFolder: "81-queue-and-runner" }), "10:00", { until: "14:00", resetKnown: true });
    const again = enqueue({ specFolder: made.specFolder, steps: ["implement"] });
    tools.set(again.id, "claude");
    store.update(again.id, { pressed: true, createdAt: iso("10:30") });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    expect(store.get(made.id)).toMatchObject({ state: "cancelled", usageLimitWait: undefined, error: { key: "runner.waitTakenOver" } });
  });
});

describe("a press for another step of the spec", () => {
  test("does not stand the stopped step down (AC-2)", () => {
    const made = stopped(job({ steps: ["implement"], specFolder: "81-queue-and-runner" }), "10:00", { until: "14:00", resetKnown: true });
    const other = enqueue({ specFolder: made.specFolder, steps: ["analyze"] });
    tools.set(other.id, "claude");
    store.update(other.id, { pressed: true, createdAt: iso("10:30") });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    expect(store.get(made.id)?.state).toBe("queued");
  });
});

describe("a restart of the board", () => {
  test("the hold and the time to start again are read back from the mirror (AC-13)", () => {
    const made = stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const queued = job({ steps: ["analyze"] });
    const reread = new QueueStore({
      mirrorPath: join(dir, "queue.json"),
      defaults: DEFAULTS,
      resolve: () => ({ specFolders: ["81-queue-and-runner", "91-parallel-spec-runs"] }),
    });
    expect(reread.get(made.id)?.usageLimitWait).toEqual({ until: iso("14:00"), resetKnown: true });
    expect(usageLimitHolds(reread.list(), toolOf).get(queued.id)?.values).toEqual({ provider: "claude", at: iso("14:00") });
    restartAfterUsageLimit(reread, toolOf, at("03:00"));
    expect(reread.get(made.id)?.state).toBe("waiting");
    restartAfterUsageLimit(reread, toolOf, at("14:00"));
    expect(reread.get(made.id)?.state).toBe("queued");
  });
});

describe("two providers of Claude side by side", () => {
  const names = (key: string): string => (key === "capra" ? "Claude-Capra" : key);

  test("a step queued on one provider is not held by the other's wait, and the held sentence names its own (AC-13)", () => {
    stopped(job({ steps: ["implement"] }, "capra"), "10:00", { until: "15:00", resetKnown: true });
    const onCapra = job({ steps: ["analyze"] }, "capra");
    const onClaude = job({ steps: ["analyze"] }, "claude");
    const held = usageLimitHolds(store.list(), toolOf, names);
    expect(held.has(onClaude.id)).toBe(false);
    expect(held.get(onCapra.id)).toEqual({ key: "runner.usageLimitHeld", values: { provider: "Claude-Capra", at: iso("15:00") } });
  });

  test("a step stopped on one provider's limit starts again on the same provider at its reset time (AC-13)", () => {
    const onCapra = stopped(job({ steps: ["implement"] }, "capra"), "10:00", { until: "15:00", resetKnown: true });
    store.update(onCapra.id, { provider: { implement: "capra" } });
    const onClaude = stopped(job({ steps: ["implement"] }, "claude"), "10:00", { until: "12:00", resetKnown: true });
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(onClaude.id)?.state).toBe("queued");
    expect(store.get(onCapra.id)?.state).toBe("waiting");
    restartAfterUsageLimit(store, toolOf, at("15:00"));
    expect(store.get(onCapra.id)?.state).toBe("queued");
    expect(store.get(onCapra.id)?.provider).toEqual({ implement: "capra" });
  });

  test("a job pressed on another provider after the stop is not held by the wait (AC-12)", () => {
    stopped(job({ steps: ["implement"] }, "capra"), "10:00", { until: "15:00", resetKnown: true });
    const pressed = job({ steps: ["implement"] }, "claude");
    expect(usageLimitHolds(store.list(), toolOf).has(pressed.id)).toBe(false);
  });
});

describe("which stop decides an AI's time", () => {
  test("the newest stop decides, so an older stop with a far-off time does not hold the newer ones", () => {
    const old = stopped(job({ steps: ["analyze"], specFolder: "81-queue-and-runner" }), "06:00", { until: "23:00", resetKnown: true }, "05:00");
    const again = enqueue({ specFolder: old.specFolder, steps: ["analyze"] });
    tools.set(again.id, "claude");
    store.writeUnchecked(again.id, { state: "done", pressed: true, createdAt: iso("07:00") });
    const a = stopped(job({ steps: ["implement"] }), "10:00", { until: "14:00", resetKnown: true });
    const b = stopped(job({ steps: ["analyze"] }), "10:00", { until: "14:00", resetKnown: true });
    restartAfterUsageLimit(store, toolOf, at("14:00"));
    expect(store.get(a.id)?.state).toBe("queued");
    expect(store.get(b.id)?.state).toBe("queued");
    expect(store.get(old.id)?.state).toBe("cancelled");
  });

  test("a stop whose spec has run again since still holds the AI until its own time when it is the newest", () => {
    const made = stopped(job({ steps: ["analyze"], specFolder: "81-queue-and-runner" }), "10:00", { until: "23:00", resetKnown: true });
    const again = enqueue({ specFolder: made.specFolder, steps: ["analyze"] });
    tools.set(again.id, "claude");
    store.writeUnchecked(again.id, { state: "done", pressed: true, createdAt: iso("10:30") });
    const queued = job({ steps: ["implement"] });
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(usageLimitHolds(store.list(), toolOf).get(queued.id)?.values).toEqual({ provider: "claude", at: iso("23:00") });
  });

  test("an older stop's own time is moved to the newest stop's, so its row says when it starts", () => {
    const older = stopped(job({ steps: ["implement"] }), "09:00", { until: "23:00", resetKnown: true });
    stopped(job({ steps: ["analyze"] }), "10:00", { until: "14:00", resetKnown: true });
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(older.id)?.usageLimitWait).toEqual({ until: iso("14:00"), resetKnown: true });
  });
});

describe("a step that ran on the AI since the stop", () => {
  /** A job that ran `step` on claude from `started`, ending as `reason`. */
  function ran(step: string, started: string, reason: string): Job {
    const made = job({ steps: [step], ...(step === "deploy" ? { specFolder: "deploy" } : {}) });
    return store.writeUnchecked(made.id, {
      state: "done", pressed: true, createdAt: iso(started),
      results: [{ step, ok: true, terminalReason: reason, startedAt: iso(started), at: iso(started) } as never],
    })!;
  }

  test("ends the wait of every stop made before it started, so nothing queued is held by it", () => {
    const old = stopped(job({ steps: ["analyze"] }), "10:00", { until: "23:00", resetKnown: true });
    const queued = job({ steps: ["implement"] });
    ran("implement", "11:00", "completed");
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(old.id)?.state).toBe("queued");
    expect(usageLimitHolds(store.list(), toolOf).has(queued.id)).toBe(false);
  });

  test("a step that stopped on the limit again ends nothing", () => {
    const old = stopped(job({ steps: ["analyze"] }), "10:00", { until: "23:00", resetKnown: true });
    ran("implement", "11:00", "provider-limit");
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(old.id)?.state).toBe("waiting");
  });

  test("a step that started before the stop ends nothing", () => {
    const old = stopped(job({ steps: ["analyze"] }), "10:00", { until: "23:00", resetKnown: true });
    ran("implement", "09:00", "completed");
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(old.id)?.state).toBe("waiting");
  });

  test("a deploy, which uses no AI, ends nothing", () => {
    const old = stopped(job({ steps: ["analyze"] }), "10:00", { until: "23:00", resetKnown: true });
    ran("deploy", "11:00", "completed");
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(old.id)?.state).toBe("waiting");
  });

  test("a step that ran on another AI ends nothing", () => {
    const old = stopped(job({ steps: ["analyze"] }), "10:00", { until: "23:00", resetKnown: true });
    const other = ran("implement", "11:00", "completed");
    tools.set(other.id, "codex");
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    expect(store.get(old.id)?.state).toBe("waiting");
  });
});

describe("a stop its spec has taken over", () => {
  test("two stops whose wait was already cleared are ended once a newer job for the spec has the step", () => {
    const spec = "81-queue-and-runner";
    const first = stopped(job({ steps: ["analyze", "implement", "archive"], specFolder: spec }), "09:00", undefined, "08:59");
    const second = stopped(job({ steps: ["analyze", "implement", "archive"], specFolder: spec }), "10:00", undefined, "09:59");
    const newer = enqueue({ specFolder: spec, steps: ["analyze", "implement", "archive"] });
    store.writeUnchecked(newer.id, { state: "done", pressed: true, createdAt: iso("11:00") });
    restartAfterUsageLimit(store, toolOf, at("12:00"));
    for (const ended of [first, second]) {
      expect(store.get(ended.id)).toMatchObject({
        state: "cancelled",
        error: { key: "runner.waitTakenOver", values: { step: "analyze" } },
        finishedAt: iso("12:00"),
      });
    }
    expect(store.get(newer.id)?.state).toBe("done");
  });
});

// Whether a scheduled attempt may be replaced reads the sentence the hold
// wrote on it, so every sentence a hold can write must count as a hold there.
describe("every sentence a hold writes marks a scheduled attempt as held", () => {
  /** The sentence `usageLimitHolds` gives a queued job, for each state a provider can be held in. */
  function holdSentences(): BoardMessage[] {
    const sentences: BoardMessage[] = [];
    const [claudeSpec, codexSpec] = ["81-queue-and-runner", "91-parallel-spec-runs"];
    stopped(job({ steps: ["implement"], specFolder: claudeSpec }), "10:00", { until: "14:00", resetKnown: true });
    const known = job({ steps: ["analyze"], specFolder: claudeSpec });
    sentences.push(usageLimitHolds(store.list(), toolOf).get(known.id)!);

    stopped(job({ steps: ["implement"], specFolder: codexSpec }, "codex"), "10:00", { until: "11:00", resetKnown: false });
    const behindNoReset = job({ steps: ["analyze"], specFolder: codexSpec }, "codex");
    sentences.push(usageLimitHolds(store.list(), toolOf).get(behindNoReset.id)!);
    restartAfterUsageLimit(store, toolOf, at("11:00"));
    sentences.push(usageLimitHolds(store.list(), toolOf).get(behindNoReset.id)!);
    return sentences;
  }

  test("a held-back schedule job carrying any of them is held by the usage limit", () => {
    const sentences = holdSentences();
    expect(new Set(sentences.map((s) => s.key)).size).toBe(3);
    for (const error of sentences) {
      const attempt = { steps: ["schedule"], stepIndex: 0, specFolder: "schedule-nightly", state: "queued" as const, errorReason: "held-back" as const, error };
      expect(heldByUsageLimit(attempt), error.key).toBe(true);
    }
  });
});
