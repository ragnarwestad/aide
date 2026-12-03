// A transcript as the bounded list of lines a person reads: what the
// run said and what it did, one line each, in the four CLIs' own
// schemas turned into one shape.
import { itemCounter } from "./numbering.ts";
import {
  blocksOf, bounded, CLAUDE_WRITES, clip, codexKind, commandLine, esc, events, keepsEntry, textEntries, toolSubject, transcriptFormat, trim,
  type StreamEntry, type StreamEntryKind, type SummarizeOptions,
} from "./shared.ts";

/** Which tool calls this transcript's own results reported as failures,
 *  by the id the call and its result share. Read in a pass of its own
 *  because a result arrives AFTER the call it answers: an entry cannot
 *  know its own outcome at the moment it is built. */
export function failedToolUses(text: string): Set<string> {
  const failed = new Set<string>();
  for (const event of events(text)) {
    if (event.type !== "user") continue;
    for (const block of blocksOf(event)) {
      if (block.type === "tool_result" && block.is_error && typeof block.tool_use_id === "string") {
        failed.add(block.tool_use_id);
      }
    }
  }
  return failed;
}

/** The id of the call a subagent's event belongs to. The session's own
 *  events carry `parent_tool_use_id: null`, so the key's presence says
 *  nothing: only a non-empty string does. */
export function parentCall(event: Record<string, unknown>): string | undefined {
  return typeof event.parent_tool_use_id === "string" && event.parent_tool_use_id !== "" ? event.parent_tool_use_id : undefined;
}

/** The entries one `assistant` event's blocks make, in order: the model's
 *  text, and a line for each tool call. An `Agent` call the session itself
 *  made carries its id, which is where its subagent's part is put. */
export function claudeBlockEntries(event: Record<string, unknown>, failed: Set<string>, whole?: boolean): StreamEntry[] {
  const out: StreamEntry[] = [];
  for (const block of blocksOf(event)) {
    if (block.type === "text" && typeof block.text === "string" && block.text.trim()) {
      out.push(...textEntries(block.text, whole));
    } else if (block.type === "tool_use" && typeof block.name === "string") {
      const kind: StreamEntryKind =
        block.name === "Bash" ? "command" : CLAUDE_WRITES.has(block.name) ? "file" : "tool";
      const subject = kind === "command" ? commandLine(toolSubject(block.input)) : toolSubject(block.input);
      out.push({
        kind,
        text: esc(clip(subject ? `${block.name} ${subject}` : block.name)),
        ...(typeof block.id === "string" && failed.has(block.id) ? { failed: true } : {}),
        ...(block.name === "Agent" && typeof block.id === "string" && parentCall(event) === undefined ? { call: block.id } : {}),
      });
    }
  }
  return out;
}

function claudeEntries(text: string, opts: SummarizeOptions = {}): StreamEntry[] {
  const max = opts.max ?? 40;
  const failed = failedToolUses(text);
  const out: StreamEntry[] = [];
  for (const event of events(text)) {
    if (event.type !== "assistant") continue;
    // A subagent's events are its own part's (`claudeSubagents`); only the
    // Errors list reads them here, since a failed call is a failed call.
    if (parentCall(event) !== undefined && opts.only !== "errors") continue;
    for (const entry of claudeBlockEntries(event, failed, opts.whole)) if (keepsEntry(entry, opts.only)) out.push(entry);
    trim(out, max);
  }
  return bounded(out, max);
}

/** What a Codex item was about, in the same one-line shape a Claude tool
 *  call gets. The item types are `codex exec --json`'s own
 *  (`agent_message`, `command_execution`, `file_change`, `mcp_tool_call`,
 *  `web_search`), verified against codex-cli 0.147.0.
 *
 *  `reasoning` is deliberately absent: it is the run talking to itself,
 *  exactly like a Claude `thinking` block, and neither belongs on a page
 *  answering "what is it doing". */
function codexEntry(item: Record<string, unknown>): { text: string; kind: StreamEntryKind; failed?: boolean } {
  const text = codexEntryText(item);
  const kind = codexKind(item);
  const exit = item.exit_code;
  return {
    text,
    kind:
      kind === "command_execution" ? "command"
      : kind === "file_change" ? "file"
      : kind === "agent_message" ? "text"
      : "tool",
    // Codex reports the outcome on the item itself, so no second pass
    // is needed — and, as `codexCommands` says, an item with no numeric
    // exit code is not this dashboard's to guess an outcome for.
    ...(kind === "command_execution" && typeof exit === "number" && exit !== 0 ? { failed: true } : {}),
  };
}

