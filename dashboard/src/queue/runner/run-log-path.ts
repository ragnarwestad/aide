// A step's run log: what `aide-run-spec` writes to stderr, kept beside the
// step's transcript. The write side (the spawn) and the read side
// (`jobDetailView`) import this file, so the two cannot disagree about the name.
import { openSync, writeFileSync } from "node:fs";

export const RUN_LOG_MAX_BYTES = 1024 * 1024;

/** `<job id>.<step>.stream.jsonl` gives `<job id>.<step>.run.log`. */
export const runLogPath = (streamFile: string): string => `${streamFile.replace(/\.stream\.jsonl$/, "")}.run.log`;

/** `<job id>.<step>.stream.jsonl` gives `<job id>.<step>.screenshots`, the folder of the
 *  pictures an implement took of the pages it changed. `screenshots.sh` names it the same way. */
export const screenshotsDir = (streamFile: string): string => `${streamFile.replace(/\.stream\.jsonl$/, "")}.screenshots`;

/** Start the step's log with `lines` (what the board noted while setting
 *  the step up) and open it for the spawn to append to: an earlier
 *  attempt's text is gone, and the runner's own lines follow the board's.
 *  The caller closes the descriptor once the spawn holds its own. */
export function openRunLog(streamFile: string, lines: string[] = []): number {
  const path = runLogPath(streamFile);
  writeFileSync(path, lines.map((line) => `${line}\n`).join(""));
  return openSync(path, "a");
}
