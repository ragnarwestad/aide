// What Deploy runs on the serving host, run here against a fixture: the
// install step repairs the launchd job's arguments, and when it cannot,
// the warning it logs is the one the board's banner shows. The script is
// copied with the files it reads into a scratch tree whose tool list is
// empty, so no real installer runs and nothing outside the tree changes.
import { afterAll, describe, expect, test } from "bun:test";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderPlist } from "../../deploy/render-plist.ts";
import { defaultInstallLog, headerNotices } from "../../src/render/ui/header-notices.ts";

const DEPLOY = join(import.meta.dir, "..", "..", "deploy");
const BUDDY = "/usr/libexec/PlistBuddy";

const scratch = mkdtempSync(join(tmpdir(), "aide-install-after-merge-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let trees = 0;

/** A repo root holding the install step, the plist repair and the files
 *  they read, with a tool list that installs nothing. */
function fixture(plist: string): { root: string; home: string; plistPath: string } {
  const root = join(scratch, `tree-${++trees}`);
  mkdirSync(join(root, "dashboard", "deploy"), { recursive: true });
  for (const f of ["install-after-merge.sh", "repair-serve-plist.sh", "serve-args.json", "service.json"]) {
    copyFileSync(join(DEPLOY, f), join(root, "dashboard", "deploy", f));
  }
  mkdirSync(join(root, "core", "scripts", "lib", "ai-tools"), { recursive: true });
  writeFileSync(join(root, "core", "scripts", "lib", "ai-tools", "read.sh"), "ai_tool_ids() { :; }\n");
  const home = join(root, "home");
  mkdirSync(home);
  const plistPath = join(root, "serve.plist");
  writeFileSync(plistPath, plist);
  return { root, home, plistPath };
}

function install(tree: { root: string; home: string; plistPath: string }, env: Record<string, string> = {}): void {
  const res = Bun.spawnSync(["bash", join(tree.root, "dashboard", "deploy", "install-after-merge.sh")], {
    env: { HOME: tree.home, PATH: "/usr/bin:/bin", AIDE_DASH_PLIST: tree.plistPath, ...env },
  });
  expect(res.exitCode).toBe(0);
}

/** The banner as the board draws it, reading the log from where it
 *  reads it by default, or from AIDE_INSTALL_LOG when given. */
function bannerFor(home: string, log?: string): string {
  const saved = { HOME: process.env.HOME, AIDE_INSTALL_LOG: process.env.AIDE_INSTALL_LOG };
  process.env.HOME = home;
  if (log === undefined) delete process.env.AIDE_INSTALL_LOG;
  else process.env.AIDE_INSTALL_LOG = log;
  try {
    return headerNotices("en");
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

const NOT_A_PLIST = "not a plist\n";
const serveJob = (serveArgv: string[]) =>
  renderPlist({ label: "L", bunPath: "/b/bun", script: "/s/serve.ts", workingDirectory: "/w", logPath: "/l", serveArgv });

describe.skipIf(!existsSync(BUDDY))("the install step repairs the serve job", () => {
  test("an option the code no longer accepts is dropped from the job, and no warning is shown", () => {
    const tree = fixture(serveJob(["serve", "--root", "/x/root", "--token-file", "/x/token", "--port", "8788"]));
    install(tree);

    const args = Bun.spawnSync([BUDDY, "-c", "Print :ProgramArguments", tree.plistPath]).stdout.toString();
    expect(args).not.toContain("--token-file");
    expect(args).toContain("--port");
    expect(bannerFor(tree.home)).not.toContain("install-warning");
  });
});

describe("a repair that fails reaches the banner", () => {
  test("in the log the board reads by default on this platform", () => {
    const tree = fixture(NOT_A_PLIST);
    install(tree);

    expect(existsSync(defaultInstallLog(tree.home, process.platform))).toBe(true);
    expect(bannerFor(tree.home)).toContain("install-warning");
  });

  test("in the log the board reads by default off macOS", () => {
    const tree = fixture(NOT_A_PLIST);
    install(tree, { "BASH_FUNC_uname%%": "() { echo Linux; }" });

    expect(existsSync(defaultInstallLog(tree.home, "linux"))).toBe(true);
  });

  test("in the log AIDE_INSTALL_LOG names, for both the script and the board", () => {
    const tree = fixture(NOT_A_PLIST);
    const log = join(tree.root, "elsewhere", "install.log");
    install(tree, { AIDE_INSTALL_LOG: log });

    expect(bannerFor(tree.home, log)).toContain("install-warning");
  });
});
