import { WORKFLOW_STEPS } from "../steps.ts";

/** The steps a model, a provider and a time limit can be set for, in the
 *  order a save lists them. The Settings page, the project's models card and
 *  the saves behind them all read this list; a page's grouping of rows never
 *  decides what a save accepts. */
export const CONFIGURABLE_STEPS = [
  "create", "analyze", "implement", "archive", "close", "reopen", "schedule",
] as const;

/** Steps the queue can run that have nothing to set. `explore` has no button,
 *  no row action and no place in Schedule; `deploy`, `land` and `cleanup` are
 *  run by the server itself, with no model and no time limit. */
export const NOT_CONFIGURABLE_STEPS = ["explore", "deploy", "land", "cleanup"] as const;

/** The names in `steps` that no decision covers, and the decided names that
 *  are not in `steps`: what has to be put in one of the two lists above. */
export function stepsWithoutDecision(steps: readonly string[]): string[] {
  const decided: readonly string[] = [...CONFIGURABLE_STEPS, ...NOT_CONFIGURABLE_STEPS];
  return [
    ...steps.filter((step) => !decided.includes(step)),
    ...decided.filter((step) => !steps.includes(step)),
  ];
}

const undecided = stepsWithoutDecision(WORKFLOW_STEPS);
if (undecided.length > 0) {
  throw new Error(
    `configurable-steps.ts must decide every workflow step: ${JSON.stringify(undecided)} ` +
      `is in the workflow or in the decisions, but not in both`,
  );
}
