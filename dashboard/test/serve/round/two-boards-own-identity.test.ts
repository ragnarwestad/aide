// An ordinary board and a test board in one process each keep their own
// identity and their own test-board permissions, whichever started
// first, and a test board's round progress is its own.

import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { queueHarness } from "../../helpers/queue-server.ts";

const harness = queueHarness("aide-two-boards-identity-");
const auth = { headers: { accept: "application/json" } };
const dirs: string[] = [];

afterEach(() => {
  harness.cleanup();
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

function board(testBoardSpec: string | undefined) {
  const exits: string[] = [];
  const started = harness.start({
    extra: { ...(testBoardSpec ? { testBoardSpec } : {}), selfStopExit: () => { exits.push("exit"); } },
  });
  return { ...started, exits };
}

const press = (base: string, path: string) => fetch(`${base}${path}`, { method: "POST", ...auth });

async function expectOwnIdentity(ordinary: ReturnType<typeof board>, testBoard: ReturnType<typeof board>) {
  expect((await fetch(`${ordinary.base}/api/self-run`, auth)).status).toBe(404);
  expect((await fetch(`${testBoard.base}/api/self-run`, auth)).status).toBe(200);
  expect((await press(ordinary.base, "/api/self-stop")).status).toBe(404);
  expect((await press(testBoard.base, "/api/self-stop")).status).toBe(200);
  await Bun.sleep(150);
  expect(ordinary.exits).toEqual([]);
  expect(testBoard.exits).toEqual(["exit"]);
  const ordinaryPage = await (await fetch(`${ordinary.base}/specs`)).text();
  const testPage = await (await fetch(`${testBoard.base}/specs`)).text();
  expect(ordinaryPage).not.toContain("/api/self-stop");
  expect(testPage).toContain("/api/self-stop");
}

describe("an ordinary board and a test board in one process", () => {
  test("keep their own identity when the ordinary board started first", async () => {
    const ordinary = board(undefined);
    const testBoard = board("424-headeren-sier-hvilket-board");
    await expectOwnIdentity(ordinary, testBoard);
  });

  test("keep their own identity when the test board started first", async () => {
    const testBoard = board("424-headeren-sier-hvilket-board");
    const ordinary = board(undefined);
    await expectOwnIdentity(ordinary, testBoard);
  });
});

describe("two test boards in one process", () => {
  test("a round started on one leaves the other's progress alone", async () => {
    const fixtures = mkdtempSync(join(tmpdir(), "aide-two-boards-fixtures-"));
    dirs.push(fixtures);
    const start = () => harness.start({ extra: { testBoardSpec: "aide-wt-run", roundFixturesDir: fixtures } });
    const a = start();
    const b = start();
    const stage = async (base: string) => ((await (await fetch(`${base}/api/self-run`, auth)).json()) as { stage: string }).stage;

    expect((await press(a.base, "/api/self-run")).status).toBe(200);
    expect(await stage(a.base)).not.toBe("idle");
    expect(await stage(b.base)).toBe("idle");

    // The round on `a` ends on its own before the boards are stopped.
    for (let i = 0; i < 100 && !["done", "failed"].includes(await stage(a.base)); i++) await Bun.sleep(50);
    expect(await stage(b.base)).toBe("idle");
  });
});
