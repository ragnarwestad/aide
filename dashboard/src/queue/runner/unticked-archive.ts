// A queued `archive` whose acceptance rows are still open ends here, with
// the result `aide-archive-spec`'s own pre-check would have written —
// no process, no cost — so the row reads the same one refusal either way.

import type { Job, QueueStore } from "../queue.ts";
import { ACCEPTANCE_CRITERIA_UNTICKED } from "../../step-endings.ts";

export function endUntickedArchive(store: QueueStore, job: Job, now: string): void {
  const ended = store.transition(job.id, "no-step-left", {
    finishedAt: now,
    error: undefined,
    errorReason: undefined,
    results: [
      ...job.results,
      {
        step: "archive",
        ok: true,
        costUsd: 0,
        tool: "none",
        costMeasured: true,
        terminalReason: ACCEPTANCE_CRITERIA_UNTICKED,
        at: now,
      },
    ],
  });
  // A group's shared Archive held back by its own check: the group waits for
  // Archive again, as when the script refuses it.
  if (ended.ok && job.executionGroupId && job.groupMembers?.length) store.executionGroups.archiveSettled(job.executionGroupId, "held-back");
}
