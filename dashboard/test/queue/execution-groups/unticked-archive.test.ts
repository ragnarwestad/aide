// A group's shared Archive ended for open acceptance criteria before it ran
// sends the group back to waiting for Archive, as the script's own refusal does.

import { expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { QueueStore } from "../../../src/queue/queue.ts";
import { endUntickedArchive } from "../../../src/queue/runner/unticked-archive.ts";

test("the group waits for Archive again instead of reading archiving with nothing running", () => {
  const dir = mkdtempSync(join(tmpdir(), "aide-unticked-group-"));
  const queue = new QueueStore({ mirrorPath: join(dir, "queue.json"),
    defaults: { timeoutSec: { default: 1200 }, permissionMode: { default: "acceptEdits" }, model: { default: "sonnet" } },
    resolve: () => ({ specFolders: ["1-a", "2-b"] }) });
  const group = queue.executionGroups.create({ project: "aide", name: "Release", members: ["1-a", "2-b"], branch: "aide/group-release" });
  const made = queue.enqueue({ project: "aide", specFolder: "1-a", steps: ["archive"], executionGroupId: group.id, groupMembers: ["1-a", "2-b"], groupBranch: "aide/group-release" });
  if (!made.ok) throw new Error(made.error);
  queue.executionGroups.send(group.id, { type: "ARCHIVE_PRESSED" });

  endUntickedArchive(queue, queue.get(made.job.id)!, "2026-11-29T21:00:00.000Z");

  expect(queue.get(made.job.id)?.state).toBe("done");
  expect(queue.executionGroups.get(group.id)?.state).toBe("waiting-acceptance");
});
