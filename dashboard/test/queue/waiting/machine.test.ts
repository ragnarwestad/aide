// The waiting queue's two machines: where a job stands in the queue, and a
// claim on the merge lock.

import { expect, test } from "bun:test";
import { entryState, keepsPlace, nextClaimState, nextEntryState } from "../../../src/queue/waiting/machine.ts";

const job = (state: string, step = "analyze", landing?: string) => ({ state, steps: [step], stepIndex: 0, landing });

test("a job's place is read off the job: queued is listed, started keeps its place, a merge in flight or an ended job has none", () => {
  expect(entryState(job("queued"), false)).toBe("listed");
  expect(entryState(job("running"), false)).toBe("started");
  expect(entryState(job("queued", "analyze", "merging"), false)).toBe("unlisted");
  expect(entryState(job("done"), false)).toBe("unlisted");
});

test("a queued Archive is listed only once its acceptance criteria are checked, and keeps its place until then", () => {
  expect(entryState(job("queued", "archive"), false)).toBe("unchecked");
  expect(entryState(job("queued", "archive"), true)).toBe("listed");
  expect(keepsPlace("unchecked")).toBe(true);
  expect(nextEntryState("unchecked", { type: "CHECKED" })).toBe("listed");
  expect(nextEntryState("unchecked", { type: "LEFT" })).toBe("unlisted");
});

test("a job held aside while not queued is listed, whatever its state", () => {
  expect(entryState(job("waiting"), false, true)).toBe("listed");
});

test("a claim on the merge lock is admitted or rejected once, and nothing moves it after", () => {
  expect(nextClaimState("pending", { type: "ADMITTED" })).toBe("admitted");
  expect(nextClaimState("pending", { type: "CANCELLED" })).toBe("rejected");
  expect(nextClaimState("rejected", { type: "ADMITTED" })).toBe("rejected");
});
