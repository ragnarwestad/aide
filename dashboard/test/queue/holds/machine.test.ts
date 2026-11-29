// Why a queued job does not start: held with a sentence, held quietly, or free.

import { expect, test } from "bun:test";
import { heldState, nextHoldState } from "../../../src/queue/holds/machine.ts";

test("each pass's hold decides the job's state, whatever it was", () => {
  expect(nextHoldState("free", { type: "HOLD" })).toBe("held");
  expect(nextHoldState("held", { type: "WAIT" })).toBe("held-quietly");
  expect(nextHoldState("held", { type: "FREE" })).toBe("free");
});

test("a job is read as held when it carries a held-back sentence", () => {
  expect(heldState({ errorReason: "held-back" })).toBe("held");
  expect(heldState({ errorReason: "conflict" })).toBe("free");
});
