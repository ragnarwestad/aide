// Which board a page is served from decides what its header offers: a
// prod board no Stop and no Run, a spec's test board Stop, and a round
// board Run beside it.
import { describe, expect, test } from "bun:test";
import { boardHeaderOf, boardInfoOf, withBoardInfo } from "../../../../src/render/ui/board-info.ts";
import { pageShell } from "../../../../src/render/ui/shell.ts";
import { ACTION_FORM_SELECTOR } from "../../../../src/page-contract.ts";
import { NAV, documents } from "../../pages/fixtures.ts";

const SPEC_BOARD = "424-headeren-sier-hvilket-board-du-er-pa-og-testserveren-kan-stoppes-derfra";

describe("boardHeaderOf", () => {
  test("a prod board offers neither Stop nor Run", () => {
    expect(boardHeaderOf(boardInfoOf(undefined))).toEqual({ kind: "prod", stop: false, run: false });
  });

  test("a board started from a spec's branch previews that spec: Stop, never Run", () => {
    expect(boardHeaderOf(boardInfoOf(SPEC_BOARD))).toEqual({ kind: "spec", stop: true, run: false });
  });

  test("a board started from a checkout is the round's own: Stop and Run", () => {
    expect(boardHeaderOf(boardInfoOf("aide-wt-run"))).toEqual({ kind: "round", stop: true, run: true });
  });
});

describe("the header draws what boardHeaderOf offers", () => {
  const parse = documents();
  const posted = (board: string | undefined): string[] => {
    const html = withBoardInfo(boardInfoOf(board), () =>
      pageShell("x", NAV, "/", "", "2026-09-20T00:00:00Z", { lang: "en" }));
    const actions = Array.from(parse(html).querySelectorAll(ACTION_FORM_SELECTOR), (f) => f.getAttribute("action") ?? "");
    return [...new Set(actions.filter((a) => a.startsWith("/api/self-stop") || a === "/api/self-run"))].sort();
  };

  test("each control the decision offers is a form the page script posts, and nothing else", () => {
    expect(posted("aide-wt-run")).toEqual(["/api/self-run", "/api/self-stop"]);
    expect(posted(SPEC_BOARD)).toEqual(["/api/self-stop"]);
    expect(posted(undefined)).toEqual([]);
  });
});
