// The identity of a server: whether it is an ordinary board or a test
// one, and if so which spec/branch it serves. Fixed for the server's whole
// life, from the CLI flag that started it (`ServerOptions.testBoardSpec`).
//
// Each server holds its own (`boardInfoOf`), so two servers in one process
// never answer for each other. The routes read it from their server's
// context; the header, drawn deep in `pageShell()` with only the language
// in hand, reads the identity of the request it is drawn for
// (`withBoardInfo`, set where the server answers each request).

import { AsyncLocalStorage } from "node:async_hooks";
import { isSpecFolder, specBranch } from "../../project/spec-names.ts";

export interface BoardInfo {
  specFolder: string;
  branch: string;
}

/** The identity a server started with `testBoardSpec` has; `undefined`
 *  for an ordinary board. */
export function boardInfoOf(specFolder: string | undefined): BoardInfo | undefined {
  return specFolder ? { specFolder, branch: specBranch(specFolder) } : undefined;
}

const SCOPE = new AsyncLocalStorage<{ board: BoardInfo | undefined }>();

/** Runs `run` with `board` as the identity the header reads. */
export function withBoardInfo<T>(board: BoardInfo | undefined, run: () => T): T {
  return SCOPE.run({ board }, run);
}

/** The identity of the server answering the current request; `undefined`
 *  for an ordinary board and outside a request. */
export function getBoardInfo(): BoardInfo | undefined {
  return SCOPE.getStore()?.board;
}

/** A board `test/round/run` started from a CHECKOUT — the one that
 *  serves the round's own fixture specs and may run them again (the Run
 *  control, self-run.ts). A board started from a spec's branch (a
 *  numbered folder) previews that spec and is never re-run. */
export function isRoundBoard(board: BoardInfo | undefined): boolean {
  return board !== undefined && !isSpecFolder(board.specFolder);
}
