// A checkout fault one board records is that board's alone: another board
// in the same process neither shows it nor asks the checkout again, and
// stopping a board leaves the others' faults where they are.

import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { queueHarness } from "../../helpers/queue-server.ts";
import { createServerState } from "../../../src/serve/state.ts";
import type { GitRunner } from "../../../src/git/process/index.ts";

const harness = queueHarness("aide-two-boards-faults-");
afterEach(() => harness.cleanup());

const refuse: GitRunner = async () => ({ code: 128, stdout: "", stderr: "fatal: not a git repository" });

/** A board whose own checkout of `aide` is a directory git cannot answer for. */
const broken = () =>
  harness.start({
    before: (dir) => mkdirSync(join(dir, "owned", "aide", "code"), { recursive: true }),
    extra: { gitRun: refuse },
  });

const healthy = () => harness.start({});

const says = async (base: string) => (await (await fetch(`${base}/specs`)).text()).includes(`<p class="checkout-fault `);

async function saysSoon(base: string): Promise<boolean> {
  for (let i = 0; i < 100; i++) {
    if (await says(base)) return true;
    await Bun.sleep(50);
  }
  return false;
}

describe("two boards in one process", () => {
  test("the board whose checkout is broken says so and the other does not", async () => {
    const a = broken();
    const b = healthy();
    expect(await saysSoon(a.base)).toBe(true);
    expect(await says(b.base)).toBe(false);
  });

  test("stopping a healthy board leaves the broken board's fault", async () => {
    const a = healthy();
    const b = broken();
    expect(await saysSoon(b.base)).toBe(true);
    a.server.stop();
    expect(await says(b.base)).toBe(true);
  });

  test("a fault marked for a new check is asked about by the board that has it alone", () => {
    const a = createServerState();
    const b = createServerState();
    a.checkoutFaults.set("aide", "not checked yet", true);
    b.checkoutFaults.set("atlas", "git says no");
    expect(a.checkoutFaults.toRecheck()).toEqual(["aide"]);
    expect(b.checkoutFaults.toRecheck()).toEqual([]);
    a.stopped = true;
    expect(b.checkoutFaults.list().map((f) => f.project)).toEqual(["atlas"]);
  });
});