function codexEntryText(item: Record<string, unknown>): string {
  const str = (k: string) => (typeof item[k] === "string" ? (item[k] as string) : "");
  // Both names for the same field. codex-cli 0.148.0 sends `type`
  // (measured from a real turn, 2026-08-20); `item_type` also appears
  // in the binary's strings and is what an older reader used. Which one a
  // version sends is the CLI's to change, so neither is dropped.
  const kind = str("item_type") || str("type");
  switch (kind) {
    case "agent_message":
      return str("text");
    case "command_execution":
      return commandLine(str("command"));
    case "file_change": {
      const changes = Array.isArray(item.changes) ? (item.changes as Record<string, unknown>[]) : [];
      const paths = changes.map((c) => (typeof c?.path === "string" ? c.path : "")).filter(Boolean);
      return paths.length ? `edit ${paths.join(", ")}` : "";
    }
    case "mcp_tool_call": {
      const named = [str("server"), str("tool") || str("tool_name")].filter(Boolean).join(" ");
      return named || "";
    }
    case "web_search":
      return str("query") ? `search ${str("query")}` : "";
    default:
      return "";
  }
}

/** The Codex half of the same contract: same entry shape, same bound,
 *  same escaping. Only `item.completed` is read — `item.started` carries
 *  the same item a moment earlier, and counting both would say
 *  everything twice. */
function codexEntries(text: string, opts: SummarizeOptions = {}): StreamEntry[] {
  const max = opts.max ?? 40;
  const out: StreamEntry[] = [];
  const counter = itemCounter(opts.numbering);
  for (const event of events(text)) {
    // Every numbered item takes its number, whether or not it gives an entry.
    const item = counter.read(event);
    if (event.type !== "item.completed") continue;
    const completed = event.item;
    if (completed === null || typeof completed !== "object" || Array.isArray(completed)) continue;
    const { text: said, ...rest } = codexEntry(completed as Record<string, unknown>);
    const entries = rest.kind === "text" ? textEntries(said, opts.whole) : said.trim() ? [{ ...rest, text: esc(clip(said)) }] : [];
    for (const entry of entries) if (keepsEntry(entry, opts.only)) out.push(item ? { ...entry, item } : entry);
    trim(out, max);
  }
  return bounded(out, max);
}

/** What an opencode event was about, in the same one-line shape the
 *  other two get. Its events carry the interesting part under `part`,
 *  keyed by `part.type`, verified against opencode 1.18.31.
 *
 *  `step-start` and `step-finish` are absent on purpose: they are the
 *  run's own bookkeeping, and a page answering "what is it doing" wants
 *  neither. */
function opencodeEntry(part: Record<string, unknown>): { text: string; kind: StreamEntryKind; failed?: boolean } {
  const str = (k: string) => (typeof part[k] === "string" ? (part[k] as string) : "");
  const text = opencodeEntryText(part);
  if (str("type") !== "tool") return { text, kind: "text" };
  const tool = str("tool");
  const state = part.state;
  const meta =
    state !== null && typeof state === "object" && !Array.isArray(state)
      ? (state as Record<string, unknown>).metadata
      : undefined;
  const exit =
    meta !== null && typeof meta === "object" && !Array.isArray(meta)
      ? (meta as Record<string, unknown>).exit
      : undefined;
  return {
    text,
    // `bash` is opencode's own name for its shell tool, the same one
    // `opencodeCommands` reads; `write` and `edit` are its writers.
    kind: tool === "bash" ? "command" : tool === "write" || tool === "edit" ? "file" : "tool",
    ...(tool === "bash" && typeof exit === "number" && exit !== 0 ? { failed: true } : {}),
  };
}

function opencodeEntryText(part: Record<string, unknown>): string {
  const str = (k: string) => (typeof part[k] === "string" ? (part[k] as string) : "");
  switch (str("type")) {
    case "text":
      return str("text");
    case "tool": {
      // The tool's own name is the whole of what there is to say: the
      // input is a free-form object whose shape is the tool's, and
      // guessing which key holds a path would be wrong per tool.
      const name = str("tool");
      return name ? `tool ${name}` : "";
    }
    default:
      return "";
  }
}

/** The opencode half of the same contract: same entry shape, same
 *  bound, same escaping. */
export function summarizeOpencodeStream(text: string, opts: SummarizeOptions = {}): string[] {
  return opencodeEntries(text, opts).map((e) => e.text);
}

