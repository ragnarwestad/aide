// The dashboard's three sets of tools and the names they go by, written once.
// This module imports only the shared list of runnable tools, so any layer can
// read it at load time without joining an import cycle; every type that takes
// a tool derives from a list here.

import runnableToolsData from "../../../../core/scripts/lib/runnable-tools.json" with { type: "json" };

/** The tools a provider can be a login for: each the CLI a step runs in
 *  (Claude Code, Codex, OpenCode, Antigravity). */
export const PROVIDER_TOOLS = ["claude", "codex", "opencode", "antigravity"] as const;
export type ProviderTool = (typeof PROVIDER_TOOLS)[number];

// The type checker needs the names as literals; the values come from the
// shared file, and `checkRunnableTools` below holds the two equal.
const RUNNABLE_TOOL_TYPES = [...PROVIDER_TOOLS, "fake-claude"] as const;
/** A CLI a step can run in: a provider's tool, or `fake-claude`, the scripted
 *  stand-in for Claude Code that tests run, with no login. */
export type RunnableTool = (typeof RUNNABLE_TOOL_TYPES)[number];
const RESULT_TOOL_TYPES = [...RUNNABLE_TOOL_TYPES, "none"] as const;
/** The tool a step's result says it ran in; `none` for a create that ran no AI. */
export type ResultTool = (typeof RESULT_TOOL_TYPES)[number];

/** The CLIs a step can run on, as `--tool` spells them, from
 *  `core/scripts/lib/runnable-tools.json`, the list the runner checks
 *  `--tool` and the Review, Verify and plan-review tools against. Read
 *  wherever a tool name arrives as a string at runtime: the config
 *  file's `modelChoices`, and a result file's own `tool`. */
export const RUNNABLE_TOOLS = runnableToolsData.runnableTools as readonly RunnableTool[];

/** What a step's result records it ran with: `none` is a create that ran no AI. */
export const RESULT_TOOLS: readonly ResultTool[] = [...RUNNABLE_TOOLS, "none"];

/** Throws when the shared file's list and the tools this module describes
 *  differ, in a name or in order. */
export function checkRunnableTools(fromFile: readonly string[], described: readonly string[]): void {
  if (fromFile.length === described.length && fromFile.every((tool, i) => tool === described[i])) return;
  throw new Error(
    `core/scripts/lib/runnable-tools.json and the tools dashboard/src/queue/providers/tools.ts ` +
      `describes disagree: file has ${JSON.stringify(fromFile)}, TOOLS has ${JSON.stringify(described)}`,
  );
}

export type LoginFolderField = "configDir" | "shadowHome" | "codexHome";
/** How a tool is logged in: the arguments after its program, the variable
 *  that points it at a provider's folder, and `env`, what every command for
 *  it runs with, the login included. */
export interface ToolLogin {
  args: readonly string[];
  folderVariable?: string;
  folderFields: readonly LoginFolderField[];
  env?: Readonly<Record<string, string>>;
}
/** `program` is the command the tool is installed as, which need not be its name. */
interface ToolDescriptor { name: string; shortName: string; program: string; family: ProviderTool; readers: { transcript: ProviderTool } }
type ProviderToolDescriptor = ToolDescriptor & {
  login: ToolLogin;
  readers: ToolDescriptor["readers"] & { login: ProviderTool; models: ProviderTool; usage: ProviderTool };
};

export const TOOLS = {
  claude: { name: "Claude Code", shortName: "Claude", program: "claude", family: "claude", readers: { transcript: "claude", login: "claude", models: "claude", usage: "claude" }, login: { args: ["auth", "login"], folderVariable: "CLAUDE_CONFIG_DIR", folderFields: ["configDir"] } },
  codex: { name: "Codex", shortName: "Codex", program: "codex", family: "codex", readers: { transcript: "codex", login: "codex", models: "codex", usage: "codex" }, login: { args: ["login"], folderVariable: "CODEX_HOME", folderFields: ["shadowHome", "codexHome"] } },
  opencode: { name: "OpenCode", shortName: "OpenCode", program: "opencode", family: "opencode", readers: { transcript: "opencode", login: "opencode", models: "opencode", usage: "opencode" }, login: { args: ["auth", "login"], folderFields: [] } },
  // agy keeps its Google sign-in in the login keychain, which no step may
  // read, unless it believes it runs over SSH: then it keeps it in a file of
  // its own, the one a step is given (core/scripts/lib/run-spec/setup/srt.sh).
  // Every command for it, the login first, runs that way.
  antigravity: { name: "Antigravity", shortName: "Antigravity", program: "agy", family: "antigravity", readers: { transcript: "antigravity", login: "antigravity", models: "antigravity", usage: "antigravity" }, login: { args: ["acp", "--login"], folderFields: [], env: { SSH_CONNECTION: "127.0.0.1 0 127.0.0.1 0", AGY_CLI_DISABLE_AUTO_UPDATE: "true" } } },
  "fake-claude": { name: "Fake-Claude", shortName: "Fake-Claude", program: "claude", family: "claude", readers: { transcript: "claude" } },
} as const satisfies { [T in RunnableTool]: T extends ProviderTool ? ProviderToolDescriptor : ToolDescriptor };
checkRunnableTools(RUNNABLE_TOOLS, Object.keys(TOOLS));

export const providerFamily = (tool: RunnableTool): ProviderTool => TOOLS[tool].family;
/** The command `tool` is installed as. */
export const toolProgram = (tool: RunnableTool): string => TOOLS[tool].program;
export const asProviderTool = (value: unknown): ProviderTool | undefined =>
  (PROVIDER_TOOLS as readonly unknown[]).includes(value) ? (value as ProviderTool) : undefined;

/** What each CLI is called on the page. The config's own word is the
 *  short one the runner uses; this is the one a reader picks by.
 *
 *  `fake-claude` is the scripted stand-in a project points
 *  `AIDE_CLAUDE_BIN` at: it speaks Claude Code's own command line and
 *  event format, costs nothing, and answers every step the same way
 *  every time. It is named here so a row running it says so, rather than
 *  reading as a real Claude run. */
export const TOOL_NAMES: Record<RunnableTool, string> = Object.fromEntries(
  RUNNABLE_TOOLS.map((tool) => [tool, TOOLS[tool].name]),
) as Record<RunnableTool, string>;

/** The same tools, in the one word a narrow screen has room for. The
 *  compact picker (`aiModelButton`) shows an AI and a model together in
 *  a box eight characters wide — "Claude Code/sonnet" does not fit, and
 *  the second word is not the one that tells the two tools apart. */
export const SHORT_TOOL_NAMES: Record<RunnableTool, string> = Object.fromEntries(
  RUNNABLE_TOOLS.map((tool) => [tool, TOOLS[tool].shortName]),
) as Record<RunnableTool, string>;

/** Whether a run on `tool` can leave its sandbox, which a scheduled entry's
 *  Sandbox choice asks for. Only Claude can (`aide-run-spec --no-sandbox`);
 *  Codex, OpenCode and Antigravity always run inside srt. A model naming no tool is
 *  Claude's. Read by the save routes, the form's page script and the entry's
 *  Settings tab, so all three agree. */
export const sandboxApplies = (tool: string | undefined): boolean => (tool ?? "claude") === "claude";
