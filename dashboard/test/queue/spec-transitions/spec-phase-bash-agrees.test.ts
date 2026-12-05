// phaseFromState and core/scripts/lib/spec-transitions.sh's
// current_phase_from decide a spec's phase from the same 4-status.json,
// written twice by hand. Generated status files must get the same phase
// from both.

import { afterAll, beforeAll, expect, test } from "bun:test";
import { resolve } from "node:path";
import fc from "fast-check";
import { phaseFromState } from "../../../src/queue/spec-transitions.ts";

const LIB = resolve(import.meta.dir, "../../../../core/scripts/lib/spec-transitions.sh");

// One bash process answers every generated case: a line of JSON in, a
// phase out.
let bash: ReturnType<typeof Bun.spawn<"pipe", "pipe", "inherit">>;
let reader: ReadableStreamDefaultReader<Uint8Array>;
let buffered = "";

beforeAll(() => {
  bash = Bun.spawn(
    [
      "/bin/bash",
      "-c",
      'source "$1"; while IFS= read -r line; do current_phase_from "$line"; printf "\\n"; done',
      "bash",
      LIB,
    ],
    { stdin: "pipe", stdout: "pipe", stderr: "inherit" },
  );
  reader = bash.stdout.getReader();
});

afterAll(() => {
  bash.stdin.end();
  bash.kill();
});

async function bashPhase(status: object): Promise<string> {
  bash.stdin.write(`${JSON.stringify(status)}\n`);
  bash.stdin.flush();
  const decoder = new TextDecoder();
  while (!buffered.includes("\n")) {
    const { value, done } = await reader.read();
    if (done) throw new Error("bash stopped answering");
    buffered += decoder.decode(value);
  }
  const end = buffered.indexOf("\n");
  const line = buffered.slice(0, end);
  buffered = buffered.slice(end + 1);
  return line;
}

// bash joins the list with commas before matching, so a step name that
// itself holds a comma reads differently there. Only bash writes the list,
// from its own step names, so such a name never reaches a status file.
const step = fc.oneof(
  fc.constantFrom("create", "analyze", "implement", "archive", "reopen", "reset"),
  fc.string().filter((s) => !s.includes(",")),
);
const stamp = fc.option(fc.record({ date: fc.constantFrom("2026-09-05", "") }), { nil: undefined, freq: 3 });
const nullable = fc.option(stamp, { nil: null });

test("bash and TypeScript read the same phase from any status file", async () => {
  await fc.assert(
    fc.asyncProperty(fc.array(step, { maxLength: 6 }), nullable, nullable, async (completedPhases, archived, closed) => {
      const status = { completedPhases, archived, closed };
      expect(await bashPhase(status)).toBe(phaseFromState(completedPhases, archived, closed));
    }),
    { numRuns: 200 },
  );
});
