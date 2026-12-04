// The landing's suite takes every core it is given, and the board serving
// the pages runs on the same machine: the suite runs at a lower priority,
// so the pages are answered first.

import { describe, expect, test } from "bun:test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { getPriority } from "node:os";
import { join } from "node:path";
import { runProjectSuiteBeforePush } from "../../../../src/serve/land-branch/test-gate.ts";
import { gateTemps, git, commitAll } from "./gate-fixtures.ts";

const SCRIPTS = join(import.meta.dir, "../../../../../core/scripts");

const { temp } = gateTemps();

describe("the landing's test run", () => {
  test("runs at a lower priority than the board", async () => {
    const root = temp("aide-gate-priority-");
    const seen = join(root, "nice.txt");
    mkdirSync(join(root, ".aide"));
    writeFileSync(join(root, ".aide", "project.yaml"), `name: demo\nAIDE_TEST_CMD: ps -o nice= -p $$ > "${seen}"\n`);
    writeFileSync(join(root, "app.py"), "print(0)\n");
    commitAll(root, "first");
    git(root, "switch", "-q", "-c", "aide/1-x");
    writeFileSync(join(root, "app.py"), "print(1)\n");
    git(root, "commit", "-qam", "the spec's change");

    const bin = temp("aide-gate-priority-bin-");
    process.env.AIDE_RESOLVE_TEST_CMD_BIN = join(SCRIPTS, "aide-resolve-test-cmd");
    process.env.AIDE_RECORD_TEST_RUN_BIN = join(SCRIPTS, "aide-record-test-run");
    process.env.AIDE_TEST_GATE_LOG = join(bin, "gate.log");

    const verdict = await runProjectSuiteBeforePush(root, { project: "demo", specFolder: "1-x" }, "aide/1-x", { button: "Archive" });
    expect(verdict.ok).toBe(true);
    expect(Number(readFileSync(seen, "utf-8").trim())).toBe(Math.min(20, getPriority() + 10));
  });
});
