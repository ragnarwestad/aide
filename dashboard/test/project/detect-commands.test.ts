// The lockfile → test command table: which file decides, in which order
// when a project ships two, and that a project the table does not
// recognise gets nothing rather than a guess.
import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { detectTestCommand } from "../../src/project/detect-commands.ts";

const dirs: string[] = [];

afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

/** A project root holding exactly the files named, and nothing else. */
function rootWith(...files: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), "aide-detect-"));
  dirs.push(dir);
  for (const f of files) writeFileSync(join(dir, f), "");
  return dir;
}

describe("detectTestCommand reads the project's root", () => {
  // One row of the table per case: the file that decides, and the test
  // command it suggests. Written out on purpose: importing the table
  // would pass whatever it says.
  const TABLE: [file: string, toolchain: string, test: string][] = [
    ["pnpm-lock.yaml", "pnpm", "pnpm test -- --run"],
    ["package-lock.json", "npm", "npm test"],
    ["yarn.lock", "yarn", "yarn test"],
    ["gradlew", "Gradle", "./gradlew test"],
    ["pom.xml", "Maven", "mvn test"],
    ["pytest.ini", "pytest", "python -m pytest"],
    ["pyproject.toml", "pytest", "python -m pytest"],
    ["go.mod", "Go", "go test ./..."],
    ["Cargo.toml", "Cargo", "cargo test"],
  ];

  for (const [file, toolchain, cmd] of TABLE) {
    test(`${file} suggests the ${toolchain} test command, sourced to the file that decided`, () => {
      expect(detectTestCommand(rootWith(file))).toEqual({ cmd, source: file, toolchain });
    });
  }

  test("a project with no file the table knows yields nothing at all", () => {
    expect(detectTestCommand(rootWith("README.md", "Makefile"))).toBeNull();
  });

  test("an empty project yields nothing rather than throwing", () => {
    expect(detectTestCommand(rootWith())).toBeNull();
  });

  test("a root that does not exist yields nothing rather than throwing", () => {
    expect(detectTestCommand(join(tmpdir(), "aide-detect-no-such-dir"))).toBeNull();
  });

  // First match wins, in the table's own order — a repo that ships both
  // a pnpm lockfile and a package-lock is a real thing, and the page
  // must name one command, not two.
  test("the table's order decides when a project ships two of them", () => {
    const found = detectTestCommand(rootWith("package-lock.json", "pnpm-lock.yaml"));
    expect(found?.source).toBe("pnpm-lock.yaml");
  });

  test("pytest.ini wins over pyproject.toml, as the table lists it first", () => {
    const found = detectTestCommand(rootWith("pyproject.toml", "pytest.ini"));
    expect(found?.source).toBe("pytest.ini");
  });

  // ROOT only, the same rule `AGENTS.md` states for aide's own
  // detection: a lockfile in a subdirectory belongs to that
  // subdirectory's toolchain, not to the project's.
  test("a lockfile one directory down decides nothing", () => {
    const dir = rootWith();
    const sub = join(dir, "dashboard");
    require("node:fs").mkdirSync(sub);
    writeFileSync(join(sub, "pnpm-lock.yaml"), "");
    expect(detectTestCommand(dir)).toBeNull();
  });
});
