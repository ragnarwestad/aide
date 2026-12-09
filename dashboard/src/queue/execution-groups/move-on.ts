// A group moving on once one member's step has ended: the runner queues the
// next member by position, or else leaves the group waiting for Archive. The
// move waits for the board's first specs sweep, before which no spec's done
// steps are known.

import { specFolders, type SpecRef } from "../../project/discover";
import { enqueueRequest, followOnRequest, withRowPicks } from "../request/index.ts";
import type { QueueStore } from "../store/index.ts";
import type { Job } from "../types.ts";
import type { WorkflowStep } from "../steps.ts";

/** The member after `current` in its group, by position. */
export function nextGroupMember(specs: readonly SpecRef[], current: string): SpecRef | undefined {
  const at = specs.find((spec) => spec.folder === current);
  if (!at?.group) return undefined;
  return specs
    .filter((spec) => spec.group?.name === at.group!.name && spec.group.position > at.group!.position)
    .sort((a, b) => a.group!.position - b.group!.position || a.folder.localeCompare(b.folder))[0];
}

/** What moving a group on needs: the job whose step just ended, and where its members are read. */
export interface GroupMove {
  store: QueueStore;
  job: Job;
  step: WorkflowStep;
  /** An Analyze that found no change needed, which ends the member's job. */
  noChange?: boolean;
  /** The project's specs root, where the members are read; absent, there is no next member. */
  specsRoot: string | undefined;
  /** Runs `next` once the board's first specs sweep has finished, at once after it. */
  whenSpecsScanned: (next: () => void) => void;
  log: (what: string, spec: string, why: string) => void;
}

/** A member's step ended `completed`: record it, then, once the first specs
 *  sweep has finished, queue the next member on its saved plan, falling back
 *  to the finished job's Analyze and Implement, or leave the group waiting for
 *  Archive (after Implement, or after a member that needed no change once
 *  another was implemented) or stopped. A group already stopped when the step
 *  ends moves on no further. */
export function moveGroupOn({ store, job, step, noChange, specsRoot, whenSpecsScanned, log }: GroupMove): void {
  const group = job.executionGroupId ? store.executionGroups.get(job.executionGroupId) : undefined;
  if (group && step === "implement") {
    store.executionGroups.update(group.id, { completedMembers: [...new Set([...group.completedMembers, job.specFolder])] });
  }
  if (group?.state === "stopped") return;
  whenSpecsScanned(() => {
    const currentGroup = job.executionGroupId ? store.executionGroups.get(job.executionGroupId) : undefined;
    if (currentGroup?.stoppedByUser) return;
    if (queueNextMember(store, job, specsRoot, log) || !group) return;
    // A last member that needed no change leaves the members implemented before it to Archive.
    if (step === "implement" || (noChange && currentGroup?.completedMembers.length)) store.executionGroups.waitForAcceptance(group.id);
    else store.executionGroups.stop(group.id);
  });
}

function queueNextMember(store: QueueStore, job: Job, specsRoot: string | undefined, log: GroupMove["log"]): boolean {
  if (!specsRoot) return false;
  const group = job.executionGroupId ? store.executionGroups.get(job.executionGroupId) : undefined;
  const next = nextGroupMember(specFolders(specsRoot, false).filter((spec) =>
    spec.folder === job.specFolder || group?.memberSteps?.[spec.folder]?.length !== 0), job.specFolder);
  if (!next) return false;
  const steps = group?.memberSteps?.[next.folder] ?? job.steps?.filter((step) => step === "analyze" || step === "implement") ?? ["analyze", "implement"];
  const request = group?.sharedChoices
    ? followOnRequest(job.project, next.folder, steps, job)
    : withRowPicks({ project: job.project, specFolder: next.folder, steps, executionGroupId: job.executionGroupId }, store);
  const made = enqueueRequest(store, request, "automatic");
  if (!made.ok) log("group continuation", `${job.project}/${next.folder}`, made.error);
  return made.ok;
}
