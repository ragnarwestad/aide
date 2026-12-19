// The selections the code-health checks read: which files they see, and
// which line limit each one is held to.
import { afterAll, describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { filesPerFolder, sourceFilesIn, tsFilesUnder } from "./source-files.ts";

const roots: string[] = [];
afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

function tree(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "source-files-"));
  roots.push(root);
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(join(root, dirname(rel)), { recursive: true });
    writeFileSync(join(root, rel), content);
  }
  return root;
}

function lines(n: number, first = "x"): string {
  return [first, ...Array.from({ length: n - 1 }, () => "x")].join("\n") + "\n";
}

describe("tsFilesUnder", () => {
  test("returns every .ts file at any depth exactly once, and nothing else", () => {
    const root = tree({
      "top.ts": "",
      "a/one.ts": "",
      "a/b/c/deep.ts": "",
      "a/style.css": "",
      "a/notes.md": "",
      "a/b/script.sh": "",
      "a/b/types.d.tsx": "",
    });
    const found = tsFilesUnder(root).map((file) => file.slice(root.length + 1)).sort();
    expect(found).toEqual(["a/b/c/deep.ts", "a/one.ts", "top.ts"]);
  });
});

describe("sourceFilesIn", () => {
  const root = tree({
    ".gitignore": "ignored/\n",
    "deploy/big.sh": lines(501),
    "deploy/small.ts": lines(10),
    "scripts/tool": lines(501, "#!/usr/bin/env bash"),
    "scripts/notes": lines(900, "plain text"),
    "scripts/helper.py": lines(20),
    "src/app.mjs": lines(5),
    "src/app.js": lines(5),
    "src/style.css": lines(5),
    "test/round/run": lines(600, "#!/bin/bash"),
    "test/long.test.ts": lines(801),
    "README.md": lines(900),
    "data.json": lines(900),
    "ignored/huge.sh": lines(900),
  });
  execFileSync("git", ["-c", "init.defaultBranch=main", "init", "-q", root]);
  execFileSync("git", ["-C", root, "add", "deploy", "scripts/tool", "README.md"]);

  test("sees source by suffix and by shebang, tracked or not, and leaves out ignored and non-source files", () => {
    expect(sourceFilesIn(root).map((f) => f.rel)).toEqual([
      "deploy/big.sh",
      "deploy/small.ts",
      "scripts/helper.py",
      "scripts/tool",
      "src/app.js",
      "src/app.mjs",
      "src/style.css",
      "test/long.test.ts",
      "test/round/run",
    ]);
  });

  test("holds a file under test/ to 800 lines and every other file to 500", () => {
    const over = sourceFilesIn(root).filter((f) => f.lines > f.limit).map((f) => f.rel);
    expect(over).toEqual(["deploy/big.sh", "scripts/tool", "test/long.test.ts"]);
  });

  test("counts the source files directly inside each folder", () => {
    expect(Object.fromEntries(filesPerFolder(sourceFilesIn(root)))).toEqual({
      deploy: 2, scripts: 2, src: 3, test: 1, "test/round": 1,
    });
  });
});
