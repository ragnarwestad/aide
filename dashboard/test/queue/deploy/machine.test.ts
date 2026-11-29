// A Deploy's stage moves only through its machine, and a run an earlier
// version fired is still read as fired.

import { expect, test } from "bun:test";
import { deployStageOf, nextDeployStage, type DeployEvent } from "../../../src/queue/deploy/machine.ts";

const through = (events: DeployEvent["type"][]) =>
  events.reduce<ReturnType<typeof nextDeployStage>>((stage, type) => nextDeployStage(stage, { type }), undefined);

test("a deploy fetches, waits, installs, restarts and is checked by the process after it", () => {
  expect(through(["FETCH", "WAIT", "FETCH", "INSTALL", "RESTART_WAIT", "FIRED", "CHECK"])).toBe("checking");
  expect(through(["FETCH", "INSTALL", "RESTART_WAIT", "FIRED", "CHECK", "REFIRED"])).toBe("fired-again");
});

test("a merge landing during the restart wait fetches again before the restart fires", () => {
  expect(through(["FETCH", "INSTALL", "RESTART_WAIT", "FETCH", "INSTALL", "RESTART_WAIT", "FIRED"])).toBe("fired");
});

test("the restart fires only after the install, and nothing moves a run that ended", () => {
  expect(through(["FETCH", "FIRED"])).toBe("fetching");
  expect(through(["FETCH", "INSTALL", "END", "FETCH"])).toBe("ended");
});

test("a run an earlier version fired, with no stage recorded, reads fired, and twice fired after a second restart", () => {
  expect(deployStageOf({ restartedAt: "2026-11-29T20:00:00.000Z" })).toBe("fired");
  expect(deployStageOf({ restartedAt: "2026-11-29T20:00:00.000Z", restartAttempts: 2 })).toBe("fired-again");
  expect(deployStageOf({})).toBeUndefined();
});
