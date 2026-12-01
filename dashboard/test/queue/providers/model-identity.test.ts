import { describe, expect, test } from "bun:test";
import { choiceModel, choiceOf, sameModel } from "../../../src/queue/providers/model-identity.ts";

describe("which model a choice is", () => {
  test("a choice hands its command line its own model, else its key", () => {
    expect(choiceModel("Opus", { model: "opus" })).toBe("opus");
    expect(choiceModel("gpt-6-sol", { tool: "codex" })).toBe("gpt-6-sol");
  });

  test("a choice without a tool is Claude's, and a stand-in's is no provider's", () => {
    expect(choiceOf("claude", {})).toBe(true);
    expect(choiceOf("codex", {})).toBe(false);
    expect(choiceOf("codex", { tool: "codex" })).toBe(true);
    expect(choiceOf("opencode", { tool: "opencode" })).toBe(true);
    for (const tool of ["claude", "codex", "opencode"] as const) expect(choiceOf(tool, { tool: "fake-claude" })).toBe(false);
  });

  test("Claude matches a model name in any case; Codex and OpenCode only exactly", () => {
    expect(sameModel("claude", "Opus", "opus")).toBe(true);
    expect(sameModel("claude", "opus", "sonnet")).toBe(false);
    expect(sameModel("codex", "gpt-6-sol", "gpt-6-sol")).toBe(true);
    expect(sameModel("codex", "GPT-6-sol", "gpt-6-sol")).toBe(false);
    expect(sameModel("opencode", "opencode/gpt-5.5", "opencode/gpt-5.5")).toBe(true);
    expect(sameModel("opencode", "OpenCode/gpt-5.5", "opencode/gpt-5.5")).toBe(false);
  });
});
