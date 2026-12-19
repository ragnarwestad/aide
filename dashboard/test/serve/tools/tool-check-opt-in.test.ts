// Whether a server asks the AI tools anything at all: only when it was
// asked to, by `checkToolsOnStart`. A test that starts a server and never
// mentions the tools must not be able to start them — a default of "on"
// had every served fixture in the suite spawn four real CLIs.
//
// What is watched is the one door every check goes through, the process
// launcher the checks are handed, so a check added anywhere on the way
// is seen whatever the code around it looks like.

import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKABLE_TOOLS } from "../../../src/serve/tool-check.ts";
import { parseArgs } from "../../../src/serve/serve-helpers";
import { serverOptionsFor } from "../../../src/serve/cli.ts";
import type { ServerOptions } from "../../../src/serve/serve.ts";
import { WAITING_RUNNER } from "../../helpers/waiting-runner.ts";
import { JOB, setupQueueRoutesHarness } from "../../queue-routes/fixtures.ts";

const { harness, start } = setupQueueRoutesHarness("aide-tool-check-opt-in-");
const ownDirs: string[] = [];
afterEach(() => {
  harness.cleanup();
  while (ownDirs.length) rmSync(ownDirs.pop()!, { recursive: true, force: true });
});

/** A launcher that starts nothing: it writes down what it was asked to
 *  run and fails, so no check is recorded and the check before a job
 *  has no fresh answer to skip over. */
function recordingLauncher() {
  const asked: string[][] = [];
  const run = async (argv: string[]): Promise<never> => {
    asked.push(argv);
    throw new Error("no process is started in this test");
  };
  return { asked, run: run as unknown as NonNullable<ServerOptions["toolCheckRun"]> };
}

/** The preflight runs asked about one tool. */
const preflightsFor = (asked: string[][], tool: string): number =>
  asked.filter((argv) => argv[0]?.endsWith("aide-preflight") && argv.includes(tool)).length;

async function until(check: () => boolean, budgetMs = 5000): Promise<boolean> {
  const deadline = Date.now() + budgetMs;
  while (Date.now() < deadline) {
    if (check()) return true;
    await new Promise((r) => setTimeout(r, 25));
  }
  return check();
}

const settle = (ms = 300) => new Promise((r) => setTimeout(r, ms));

/** A server with a runner, so a queued job is ticked and would be checked for. */
function serve(launcher: ReturnType<typeof recordingLauncher>, extra: Partial<ServerOptions> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "aide-tool-check-opt-in-jobs-"));
  ownDirs.push(dir);
  return start({
    toolCheckRun: launcher.run,
    queueRunnerBin: WAITING_RUNNER,
    queueResultDir: join(dir, "jobs"),
    // Nothing reads a provider's usage with a real tool here either.
    usageProbe: async () => {
      throw new Error("no usage is read in this test");
    },
    ...extra,
  });
}

const enqueue = (base: string): Promise<Response> =>
  fetch(`${base}/api/queue`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(JOB),
  });

describe("a server not asked to check the tools", () => {
  test("checks nothing when it starts, nor before a job", async () => {
    const launcher = recordingLauncher();
    const { base } = serve(launcher);
    await settle();
    expect(launcher.asked).toEqual([]);

    expect((await enqueue(base)).status).toBe(200);
    await settle();
    expect(launcher.asked).toEqual([]);
  });
});

describe("a server asked to check the tools", () => {
  test("checks every tool when it starts, and the job's tool again before the job", async () => {
    const launcher = recordingLauncher();
    const { base } = serve(launcher, { checkToolsOnStart: true });
    expect(await until(() => CHECKABLE_TOOLS.every((tool) => preflightsFor(launcher.asked, tool) === 1))).toBe(true);

    expect((await enqueue(base)).status).toBe(200);
    expect(await until(() => preflightsFor(launcher.asked, "claude") === 2)).toBe(true);
  });
});

describe("the serving command line", () => {
  test("starts its server asked to check the tools", () => {
    const parsed = parseArgs(["--port", "0"]);
    const options = serverOptionsFor(parsed);
    expect(options.checkToolsOnStart).toBe(true);
    expect(options.port).toBe(parsed.port);
  });
});
