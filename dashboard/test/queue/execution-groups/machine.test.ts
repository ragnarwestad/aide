// A group's state moves only through its machine: what each event does,
// and that `update` cannot move the state past it.

import { describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nextGroupState, type GroupJobChanged } from "../../../src/queue/execution-groups/machine.ts";
import { ExecutionGroupStore } from "../../../src/queue/execution-groups/index.ts";
import type { ExecutionGroupState } from "../../../src/queue/execution-groups/types.ts";

const changed = (o: Partial<GroupJobChanged>): GroupJobChanged =>
  ({ type: "JOB_CHANGED", jobState: "done", archive: false, landing: false, othersInFlight: false, ...o });

describe("a member's job changing", () => {
  test("a job that failed or waits stops the group, whatever it was doing", () => {
    expect(nextGroupState("archiving", changed({ jobState: "failed", archive: true }))).toBe("stopped");
    expect(nextGroupState("queued", changed({ jobState: "waiting" }))).toBe("stopped");
  });

  test("an Archive queued or running makes the group archiving; any other job, running or queued", () => {
    expect(nextGroupState("waiting-acceptance", changed({ jobState: "queued", archive: true }))).toBe("archiving");
    expect(nextGroupState("queued", changed({ jobState: "running" }))).toBe("running");
    expect(nextGroupState("stopped", changed({ jobState: "queued" }))).toBe("queued");
  });

  test("the last member settling stops a running group, unless its work is still being merged or another job runs", () => {
    expect(nextGroupState("running", changed({ jobState: "done" }))).toBe("stopped");
    expect(nextGroupState("running", changed({ jobState: "done", landing: true }))).toBe("running");
    expect(nextGroupState("running", changed({ jobState: "cancelled", othersInFlight: true }))).toBe("running");
  });

  test("an Archive that finished keeps the group archiving until its merge settles; a cancelled one stops it", () => {
    expect(nextGroupState("running", changed({ jobState: "done", archive: true }))).toBe("archiving");
    expect(nextGroupState("archiving", changed({ jobState: "done", archive: true }))).toBe("archiving");
    expect(nextGroupState("archiving", changed({ jobState: "cancelled", archive: true }))).toBe("stopped");
  });
});

describe("the Archive's merge settling", () => {
  test("held back returns a running or archiving group to waiting for Archive and leaves any other state", () => {
    const after = (state: ExecutionGroupState) => nextGroupState(state, { type: "ARCHIVE_HELD_BACK" });
    expect(after("archiving")).toBe("waiting-acceptance");
    expect(after("running")).toBe("waiting-acceptance");
    expect(after("stopped")).toBe("stopped");
    expect(after("completed")).toBe("completed");
  });

  test("landed completes the group, and failed keeps it on Archive", () => {
    expect(nextGroupState("archiving", { type: "ARCHIVE_LANDED" })).toBe("completed");
    expect(nextGroupState("archiving", { type: "ARCHIVE_FAILED" })).toBe("archiving");
  });
});

describe("the store", () => {
  const store = () => new ExecutionGroupStore(join(mkdtempSync(join(tmpdir(), "aide-group-machine-")), "groups.json"), () => "2026-11-29T12:00:00.000Z", () => "group-1");
  const RELEASE = { project: "aide", name: "Release", members: ["1-first", "2-next"], branch: "group/release" };

  test("update drops a state handed to it at runtime", () => {
    const groups = store();
    const made = groups.create(RELEASE);
    expect(groups.update(made.id, { displayName: "Renamed", ...({ state: "completed" } as object) }).state).toBe("prepared");
  });

  test("a person's Stop is forgotten when the group moves on, and kept while it stays stopped", () => {
    const groups = store();
    const made = groups.create(RELEASE);
    groups.stop(made.id, true);
    expect(groups.send(made.id, { type: "ARCHIVE_HELD_BACK" }).stoppedByUser).toBe(true);
    expect(groups.queueMember(made.id, "1-first")).toMatchObject({ state: "queued", stoppedByUser: undefined });
  });
});

// Type-checked only: a group's state is never written through `update`.
export function forbiddenGroupStateWrites(groups: ExecutionGroupStore, next: ExecutionGroupState): void {
  // @ts-expect-error a literal state through update
  groups.update("group-1", { state: "completed" });
  // @ts-expect-error a state held in a variable
  groups.update("group-1", { state: next });
}

test("a completed group takes no further event, even one the whole machine handles", () => {
  for (const type of ["STOP", "ARCHIVE_FAILED", "MEMBER_QUEUED", "STEP_STARTED"] as const) {
    expect(nextGroupState("completed", { type })).toBe("completed");
  }
  expect(nextGroupState("completed", changed({ jobState: "failed", archive: true }))).toBe("completed");
});
