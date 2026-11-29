// The queue editor's lease: opened, renewed, and given up by Save, Cancel or time.

import { expect, test } from "bun:test";
import { nextLeaseState } from "../../../src/queue/waiting/lease-machine.ts";

test("opening takes the lease; renewing keeps it; release or the time limit frees it", () => {
  expect(nextLeaseState("free", { type: "OPEN" })).toBe("leased");
  expect(nextLeaseState("leased", { type: "RENEW" })).toBe("leased");
  expect(nextLeaseState("leased", { type: "RELEASE" })).toBe("free");
  expect(nextLeaseState("leased", { type: "EXPIRE" })).toBe("free");
});

test("a free lease cannot be renewed or expire", () => {
  expect(nextLeaseState("free", { type: "RENEW" })).toBe("free");
  expect(nextLeaseState("free", { type: "EXPIRE" })).toBe("free");
});
