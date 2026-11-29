// A provider's usage-limit hold: one machine, one instance per provider,
// read off the provider's jobs each tick.

import { expect, test } from "bun:test";
import { holdState, nextHoldState } from "../../../src/queue/usage-limit/machine.ts";

test("a provider's state is read off its hold: none, a probe out, or a wait with or without a reset time", () => {
  expect(holdState(undefined)).toBe("free");
  expect(holdState({ probe: {}, known: true })).toBe("probing");
  expect(holdState({ known: true })).toBe("held-known");
  expect(holdState({ known: false })).toBe("held-unknown");
});

test("at the reset time a known reset frees the provider, and an unknown one sends a probe ahead", () => {
  expect(nextHoldState("held-known", { type: "RESET_DUE" })).toBe("free");
  expect(nextHoldState("held-unknown", { type: "RESET_DUE" })).toBe("probing");
});

test("a step that completed after the stops frees a held provider, and a probe out is ended only by its own outcome", () => {
  expect(nextHoldState("held-unknown", { type: "RELEASED" })).toBe("free");
  expect(nextHoldState("probing", { type: "RELEASED" })).toBe("probing");
  expect(nextHoldState("probing", { type: "RESET_DUE" })).toBe("probing");
});
