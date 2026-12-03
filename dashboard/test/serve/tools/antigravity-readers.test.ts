// What the board asks Antigravity's CLI, `agy`, and how it reads the
// answers: its models, its usage and whether it is signed in. Every command
// runs as `agy`, which is not the tool's name, and with the environment that
// keeps agy's sign-in in a file a step may be given.

import { describe, expect, test } from "bun:test";
import { checkTool } from "../../../src/serve/tool-check.ts";
import { readModels } from "../../../src/serve/tool-models";
import { readUsage } from "../../../src/serve/tool-usage";
import { parseAntigravityUsage } from "../../../src/serve/tool-usage/antigravity.ts";
import { providerLoginCommand, providerLoginEnv } from "../../../src/queue/providers/index.ts";

type RunResult = { code: number; stdout: string; stderr: string; timedOut: boolean };

function fakeRun(answers: Record<string, Partial<RunResult>>) {
  const calls: string[][] = [];
  const envs: Record<string, string>[] = [];
  const run = async (argv: string[], _cwd?: string, _timeout?: number, _owner?: string, extraEnv?: Record<string, string>): Promise<RunResult> => {
    calls.push(argv);
    envs.push(extraEnv ?? {});
    const key = Object.keys(answers).find((k) => argv.join(" ").includes(k));
    return { code: 0, stdout: "", stderr: "", timedOut: false, ...(key ? answers[key] : {}) };
  };
  return Object.assign(run as never as typeof import("../../../src/serve/process").runScript, { calls, envs });
}

const opts = (run: ReturnType<typeof fakeRun>) => ({ run, scriptPath: (name: string) => `/bin/${name}`, now: () => new Date("2026-12-03T21:00:00.000Z") });

/** `agy usage --json` as agy 1.5.23 printed it for a Google account. */
const USAGE = {
  conversation_id: "", status: "SUCCESS", response: "Gemini Models\tWeekly Limit Remaining\t80%\t2026-12-10T20:05:58Z\n",
  command: { name: "usage", data: { groups: [
    { name: "Gemini Models", buckets: [
      { id: "gemini-weekly", name: "Weekly Limit Remaining", window: "weekly", remaining_fraction: 0.8, reset_time: "2026-12-10T20:05:58Z" },
      { id: "gemini-5h", name: "Five Hour Limit Remaining", window: "five_hour", remaining_fraction: 0.25, reset_time: "2026-12-03T23:00:00Z" },
    ] },
    { name: "Claude and GPT Models", buckets: [
      { id: "other-weekly", name: "Weekly Limit Remaining", window: "weekly", remaining_fraction: 1, reset_time: "2026-12-10T20:05:58Z" },
    ] },
  ] } },
};

describe("Antigravity's models", () => {
  test("are read off `agy models`, each by its id with its name, under the program agy", async () => {
    const run = fakeRun({ "models": { stdout: "Fetching available models...\ngemini-4-hydrogen-high\tGemini 4 Hydrogen (High)\ngemini-4-hydrogen-low\tGemini 4 Hydrogen (Low)\n" } });
    const models = await readModels("antigravity", opts(run));
    expect(run.calls[0]).toEqual(["/bin/agy", "models"]);
    expect(models.offered).toEqual([
      { model: "gemini-4-hydrogen-high", name: "Gemini 4 Hydrogen (High)" },
      { model: "gemini-4-hydrogen-low", name: "Gemini 4 Hydrogen (Low)" },
    ]);
  });
});

describe("Antigravity's usage", () => {
  test("each window says how much is used and when it starts over, a second group's under its name", () => {
    expect(parseAntigravityUsage(USAGE)).toEqual([
      { name: "seven_day", usedPercent: 20, resetsAt: "2026-12-10T20:05:58Z" },
      { name: "five_hour", usedPercent: 75, resetsAt: "2026-12-03T23:00:00Z" },
      { name: "Claude and GPT Models: seven_day", usedPercent: 0, resetsAt: "2026-12-10T20:05:58Z" },
    ]);
  });

  test("signed out, agy's own sentence is the error, never an empty reading", async () => {
    const run = fakeRun({ "usage --json": { stderr: "Error: Please sign in to view account usage. Launch the CLI without arguments to sign in.\n" } });
    const usage = await readUsage("antigravity", opts(run));
    expect(usage.windows).toEqual([]);
    expect(usage.error).toContain("Please sign in");
  });
});

describe("Antigravity's sign-in", () => {
  const preflight = { "aide-preflight --facts antigravity": { stdout: "cli\tfound\n" } };

  test("models listed is signed in", async () => {
    const run = fakeRun({ ...preflight, "agy models": { stdout: "gemini-4-hydrogen-low\tGemini\n" } });
    const check = await checkTool("antigravity", opts(run));
    expect(check.extra[0]?.ok).toBe(true);
  });

  test("asked to sign in is signed out, with the command that signs it in the way a step can read", async () => {
    const run = fakeRun({ ...preflight, "agy models": { code: 1, stderr: "Error: Please sign in to view available models.\n" } });
    const check = await checkTool("antigravity", opts(run));
    expect(check.extra[0]?.ok).toBe(false);
    expect(check.extra[0]?.answer).toEqual({ key: "login.out", values: {
      command: "SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' AGY_CLI_DISABLE_AUTO_UPDATE=true agy acp --login" } });
  });

  test("every command for an Antigravity provider keeps the sign-in in a file and agy from updating itself", () => {
    expect(providerLoginEnv({ name: "Antigravity", tool: "antigravity" }, "/home/me")).toEqual({
      SSH_CONNECTION: "127.0.0.1 0 127.0.0.1 0", AGY_CLI_DISABLE_AUTO_UPDATE: "true" });
    expect(providerLoginEnv({ name: "OpenCode", tool: "opencode" }, "/home/me")).toEqual({});
    expect(providerLoginCommand({ tool: "antigravity", binary: "/opt/agy" })).toEndWith(" /opt/agy acp --login");
  });
});
