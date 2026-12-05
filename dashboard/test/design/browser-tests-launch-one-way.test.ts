// Every browser test launches chromium through `launchBrowser()`
// (`test/helpers/setup/e2e-browser.ts`), which blocks the board's service
// worker in each page it opens. A file that launches chromium itself gets
// a worker that can take its page's requests past the routes it set.

import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Glob } from "bun";

const ROOT = join(import.meta.dir, "../..");
const HELPER = "test/helpers/setup/e2e-browser.ts";

test("no browser test launches chromium except through launchBrowser()", () => {
  const direct: string[] = [];
  for (const file of new Glob("test/**/*.ts").scanSync(ROOT)) {
    if (file === HELPER) continue;
    if (/\bchromium\s*\.\s*launch\s*\(/.test(readFileSync(join(ROOT, file), "utf-8"))) direct.push(file);
  }
  expect(direct).toEqual([]);
});
