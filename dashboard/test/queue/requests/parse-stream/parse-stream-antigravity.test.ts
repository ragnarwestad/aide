// Antigravity's transcript: one JSON event per line named by `event`, the
// model's text streamed in pieces under the step it belongs to. The shapes
// are the ones agy 1.5.23 emits, taken from real headless runs.

import { describe, expect, test } from "bun:test";
import { finalMessage, stepTokens, summarizeEntries, summarizeStream } from "../../../../src/queue/parse-stream";

const ID = "b1f0bb87-4610-433c-ad0b-7f803dbb15d2";
const line = (o: unknown) => JSON.stringify(o);
const step = (index: number, state: string, type: string, fields: Record<string, unknown> = {}) =>
  line({ event: "step_update", step_update: { conversation_id: ID, step_index: index, state, step_type: type, ...fields } });
const usage = (input: number, output: number, thinking: number, cache: number) =>
  ({ input_tokens: input, output_tokens: output, thinking_tokens: thinking, cache_read_tokens: cache, total_tokens: input + output });
/** `text` as agy streams it: in pieces of a few characters, the step closed with its usage. */
const said = (index: number, text: string, u = usage(100, 10, 5, 0)) => [
  ...(text.match(/[\s\S]{1,5}/g) ?? []).map((piece) => step(index, "ACTIVE", "agent_response", { text_delta: piece })),
  step(index, "DONE", "agent_response", { text_delta: "\n", usage: u }),
];
const command = (index: number, commandLine: string, exit: number) =>
  step(index, "DONE", "tool", { tool_name: "run_command", tool_info: { name: "run_command", parameters: { CommandLine: commandLine },
    output: `Created At: 2026-12-03T21:18:02+01:00\nCommand exited with code ${exit}.\n\nCommand output:\n5\r\n` } });

const STREAM = [
  line({ event: "init", conversation_id: ID, init: { model: "gemini-4-hydrogen-low", cwd: "/w", tools: ["read_file"] } }),
  step(0, "DONE", "user_input"),
  ...said(1, "I will read the file first."),
  step(2, "DONE", "tool", { tool_name: "read_file", tool_info: { name: "read_file", parameters: { Path: "/w/calc.py" }, output: "2 lines" } }),
  step(3, "DONE", "tool", { tool_name: "edit_file", tool_info: { name: "edit_file", parameters: { Path: "/w/calc.py" } } }),
  command(4, "python3 -c 'import calc'", 0),
  command(5, "git commit -m fix", 128),
  ...said(6, "Fixed and checked."),
  line({ event: "result", result: { conversation_id: ID, status: "SUCCESS", response: "Fixed `add` in calc.py.\n", usage: usage(1, 1, 1, 1) } }),
].join("\n");

describe("an Antigravity transcript", () => {
  test("is told apart from the others with nobody saying which tool wrote it", () => {
    expect(summarizeStream(STREAM)).toEqual(summarizeStream(STREAM, { tool: "antigravity" }));
  });

  test("joins the model's pieces into its words, and gives each tool step its line", () => {
    expect(summarizeStream(STREAM, { tool: "antigravity" })).toEqual([
      "I will read the file first.",
      "tool read_file /w/calc.py",
      "edit /w/calc.py",
      "python3 -c 'import calc'",
      "git commit -m fix",
      "Fixed and checked.",
    ]);
  });

  test("a command is a command, a file change a file, and a command that exited non-zero failed", () => {
    const entries = summarizeEntries(STREAM, { tool: "antigravity" });
    expect(entries.map((e) => [e.kind, e.failed ?? false])).toEqual([
      ["text", false], ["tool", false], ["file", false], ["command", false], ["command", true], ["text", false],
    ]);
  });

  test("a step still being written is shown as far as it has come", () => {
    const live = [step(1, "ACTIVE", "agent_response", { text_delta: "Reading the" }),
      step(1, "ACTIVE", "agent_response", { text_delta: " spec" })].join("\n");
    expect(summarizeStream(live, { tool: "antigravity" })).toEqual(["Reading the spec"]);
  });

  test("its closing word is the result's response", () => {
    expect(finalMessage(STREAM, { tool: "antigravity" })).toBe("Fixed `add` in calc.py.\n");
  });

  test("a step's tokens are its calls' own, a mark split across pieces included", () => {
    const transcript = [
      line({ event: "init", conversation_id: ID, init: { model: "m" } }),
      ...said(1, "--- Step 1 of 2: Read — started", usage(100, 10, 5, 50)),
      ...said(2, "Read it.\n--- Step 1 of 2: Read — done\n--- Step 2 of 2: Write — started", usage(200, 20, 0, 0)),
      ...said(3, "--- Step 2 of 2: Write — done", usage(300, 30, 3, 0)),
    ].join("\n") + "\n";
    // The call that closes step 1 also starts step 2: its usage goes to the step it starts.
    expect(Object.fromEntries(stepTokens(transcript, "antigravity"))).toEqual({ "Step 1 of 2": 165, "Step 2 of 2": 553 });
  });
});
