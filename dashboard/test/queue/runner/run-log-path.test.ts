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

  test("names the folder the runner keeps: the bash side derives the same suffix from the stream file", () => {
    const bash = readFileSync(join(import.meta.dir, "../../../../core/scripts/lib/run-spec/turn/screenshots.sh"), "utf-8");
    expect(bash).toContain('${stream_file%.stream.jsonl}.screenshots');
  });
});
