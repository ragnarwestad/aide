// The queue's cap never drops a scheduled entry's latest job: whether the
// entry is due is read from it.

import { expect, test } from "bun:test";
import { evictOverCap } from "../../../src/queue/store/evict.ts";
import type { Job } from "../../../src/queue/types.ts";

const job = (id: string, specFolder: string) => [id, { id, project: "aide", specFolder } as Job] as const;

test("the oldest jobs go, but each scheduled entry keeps its latest", () => {
  const jobs = new Map([job("s1", "schedule-Untangle"), job("a", "81-a"), job("s2", "schedule-Untangle"), job("m", "schedule-Monthly"), job("b", "82-b"), job("c", "83-c")]);
  evictOverCap(jobs, 3);
  expect([...jobs.keys()]).toEqual(["s2", "m", "c"]);
});

test("the queue keeps a scheduled entry's last run when newer jobs fill it past its cap", async () => {
  const { QueueStore } = await import("../../../src/queue/queue.ts");
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const queue = new QueueStore({ cap: 2, mirrorPath: join(mkdtempSync(join(tmpdir(), "aide-evict-")), "queue.json"),
    defaults: { timeoutSec: { default: 1200 }, permissionMode: { default: "acceptEdits" }, model: { default: "sonnet" } },
    resolve: () => ({ specFolders: ["81-a", "82-b", "83-c"] }) });
  const scheduled = queue.enqueue({ project: "aide", specFolder: "schedule-Untangle", steps: ["schedule"] });
  if (!scheduled.ok) throw new Error(scheduled.error);
  for (const specFolder of ["81-a", "82-b", "83-c"]) {
    const made = queue.enqueue({ project: "aide", specFolder, steps: ["analyze"] });
    if (!made.ok) throw new Error(made.error);
  }
  expect(queue.list().map((j) => j.specFolder)).toContain("schedule-Untangle");
});
