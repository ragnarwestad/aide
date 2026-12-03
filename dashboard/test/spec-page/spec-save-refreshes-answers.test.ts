// A save that went through drops the cached answers about the spec and
// reads them again, so the row and the page show what was just written:
// git is asked about the spec's history again. A save that was refused
// wrote nothing, and leaves them as they were.

import { afterEach, describe, expect, test } from "bun:test";
import type { GitRunner } from "../../src/git/process/index.ts";
import { BRANCH_FILE_SHA, branchAwareGitRunner } from "./spec-checks-fixtures.ts";
import { FILE_SHA, NEW_TEXT, answer, createSpecSaveHarness, post, savable } from "./spec-save-fixtures.ts";

const { harness, start } = createSpecSaveHarness();
afterEach(() => harness.cleanup());

/** `run`, counting the spec-history questions (`git log --all`) it is asked. */
const countingHistory = (run: GitRunner) => {
  let asked = 0;
  const counted: GitRunner = (dir, args, timeoutMs, env) => {
    if (args[0] === "log" && args[1] === "--all") asked++;
    return run(dir, args, timeoutMs, env);
  };
  return { run: counted, asked: () => asked };
};

/** How many more history questions git was asked across one save. */
const askedAcross = async (run: GitRunner, body: Record<string, string>) => {
  const git = countingHistory(run);
  const { base } = start(git.run);
  await fetch(`${base}/`);
  const before = git.asked();
  const { status } = await answer(await post(base, body));
  return { status, more: git.asked() - before };
};

describe("a save and the spec's cached answers", () => {
  test("a save onto the default branch reads the spec's history again", async () => {
    const { status, more } = await askedAcross(savable("/host"), { text: NEW_TEXT, baseSha: FILE_SHA });
    expect(status).toBe(200);
    expect(more).toBeGreaterThan(0);
  });

  test("a status write onto the spec's open branch reads the spec's history again", async () => {
    const { run } = branchAwareGitRunner({ file: "1-description.md", open: true, branchText: NEW_TEXT });
    const { status, more } = await askedAcross(run, { text: "newer\n", baseSha: BRANCH_FILE_SHA });
    expect(status).toBe(200);
    expect(more).toBeGreaterThan(0);
  });

  test("a save refused as stale leaves the answers as they were", async () => {
    const { status, more } = await askedAcross(savable("/host"), { text: NEW_TEXT, baseSha: "0000000stale00" });
    expect(status).toBe(400);
    expect(more).toBe(0);
  });
});
