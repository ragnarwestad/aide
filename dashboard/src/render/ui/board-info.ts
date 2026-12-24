// The identity of a server, fixed for its whole life from the CLI flag
// that started it (`ServerOptions.testBoardSpec`).
//
// Each server holds its own (`boardInfoOf`), so two servers in one process
// never answer for each other. The routes read it from their server's
// context; the header, drawn deep in `pageShell()` with only the language
// in hand, reads the identity of the request it is drawn for
// (`withBoardInfo`, set where the server answers each request).

import { AsyncLocalStorage } from "node:async_hooks";
import { isSpecFolder, specBranch } from "../../project/spec-names.ts";

/** The identity of a test board: a dashboard server `test/round/run`
 *  starts on a throwaway project with repositories of its own, where a
 *  stand-in model (`test/round/claude-stub`) does each step in place of a
 *  real one, so pressing anything there costs nothing. An ordinary board has
 *  none. */
export interface BoardInfo {
  /** What the board was told to serve: a spec's numbered folder, or the
   *  name of the checkout a round board serves from. */
  specFolder: string;
  /** The spec branch named after `specFolder`. */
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

/** What a board's header shows and offers, decided from its identity. */
export interface BoardHeader {
  /** `prod`: the service on main with the real specs. `spec`: a test board
   *  started from a spec's branch, previewing that spec. `round`: a test
   *  board started from a checkout, serving the round's own fixtures. */
  kind: "prod" | "spec" | "round";
  /** The Stop control, which stops this test server: every test board. */
  stop: boolean;
  /** The Run control, which runs the round's fixtures again: a round board only. */
  run: boolean;
}

export function boardHeaderOf(board: BoardInfo | undefined): BoardHeader {
  if (!board) return { kind: "prod", stop: false, run: false };
  return isRoundBoard(board) ? { kind: "round", stop: true, run: true } : { kind: "spec", stop: true, run: false };
}
