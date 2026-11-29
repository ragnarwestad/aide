// The test command a project's root suggests when its settings name none:
// what the project's page shows on the Test command row, and what Add
// offers for a project it has just read. A suggestion only — the
// command a run executes is the configured one (`resolveTestCmd`,
// `project/discover/config.ts`), and nothing here is ever executed.
//
// Two rules, and both matter:
//
//  - First match wins, in the table's own order. A repo shipping both
//    a pnpm lockfile and a package-lock is a real thing, and the page
//    has to name one command rather than two.
//  - The ROOT only. A lockfile one directory down belongs to that
//    directory's toolchain — the same rule `AGENTS.md` states
//    for aide itself, whose root is pytest while `dashboard/` is bun.
//
// For a JS/TS project the exact script names live in `package.json`,
// which nothing here reads, so the page hedges the row.

import { existsSync } from "node:fs";
import { join } from "node:path";

export interface DetectedCommand {
  /** The command itself, as the table writes it. */
  cmd: string;
  /** The file in the project root that decided it — what the page
   *  shows when it says where a value came from. */
  source: string;
  /** What the file says the project is built with. */
  toolchain: string;
}

/** Each root file the suggestion is read from, in the order it is tried. */
const TABLE: { file: string; toolchain: string; test: string }[] = [
  { file: "pnpm-lock.yaml", toolchain: "pnpm", test: "pnpm test -- --run" },
  { file: "package-lock.json", toolchain: "npm", test: "npm test" },
  { file: "yarn.lock", toolchain: "yarn", test: "yarn test" },
  { file: "gradlew", toolchain: "Gradle", test: "./gradlew test" },
  { file: "pom.xml", toolchain: "Maven", test: "mvn test" },
  { file: "pytest.ini", toolchain: "pytest", test: "python -m pytest" },
  { file: "pyproject.toml", toolchain: "pytest", test: "python -m pytest" },
  { file: "go.mod", toolchain: "Go", test: "go test ./..." },
  { file: "Cargo.toml", toolchain: "Cargo", test: "cargo test" },
];

/** The test command the files of a project's root suggest, if any.
 *  `has` says whether a file is in the root, so the same table answers
 *  for a directory on disk and for a list of names read off a remote. A
 *  project the table does not recognise gets none — "not set" is the
 *  honest thing to show, and a guess would be worse than silence on a
 *  page whose whole point is saying where a value came from. */
export function detectTestCommandIn(has: (file: string) => boolean): DetectedCommand | null {
  const row = TABLE.find((entry) => has(entry.file));
  return row ? { cmd: row.test, source: row.file, toolchain: row.toolchain } : null;
}

/** The same, read off the project's own root on disk. */
export const detectTestCommand = (root: string): DetectedCommand | null =>
  detectTestCommandIn((file) => existsSync(join(root, file)));
