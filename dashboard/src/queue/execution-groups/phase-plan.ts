import { groupMemberSteps } from "./actions.ts";

/** The group phase plan: for each member, by folder, the member phases
 *  (Analyze, Implement) a Start runs; an empty list skips that member.
 *  A fresh Start consumes the current choices; completed history is never a rerun request. */
export function groupStartPlan(
  members: readonly { specFolder: string; done?: readonly string[] }[],
  pending: Record<string, readonly string[]>,
  chosen: Record<string, string[]>,
): Record<string, string[]> {
  return Object.fromEntries(members.map(({ specFolder, done = [] }) => [specFolder,
    chosen[specFolder] !== undefined ? ["analyze", "implement"].filter((step) => chosen[specFolder]!.includes(step))
      : done.includes("implement") ? [] : groupMemberSteps(pending[specFolder]?.filter((step) => !done.includes(step)), done),
  ]));
}

/** The member phases the reader ticked for Start, by member folder, as the
 *  request sends them; refuses any step but Analyze and Implement. */
export function readGroupPhaseChoices(value: unknown): Record<string, string[]> {
  const raw = typeof value === "string" ? JSON.parse(value) as unknown : value;
  if (raw === undefined) return {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.values(raw).some((steps) =>
    !Array.isArray(steps) || steps.some((step) => step !== "analyze" && step !== "implement"))) throw new Error("invalid member steps");
  return raw as Record<string, string[]>;
}
