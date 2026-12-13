import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isPathInside, relInside, sameRepositoryPath } from "../../src/git/real-path.ts";

const dirs: string[] = [];
afterEach(() => { while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true }); });

test("repository identity resolves symbolic links before comparison (AC-5)", () => {
  const root = mkdtempSync(join(tmpdir(), "aide-real-path-"));
  dirs.push(root);
  const physical = join(root, "physical");
  mkdirSync(join(physical, "child"), { recursive: true });
  const linked = join(root, "linked");
  symlinkSync(physical, linked);
  expect(sameRepositoryPath(linked, physical)).toBe(true);
  expect(isPathInside(join(linked, "child"), physical)).toBe(true);
});

// Only `..` as a whole first segment climbs out of the root; a child
// whose name begins with two dots is still inside it.
test("a relative path is outside only when its first segment is ..", () => {
  expect(relInside("")).toBe(true);
  expect(relInside("..drafts")).toBe(true);
  expect(relInside("..drafts/205-x")).toBe(true);
  expect(relInside("..")).toBe(false);
  expect(relInside("../x")).toBe(false);
  expect(relInside("/elsewhere")).toBe(false);
});
