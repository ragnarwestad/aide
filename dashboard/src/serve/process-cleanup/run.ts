import { t } from "../../i18n";
import { CLEANUP_OPERATIONS, cleanupProcesses, type CleanupDependencies, type CleanupProgress } from "./engine.ts";

/** One line of what the cleanup did: a step as it ends, or what it
 *  stopped or removed. A step starting says nothing. */
function cleanupLine(event: CleanupProgress): string | undefined {
  if (event.state === "detail") return event.text;
  if (event.state === "started") return undefined;
  const index = CLEANUP_OPERATIONS.findIndex(({ step }) => step === event.step);
  const ending = event.state === "skipped"
    ? (event.step === "temp" ? "skipped: nothing to remove" : "skipped: nothing to stop")
    : event.state === "stopped" ? `stopped: ${event.text}` : event.state;
  return `Step ${index + 1} of ${CLEANUP_OPERATIONS.length}: ${t("en", CLEANUP_OPERATIONS[index]!.label)} — ${ending}`;
}

/** Runs the cleanup and answers with its lines, in the order they happened. */
export async function runCleanup(deps: CleanupDependencies): Promise<string[]> {
  const lines: string[] = [];
  await cleanupProcesses({
    ...deps,
    progress: (event) => {
      const line = cleanupLine(event);
      if (line) lines.push(line);
    },
  });
  return lines;
}