function opencodeEntries(text: string, opts: SummarizeOptions = {}): StreamEntry[] {
  const max = opts.max ?? 40;
  const out: StreamEntry[] = [];
  for (const event of events(text)) {
    const part = event.part;
    if (part === null || typeof part !== "object" || Array.isArray(part)) continue;
    const { text: said, ...rest } = opencodeEntry(part as Record<string, unknown>);
    const entries = rest.kind === "text" ? textEntries(said, opts.whole) : said.trim() ? [{ ...rest, text: esc(clip(said)) }] : [];
    for (const entry of entries) if (keepsEntry(entry, opts.only)) out.push(entry);
    trim(out, max);
  }
  return bounded(out, max);
}

/** One Antigravity tool step, done, in the one-line shape the others get.
 *  `run_command` carries its command line and, in its output, the exit code;
 *  a tool given a path that writes is a file change (agy 1.5.23). */
function antigravityTool(step: Record<string, unknown>): { text: string; kind: StreamEntryKind; failed?: boolean } {
  const info = step.tool_info !== null && typeof step.tool_info === "object" && !Array.isArray(step.tool_info)
    ? (step.tool_info as Record<string, unknown>) : {};
  const params = info.parameters !== null && typeof info.parameters === "object" && !Array.isArray(info.parameters)
    ? (info.parameters as Record<string, unknown>) : {};
  const name = typeof step.tool_name === "string" ? step.tool_name : typeof info.name === "string" ? info.name : "";
  const path = typeof params.Path === "string" ? params.Path : typeof params.TargetFile === "string" ? params.TargetFile : "";
  if (typeof params.CommandLine === "string") {
    const exit = typeof info.output === "string" ? /Command exited with code (\d+)/.exec(info.output)?.[1] : undefined;
    return { text: commandLine(params.CommandLine), kind: "command", ...(exit !== undefined && exit !== "0" ? { failed: true } : {}) };
  }
  if (path && /write|edit|create|replace|delete/.test(name)) return { text: `edit ${path}`, kind: "file" };
  return { text: name ? `tool ${name}${path ? ` ${path}` : ""}` : "", kind: "tool" };
}

/** The Antigravity half of the same contract. agy streams the model's text
 *  in pieces (`text_delta`) under the step they belong to, so a step's text
 *  is one entry once the step is done, and a step still being written is
 *  shown as far as it has come. */
function antigravityEntries(text: string, opts: SummarizeOptions = {}): StreamEntry[] {
  const max = opts.max ?? 40;
  const out: StreamEntry[] = [];
  const writing = new Map<number, string>();
  const keep = (entries: StreamEntry[]) => {
    for (const entry of entries) if (keepsEntry(entry, opts.only)) out.push(entry);
    trim(out, max);
  };
  for (const event of events(text)) {
    const step = event.step_update;
    if (event.event !== "step_update" || step === null || typeof step !== "object" || Array.isArray(step)) continue;
    const s = step as Record<string, unknown>;
    const index = typeof s.step_index === "number" ? s.step_index : -1;
    if (s.step_type === "agent_response") {
      const said = (writing.get(index) ?? "") + (typeof s.text_delta === "string" ? s.text_delta : "");
      if (s.state !== "DONE") writing.set(index, said);
      else {
        writing.delete(index);
        keep(textEntries(said, opts.whole));
      }
    } else if (s.step_type === "tool" && s.state === "DONE") {
      const { text: said, ...rest } = antigravityTool(s);
      if (said.trim()) keep([{ ...rest, text: esc(clip(said)) }]);
    }
  }
  for (const said of writing.values()) keep(textEntries(said, opts.whole));
  return bounded(out, max);
}

/** The transcript, whichever tool wrote it, as classified entries — the
 *  shape a reader asking for one kind needs. `summarizeStream` is this
 *  with the kinds dropped, which is all a caller that shows every line
 *  ever wanted. */
export function summarizeEntries(text: string, opts: SummarizeOptions = {}): StreamEntry[] {
  const readers = { claude: claudeEntries, codex: codexEntries, opencode: opencodeEntries, antigravity: antigravityEntries };
  return readers[transcriptFormat(opts.tool, text)](text, opts);
}

/** The transcript, whichever tool wrote it. */
export function summarizeStream(text: string, opts: SummarizeOptions = {}): string[] {
  return summarizeEntries(text, opts).map((e) => e.text);
}
