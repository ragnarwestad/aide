import data from "../../core/scripts/lib/step-endings/catalog.json" with { type: "json" };

/** A step's `terminalReason`: how one run of a step ended, as `aide-run-spec`
 *  or the board's merge reports it. Every value is listed in the catalog. */
export type StepEnding = string;
/** One ending and what the board does when a step or a merge ends with it. */
export type StepEndingRecord = Readonly<{
  name: StepEnding;
  /** May be the job's `stopReason`. A merge that ends with it holds the job
   *  `failed` (`landing-held`) with it as `stopReason`, rather than as a plain merge failure. */
  jobStop: boolean;
  /** A step run that ends with it was stopped early: the job ends `failed`
   *  (`waiting` for `provider-limit`) with it as `stopReason`, ok or not. */
  runStop: boolean;
  /** A gate turned the step away before anything was tried: not counted as an
   *  attempt, and read as Held back rather than Failed. */
  guard: boolean;
  /** The step does not count as done while its newest run ended this way,
   *  whatever the spec's own files still name. */
  leavesStepUndone: boolean;
  /** The board may give the step an automatic second attempt, handing it this
   *  attempt's reason; `retry.ts` adds checks of its own for some endings. */
  mayRetry: boolean;
}>;

const BOOLEAN_FIELDS = [
  "jobStop", "runStop", "guard", "leavesStepUndone", "mayRetry",
] as const;

function parseRecords(value: unknown): readonly StepEndingRecord[] {
  if (!value || typeof value !== "object" || !Array.isArray((value as { reasons?: unknown }).reasons))
    throw new Error("step-endings.json must contain a reasons array");
  const seen = new Set<string>();
  return (value as { reasons: unknown[] }).reasons.map((item) => {
    if (!item || typeof item !== "object") throw new Error("step-ending records must be objects");
    const record = item as Record<string, unknown>;
    if (typeof record.name !== "string" || !record.name) throw new Error("step-ending records need a name");
    if (seen.has(record.name)) throw new Error(`duplicate step ending: ${record.name}`);
    seen.add(record.name);
    for (const field of BOOLEAN_FIELDS)
      if (typeof record[field] !== "boolean") throw new Error(`${record.name}.${field} must be boolean`);
    return record as StepEndingRecord;
  });
}

export const STEP_ENDINGS = parseRecords(data);
const BY_NAME = new Map(STEP_ENDINGS.map((record) => [record.name, record]));

export const isStepEnding = (value: unknown): value is StepEnding =>
  typeof value === "string" && BY_NAME.has(value);

export function requireStepEnding(value: string): StepEndingRecord {
  const record = BY_NAME.get(value);
  if (!record) throw new Error(`unknown step ending: ${value}`);
  return record;
}

const has = (reason: string | undefined, field: keyof StepEndingRecord): boolean =>
  reason !== undefined && BY_NAME.get(reason)?.[field] === true;

export type StopReason = StepEnding;
export const isJobStop = (reason: string | undefined): reason is StopReason => has(reason, "jobStop");
export const isRunStop = (reason: string | undefined): reason is StopReason => has(reason, "runStop");
export const isGuardEnding = (reason: string | undefined): boolean => has(reason, "guard");
export const leavesStepUndone = (reason: string | undefined): boolean => has(reason, "leavesStepUndone");
export const endingMayRetry = (reason: string | undefined): boolean => has(reason, "mayRetry");

export const NOT_IMPLEMENTED_YET = requireStepEnding("not-implemented-yet").name;
export const ACCEPTANCE_CRITERIA_UNTICKED = requireStepEnding("acceptance-criteria-unticked").name;
