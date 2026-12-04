import type { runProcess } from "../process";
import { CHECK_TIMEOUT_MS, stripAnsi } from "../tool-readers/run.ts";
import type { OfferedModel, ToolModels } from "../../render";

/** `agy models` prints one model a line, its id and its name apart by a tab,
 *  after a line saying it is fetching them (agy 1.5.23). */
export function parseAntigravityModels(stdout: string): OfferedModel[] {
  return stripAnsi(stdout).split("\n")
    .map((line) => /^([a-z0-9][a-z0-9.-]*)\t+(.+)$/.exec(line.trim()))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(([, model, name]) => ({ model: model!, name: name!.trim() }));
}

export async function readAntigravityModels(
  run: typeof runProcess,
  bin: string,
  base: Pick<ToolModels, "tool" | "at">,
): Promise<ToolModels> {
  const result = await run([bin, "models"], process.cwd(), CHECK_TIMEOUT_MS);
  if (result.timedOut) return { ...base, offered: [], error: "agy models did not finish in time." };
  if (result.code !== 0) return { ...base, offered: [], error: "agy models could not be run." };
  return { ...base, offered: parseAntigravityModels(result.stdout) };
}
