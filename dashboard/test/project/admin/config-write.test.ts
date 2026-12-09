import { dashboardSettingsFile } from "../../../src/git/dashboard-checkout/index.ts";
import { tmpdir } from "node:os";
// Writing .aide/config: what a save accepts, what it refuses, and what
// it leaves alone.

import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { addProject, WORKTREE_LINK_DENYLIST } from "../../../src/project/project-admin";
import { configValue, resolveWorktreeLinks } from "../../../src/project/discover";
import { cloningGit } from "../../helpers/fake-git.ts";

const dirs: string[] = [];
const root = (): string => {
  const d = mkdtempSync(join(tmpdir(), "aide-project-admin-"));
  dirs.push(d);
  return d;
};

afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});


// --- Whether a run can actually start there -------------------------
//
// A project can be on the allowlist, with its checkout where the form
// said and a minimal manifest written, and still have every run refused
// before it starts: the checkout stands on a feature branch whose
// upstream is gone, no specs root is named, or no worktree links are
// configured, so the project's own test command would fail for a reason
// that has nothing to do with the change. An untracked `.aide/` is not a
// refusal, for the runner or for this preflight.
//
// So adding a project answers both things: registration completed, AND
// whether `aide-run-spec` would start. The rules mirrored here are the
// runner's own, read-only: nothing below switches a branch, commits a
// file or creates a directory.

// Both fields land in the same personal file, and neither
// may take the other — or a hand-written key, or a comment — with it.
describe("writing .aide/config", () => {

  test("both fields at once, over a config that already has comments and other keys", async () => {
    const projectsRoot = root();
    const base = root();
    const dir = join(projectsRoot, "both");
    const result = await addProject(
      cloningGit({}, { ".aide/config": "# personal — kept out of git\nAIDE_INSTALL_CMD=./install.sh\n" }).run,
      projectsRoot,
      {
      name: "both",
      gitUrl: "git@example.com:me/both.git",
      codeLanding: "merge",
      specsPath: "/repos/aide-specs/both",
      worktreeLinks: ".venv",
      },
      base,
    );
    expect(result.ok).toBe(true);
    const settingsFile = dashboardSettingsFile(base, "both");
    const text = readFileSync(join(dir, ".aide", "config"), "utf-8");
    expect(text).toContain("# personal — kept out of git");
    expect(configValue(dir, "AIDE_INSTALL_CMD")).toBe("./install.sh");
    expect(configValue(dir, "AIDE_SPECS_PATH")).toBe("/repos/aide-specs/both");
    expect(resolveWorktreeLinks(dir, settingsFile).source).toBe("project.yaml");
    // Once each: two lines for one key is a file whose meaning depends
    // on which reader you ask.
    expect(text.match(/^AIDE_SPECS_PATH=/gm)!.length).toBe(1);
    expect(
      readFileSync(settingsFile, "utf-8").match(/^worktreeLinks:/gm)!.length,
    ).toBe(1);
  });

  test("an unusable worktree-links value is refused before it is written", async () => {
    const projectsRoot = root();
    const dir = join(projectsRoot, "refused");
    const result = await addProject(cloningGit().run, projectsRoot, {
      name: "refused",
      gitUrl: "git@example.com:me/refused.git",
      codeLanding: "merge",
      worktreeLinks: "/etc",
    });
    expect(result.ok).toBe(false);
    const step = result.steps.find((s) => s.step === "worktreeLinks")!;
    expect(step.ok).toBe(false);
    expect(step.error).toContain("/etc");
    expect(existsSync(join(dir, ".aide", "config"))).toBe(false);
  });

});

describe("the denied worktree-link names", () => {
  test("are the list in the one file the runner reads too (AC-1)", () => {
    const file = join(import.meta.dir, "../../../../core/scripts/lib/worktree-link-denylist.json");
    const { deniedLinkNames } = JSON.parse(readFileSync(file, "utf8")) as { deniedLinkNames: string[] };
    expect([...WORKTREE_LINK_DENYLIST]).toEqual(deniedLinkNames);
  });
});
