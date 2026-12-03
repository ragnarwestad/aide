import { expect, test } from "bun:test";
import type { Job, QueueDefaults } from "../../../../src/queue/queue.ts";
import { repairModel, repairSessionFailed } from "../../../../src/serve/land-branch/repair/model.ts";

test("an OpenCode repair runs on a server of its own, which sees its provider's login", () => {
  const defaults = {
    model: { implement: "oc" }, modelChoices: { oc: { model: "opencode/some-model", tool: "opencode" } },
  } as unknown as QueueDefaults;
  const job = { project: "aide", model: {} } as unknown as Job;
  expect(repairModel(defaults, job, "fix it")?.argv).toContain("--standalone");
});

test("a Claude repair neither takes nor sends messages from the user's other sessions", () => {
  const defaults = {
    model: { implement: "op" }, modelChoices: { op: { model: "claude-opus-5-5", tool: "claude" } },
  } as unknown as QueueDefaults;
  const job = { project: "aide", model: {} } as unknown as Job;
  const argv = repairModel(defaults, job, "fix it")!.argv;
  const settings = JSON.parse(argv[argv.indexOf("--settings") + 1]!);
  expect(settings.crossSessionInbound).toBe("refuse");
  expect(settings.permissions.deny).toEqual(["SendMessage", "ListAgents"]);
});

test("an OpenCode repair has automations off, which would run after the repair had ended", () => {
  const board = {
    model: { implement: "oc" }, modelChoices: { oc: { model: "opencode/some-model", tool: "opencode" } },
  } as unknown as QueueDefaults;
  const job = { project: "aide", model: {} } as unknown as Job;
  const env: Record<string, string | undefined> = repairModel(board, job, "fix it")?.env ?? {};
  expect(JSON.parse(env.OPENCODE_CONFIG_CONTENT ?? "{}")).toEqual({ automations: false });
});

test("an Antigravity repair runs agy in print mode, the prompt after its flag, signed in from its file", () => {
  const board = {
    model: { implement: "ag" }, modelChoices: { ag: { model: "gemini-4-hydrogen-high", tool: "antigravity" } },
  } as unknown as QueueDefaults;
  const job = { project: "aide", model: {} } as unknown as Job;
  const repair = repairModel(board, job, "fix it")!;
  expect(repair.argv[0]).toBe("agy");
  expect(repair.argv.slice(-2)).toEqual(["--print", "fix it"]);
  expect(repair.argv).toContain("--dangerously-skip-permissions");
});

test("an Antigravity result that is not a success is a failed repair", () => {
  const result = (status: string) => JSON.stringify({ event: "result", result: { status, response: "" } });
  expect(repairSessionFailed(result("ERROR"))).toBe(true);
  expect(repairSessionFailed(result("SUCCESS"))).toBe(false);
});
