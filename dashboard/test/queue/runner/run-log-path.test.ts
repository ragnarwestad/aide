// The step's own run log: the file the runner's stderr goes to, named from
// its transcript so the write side (the spawn) and the read side (the job
// page) cannot disagree.

import { closeSync, mkdtempSync, readFileSync, writeFileSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { openRunLog, runLogPath, screenshotsDir } from "../../../src/queue/runner/run-log-path.ts";

describe("runLogPath", () => {
  test("is the run log beside the transcript, and two steps of one job give two paths", () => {
    expect(runLogPath("/jobs/job-1.implement.stream.jsonl")).toBe("/jobs/job-1.implement.run.log");
    expect(runLogPath("/jobs/job-1.analyze.stream.jsonl")).not.toBe(runLogPath("/jobs/job-1.implement.stream.jsonl"));
  });
});

describe("openRunLog", () => {
  test("empties a file that already held text before the spawn writes into it", async () => {
    const stream = join(mkdtempSync(join(tmpdir(), "run-log-")), "job-1.implement.stream.jsonl");
    writeFileSync(runLogPath(stream), "an earlier attempt, and a long one\n");
    const fd = openRunLog(stream);
    expect(readFileSync(runLogPath(stream), "utf-8")).toBe("");
    writeSync(fd, "short\n");
    closeSync(fd);
    expect(readFileSync(runLogPath(stream), "utf-8")).toBe("short\n");
  });

  test("starts with the lines it is handed, and what the spawn writes follows them", () => {
    const stream = join(mkdtempSync(join(tmpdir(), "run-log-")), "job-1.implement.stream.jsonl");
    const fd = openRunLog(stream, ["noted at setup"]);
    writeSync(fd, "from the runner\n");
    closeSync(fd);
    expect(readFileSync(runLogPath(stream), "utf-8")).toBe("noted at setup\nfrom the runner\n");
  });
});

describe("screenshotsDir", () => {
  test("is the folder beside the transcript, and two steps of one job give two folders", () => {
    expect(screenshotsDir("/jobs/job-1.implement.stream.jsonl")).toBe("/jobs/job-1.implement.screenshots");
    expect(screenshotsDir("/jobs/job-1.analyze.stream.jsonl")).not.toBe(screenshotsDir("/jobs/job-1.implement.stream.jsonl"));
  });

  test("names the folder the runner keeps: the bash side gives the same folder for the same stream file", () => {
    for (const stream of ["/jobs/job-1.implement.stream.jsonl", "/tmp/a b/job-2.implement.stream.jsonl"]) {
      expect(bashScreenshotsDir({ stream_file: stream })).toBe(screenshotsDir(stream));
    }
  });

  test("on the bash side, a run with no stream file keeps its pictures in its work folder", () => {
    expect(bashScreenshotsDir({ stream_file: "", work_dir: "/work/run-1" })).toBe("/work/run-1/screenshots");
  });
});

const SCREENSHOTS_SH = join(import.meta.dir, "../../../../core/scripts/lib/run-spec/turn/screenshots.sh");

/** `screenshots_dir` from the runner's own script, with the variables it reads set. */
function bashScreenshotsDir(vars: Record<string, string>): string {
  const run = Bun.spawnSync(["bash", "-c", 'source "$1"; screenshots_dir', "bash", SCREENSHOTS_SH], {
    env: { PATH: process.env.PATH ?? "/usr/bin:/bin", ...vars },
  });
  expect(run.exitCode).toBe(0);
  return run.stdout.toString();
}
