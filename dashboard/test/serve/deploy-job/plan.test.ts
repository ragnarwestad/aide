import { describe, expect, test } from "bun:test";
import { markOf, stepMarkLine } from "../../../src/queue/parse-stream/step-marks.ts";
import { DEPLOY_STEPS, deployPlan, markDeployStep } from "../../../src/serve/deploy-job/plan.ts";

/** The line `markDeployStep` writes for `step`, as the run log holds it. */
function lineFor(step: (typeof DEPLOY_STEPS)[number]): string {
  let line = "";
  markDeployStep({ mark: (place, title, ending) => { line = stepMarkLine(place, title, ending); } }, step, "done");
  return line;
}

describe("a deploy step's mark and its planned line", () => {
  test("every step's mark reads back to the key of the same planned step, in its English label", () => {
    const plan = deployPlan("en");
    expect(plan.length).toBe(DEPLOY_STEPS.length);
    DEPLOY_STEPS.forEach((step, i) => {
      const line = lineFor(step);
      expect(markOf(line)?.key).toBe(plan[i]!.key);
      expect(line).toContain(`: ${plan[i]!.label} — `);
    });
  });

  test("the plan is in the reader's language and the mark stays English", () => {
    const nb = deployPlan("nb");
    expect(nb.map((s) => s.key)).toEqual(deployPlan("en").map((s) => s.key));
    expect(nb.map((s) => s.label)).not.toEqual(deployPlan("en").map((s) => s.label));
    expect(lineFor("restart")).toContain(deployPlan("en")[2]!.label);
  });
});
