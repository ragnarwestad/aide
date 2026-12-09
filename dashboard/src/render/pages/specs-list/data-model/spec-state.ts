import { t, type Language } from "../../../../i18n";
import { gerund } from "../../../../format/gerund.ts";
import { currentStep } from "../../../ui/job-state";
import { activeGroupForSpec, type ExecutionGroup } from "../../../../queue/execution-groups";
import { currentWorkRoundJobs } from "../../../../queue/steps.ts";
import type { Job } from "../../../../queue/types.ts";
import type { SpecTarget } from "./types.ts";
import { inFlight, writing } from "../../../../queue/job-rules/activity.ts";
import { ARCHIVED_STATE, CLOSED_STATE, type SpecGroup } from "./types.ts";
import { landingStepIndex } from "../../../../format/gerund.ts";

/** What a spec row's State cell says, decided by `specState`. Not the status
 *  file as read, which is `SpecState` in src/project/parse-spec-state.ts.
 *  created: only Create has run. idle: work has started but nothing is in
 *  flight. active: a job is queued or writing, or its execution group is
 *  unfinished. reopened: a reopened round before Analyze or Implement.
 *  archived, closed: the spec has been archived or closed. */
export type SpecState = {
  key: "created" | "idle" | "active" | "reopened" | "archived" | "closed";
  phase?: string;
};

type SpecStateFacts = Pick<SpecGroup, "state"> & { lead?: Pick<NonNullable<SpecGroup["lead"]>, "state" | "steps" | "stepIndex" | "landing"> } & Partial<Pick<SpecGroup, "done" | "reopenedRound" | "executionGroupActive">>;

export function waitingForGroup(g: Pick<SpecStateFacts, "state" | "lead" | "executionGroupActive">): boolean {
  return !!g.executionGroupActive && (!g.lead || !inFlight(g.lead)) && (g.state === "not-started" || g.state === "done");
}

export function specState(g: SpecStateFacts): SpecState {
  const done = g.done ?? [];
  if (g.lead && (g.lead.state === "queued" || writing(g.lead))) {
    const index = g.lead.landing ? landingStepIndex(g.lead.state, g.lead.stepIndex) : g.lead.stepIndex;
    return { key: "active", phase: g.lead.steps[index] ?? currentStep(g.lead) };
  }
  if (g.executionGroupActive) return { key: "active" };
  if (g.state === CLOSED_STATE) return { key: "closed" };
  if (g.state === ARCHIVED_STATE || g.state === "archived-unlanded") return { key: "archived" };
  if (g.reopenedRound && !done.includes("analyze") && !done.includes("implement")) return { key: "reopened" };
  const workStarted = done.some((step) => step !== "create") || (g.lead && currentStep(g.lead) !== "create");
  return workStarted ? { key: "idle" } : { key: "created" };
}

/** A spec's activity and a job's phase are different labels. */
export function specStateLabel(state: SpecState, lang: Language, onSpecs: boolean): string {
  if (state.key === "active") return onSpecs
    ? t(lang, "list.state.active")
    : state.phase ? gerund(lang, state.phase) : t(lang, "list.state.running");
  return t(lang, `list.state.${state.key}` as Parameters<typeof t>[1]);
}


type CountJob = Pick<Job, "project" | "specFolder" | "state" | "steps" | "stepIndex" | "landing" | "createdAt" | "startedAt" | "resetFiles">;

/** Count live targets in Created, Idle or Reopened, independent of a page filter. */
export function openSpecCount(targets: readonly SpecTarget[], jobs: readonly CountJob[], groups: readonly ExecutionGroup[]): number {
  const bySpec = new Map<string, CountJob[]>();
  for (const job of jobs) {
    const key = `${job.project}/${job.specFolder}`;
    const own = bySpec.get(key) ?? [];
    own.push(job);
    bySpec.set(key, own);
  }
  return targets.filter((target) => {
    const own = currentWorkRoundJobs(bySpec.get(`${target.project}/${target.specFolder}`) ?? []);
    const state = specState({
      state: "not-started", done: target.done, reopenedRound: target.reopenedRound,
      lead: own.find(inFlight) ?? own[0],
      executionGroupActive: !!activeGroupForSpec(groups, target.project, target.specFolder),
    }).key;
    return state === "created" || state === "idle" || state === "reopened";
  }).length;
}
