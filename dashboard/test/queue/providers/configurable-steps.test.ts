import { describe, expect, test } from "bun:test";
import {
  CONFIGURABLE_STEPS, NOT_CONFIGURABLE_STEPS, stepsWithoutDecision,
} from "../../../src/queue/providers/configurable-steps.ts";
import { WORKFLOW_STEPS } from "../../../src/queue/steps.ts";
import { OTHER_STEPS, SPEC_STEPS } from "../../../src/render";

describe("which workflow steps take a model and a timeout", () => {
  test("the configurable steps are the ones a save has always accepted, in saved order", () => {
    expect([...CONFIGURABLE_STEPS]).toEqual([
      "create", "analyze", "implement", "archive", "close", "reopen", "schedule",
    ]);
  });

  test("every workflow step is decided, and none is decided both ways", () => {
    expect(stepsWithoutDecision(WORKFLOW_STEPS)).toEqual([]);
    const both = CONFIGURABLE_STEPS.filter((step) => (NOT_CONFIGURABLE_STEPS as readonly string[]).includes(step));
    expect(both).toEqual([]);
  });

  test("a step added to the workflow without a decision is reported", () => {
    expect(stepsWithoutDecision([...WORKFLOW_STEPS, "brand-new"])).toEqual(["brand-new"]);
  });

  test("a decision naming a step that does not exist is reported", () => {
    expect(stepsWithoutDecision(WORKFLOW_STEPS.filter((step) => step !== "explore"))).toEqual(["explore"]);
  });

  test("the Settings page groups hold exactly the configurable steps", () => {
    const grouped = [...SPEC_STEPS, ...OTHER_STEPS].sort();
    expect(grouped).toEqual([...CONFIGURABLE_STEPS].sort());
  });
});
