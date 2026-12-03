// A hand-paired bash/TypeScript decision (docs/bash-typescript-decisions.md):
// which terminal reason a finished `close` reports, and which one the
// dashboard lands a close on. Nothing imports across the two, and when
// they disagreed the merge was skipped in silence — the spec was stamped
// and moved on its branch, and the default branch never saw it.

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { landingPolicy } from "../../src/serve/land-branch/policy/index.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
// The runner as it runs: aide-run-spec, then the library it sources last,
// where the step's reported word is decided.
const RUN_SPEC = read("../../../core/scripts/aide-run-spec") + read("../../../core/scripts/lib/run-spec/publish/result.sh");

describe("close: the word bash reports is the word the dashboard lands on", () => {
  test("the dashboard lands a close on that same word (AC-1)", () => {
    expect(landingPolicy("close").onOk).toEqual({ landing: "close", endings: ["closed"] });
  });

  // The other half of the pair, unchanged and pinned here beside it:
  // archive lands on `completed`, which is a session's own word.
  test("archive still lands on completed, and the two are not confused (AC-1)", () => {
    expect(landingPolicy("archive").onOk).toEqual({ landing: "archive", endings: ["completed"] });
  });

  // A close whose branch never reached origin must not report `closed`:
  // the dashboard would then try to land a branch that is not there.
  test("the word is decided after the push is confirmed, never before", () => {
    const closedAt = RUN_SPEC.indexOf('terminal_reason="closed"');
    const unpushedAt = Math.max(RUN_SPEC.lastIndexOf('terminal_reason="unpushed"'), RUN_SPEC.lastIndexOf("stop_step unpushed"));
    expect(unpushedAt).toBeGreaterThan(-1);
    expect(closedAt).toBeGreaterThan(unpushedAt);
  });
});
