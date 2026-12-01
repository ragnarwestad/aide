// Which model a choice is, and the shape of one reading of the models an AI
// offers. The Settings API decides with these which choice a model already
// is and which it may add; the Models tab lists choices with them. Neither
// owns them, so a decision about a model never depends on the page that
// draws it.

import type { ModelChoice } from "../types.ts";
import type { ProviderTool } from "./tools.ts";

/** One model an AI offers. `model` is what its command line is given;
 *  `name` is the AI's own name for it, and `id` the model id a Claude
 *  model resolves to today. */
export interface OfferedModel {
  model: string;
  name?: string;
  id?: string;
}

/** One reading of an AI's models, made when a provider's Models tab was opened. */
export interface ToolModels {
  tool: ProviderTool;
  /** When the reading was made. Like a check, it is a moment. */
  at: string;
  offered: OfferedModel[];
  /** Claude only: the configured names that are no models of their own
   *  (`opusplan`, the `[1m]` names), with the name and id Claude Code gave
   *  each. Read for the version their choice shows; never offered. */
  named?: OfferedModel[];
  /** Set when the models could not be read. Never shown as none offered. */
  error?: string;
  /** The name of the provider whose folders the reading was made with. */
  provider?: string;
  /** That provider's key, for the notice's link to its Models tab. */
  providerKey?: string;
}

/** What a choice hands its command line: its own `model`, else its key. */
export const choiceModel = (key: string, choice: ModelChoice): string => choice.model ?? key;

/** Whether a choice runs on `tool`. A stand-in's runs on none of them. */
export const choiceOf = (tool: ProviderTool, choice: ModelChoice): boolean => (choice.tool ?? "claude") === tool;

/** Claude Code takes a model name in any case; Codex and OpenCode do not. */
export const sameModel = (tool: ProviderTool, a: string, b: string): boolean =>
  tool === "claude" ? a.toLowerCase() === b.toLowerCase() : a === b;
