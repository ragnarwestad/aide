import type { runProcess } from "../process";
import { CHECK_TIMEOUT_MS, stripAnsi } from "../tool-readers/run.ts";
import type { ToolUsage, UsageWindow } from "../../render";

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** agy's own names for its windows, as the board names Claude's and Codex's. */
const WINDOW_NAMES: Record<string, string> = { weekly: "seven_day", five_hour: "five_hour" };

/** The windows in `agy usage --json`: per group of models (Gemini's, and
 *  Claude's and GPT's when the plan has them), buckets that each say how
 *  much is left and when it starts over (agy 1.5.23). A second group's
 *  window carries the group's name, so two weekly limits stay apart. */
export function parseAntigravityUsage(json: unknown): UsageWindow[] {
  const groups = isObject(json) && isObject(json.command) && isObject(json.command.data) ? json.command.data.groups : undefined;
  if (!Array.isArray(groups)) return [];
  const windows: UsageWindow[] = [];
  groups.filter(isObject).forEach((group, index) => {
    for (const bucket of Array.isArray(group.buckets) ? group.buckets.filter(isObject) : []) {
      if (typeof bucket.remaining_fraction !== "number" || typeof bucket.window !== "string") continue;
      const window = WINDOW_NAMES[bucket.window] ?? bucket.window;
      windows.push({
        name: index === 0 || typeof group.name !== "string" ? window : `${group.name}: ${window}`,
        usedPercent: Math.round((1 - bucket.remaining_fraction) * 100),
        ...(typeof bucket.reset_time === "string" ? { resetsAt: bucket.reset_time } : {}),
      });
    }
  });
  return windows;
}

export async function readAntigravityUsage(
  run: typeof runProcess,
  bin: string,
  base: Pick<ToolUsage, "tool" | "at">,
): Promise<ToolUsage> {
  const result = await run([bin, "usage", "--json"], process.cwd(), CHECK_TIMEOUT_MS);
  if (result.timedOut) return { ...base, windows: [], error: "agy usage did not finish in time." };
  const text = stripAnsi(result.stdout).trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Signed out, it prints a sentence on stderr and exits 0.
    const said = stripAnsi(`${result.stderr}\n${result.stdout}`).split("\n").map((l) => l.trim()).find((l) => l !== "");
    return { ...base, windows: [], error: said ?? "agy usage printed nothing the board can read." };
  }
  const windows = parseAntigravityUsage(parsed);
  return windows.length > 0 ? { ...base, windows } : { ...base, windows, text: isObject(parsed) && typeof parsed.response === "string" ? parsed.response.trim() : text };
}
