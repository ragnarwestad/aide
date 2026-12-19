// The dashboard's own files, walked the same way by every check that
// reads the code itself.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

export function tsFilesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return tsFilesUnder(full);
    return name.endsWith(".ts") ? [full] : [];
  });
}

/** The size limits of AGENTS.md, "Code health". */
export const SOURCE_LINE_LIMIT = 500;
export const TEST_LINE_LIMIT = 800;
export const FOLDER_FILE_LIMIT = 15;

// The same definition of source as core's test_code_health.py, which
// checks everything outside dashboard/.
const SOURCE_SUFFIXES = [".sh", ".py", ".ts", ".js", ".mjs", ".css"];
const SHEBANG = /^#!.*(bash|python|\/sh)/;

/** A file the size limits apply to: `rel` is its path from the scanned
 *  root, `limit` its line limit — a test file's under `test/`, a source
 *  file's anywhere else. */
export interface SourceFile {
  rel: string;
  lines: number;
  limit: number;
}

export function lineCount(file: string): number {
  // Matches `wc -l`: counts newline characters, not array elements — a
  // file ending in a trailing newline must not count one line too many.
  return readFileSync(file, "utf-8").replace(/\n$/, "").split("\n").length;
}

/** Source by suffix, or a file with no suffix whose first line is a
 *  bash, python or sh shebang. */
export function isSource(file: string): boolean {
  const name = file.slice(file.lastIndexOf("/") + 1);
  if (SOURCE_SUFFIXES.some((suffix) => name.endsWith(suffix))) return true;
  if (name.includes(".")) return false;
  const firstLine = readFileSync(file, "utf-8").split("\n", 1)[0] ?? "";
  return SHEBANG.test(firstLine);
}

/** Every file under `root` that git does not ignore, committed or not,
 *  and that is source, sorted by path. A new file counts before it is
 *  committed, since a step's tests run before its work is. */
export function sourceFilesIn(root: string): SourceFile[] {
  const out = execFileSync(
    "git",
    ["-c", "core.quotepath=false", "-C", root, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "."],
    { encoding: "utf-8" },
  );
  const rels = [...new Set(out.split("\0").filter(Boolean))].sort();
  return rels
    .filter((rel) => {
      const file = join(root, rel);
      return statSync(file, { throwIfNoEntry: false })?.isFile() && isSource(file);
    })
    .map((rel) => ({
      rel,
      lines: lineCount(join(root, rel)),
      limit: rel.startsWith("test/") ? TEST_LINE_LIMIT : SOURCE_LINE_LIMIT,
    }));
}

/** How many source files sit directly in each folder, keyed by the
 *  folder's path from the scanned root (`.` for the root itself). */
export function filesPerFolder(files: SourceFile[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { rel } of files) {
    const folder = dirname(rel);
    counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }
  return counts;
}
