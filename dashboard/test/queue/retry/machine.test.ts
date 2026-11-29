// A step's automatic retry: one retry per press, at once or after a pause.

import { expect, test } from "bun:test";
import { attemptState, nextRetryState } from "../../../src/queue/retry/machine.ts";
import { attemptsLeft, retryDecision } from "../../../src/queue/runner/retry.ts";

test("a first attempt that fails is retried at once, or after a pause on a model at capacity", () => {
  expect(nextRetryState("first-attempt", { type: "FAILED" })).toBe("retry-ready");
  expect(nextRetryState("first-attempt", { type: "FAILED_LATER" })).toBe("retry-due");
  expect(nextRetryState("retry-due", { type: "DUE" })).toBe("retry-ready");
  expect(nextRetryState("retry-ready", { type: "STARTED" })).toBe("second-attempt");
});

test("a second attempt that fails is exhausted, and the runner's decision follows the machine", () => {
  expect(nextRetryState(attemptState(2), { type: "FAILED" })).toBe("exhausted");
  expect(attemptsLeft(1)).toBe(1);
  expect(attemptsLeft(2)).toBe(0);
  expect(retryDecision({ kind: "model-at-capacity", attempts: 1, now: 0 })).toEqual({ retryAt: 3 * 60_000 });
  expect(retryDecision({ kind: "vanished", attempts: 2, now: 0 })).toBeUndefined();
});
