// Where a Codex session file is found: under CODEX_HOME, else `.codex` in
// the home folder, as `codex_provider_limit` in bash finds it. The two are
// edited by hand together, so the last cases run both sides.

import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { codexHome, codexSessionReader, readCodexSession } from "../../../src/serve/spec-views/codex-sessions.ts";
import { feasibility, lines, providerLimitBash, S, sessionPath, T, writeSessions } from "../../helpers/codex-fixtures.ts";

const tempHome = () => mkdtempSync(join(tmpdir(), "codex-home-"));

describe("readCodexSession", () => {
  test("a thread's file under the home's sessions folder is read as text", () => {
    const home = tempHome();
    writeSessions(home, { [S]: feasibility.child });

    expect(readCodexSession(S, home)).toBe(lines(feasibility.child));
    expect(readCodexSession(T, home)).toBeUndefined();
  });

  test("a sessions folder that is a link is followed, as a shadow home reaches the shared sessions (AC-15)", () => {
    const shared = tempHome();
    const shadow = tempHome();
    writeSessions(shared, { [S]: feasibility.child });
    symlinkSync(join(shared, "sessions"), join(shadow, "sessions"));

    expect(readCodexSession(S, shadow)).toBe(lines(feasibility.child));
  });

  test("a step's session is read under its provider's shadow home, else its CODEX_HOME (AC-15)", () => {
    const own = tempHome();
    const shadow = tempHome();
    writeSessions(own, { [S]: feasibility.child });
    writeSessions(shadow, { [T]: feasibility.child });
    const providers = {
      a: { name: "a", tool: "codex", codexHome: own },
      b: { name: "b", tool: "codex", codexHome: own, shadowHome: shadow },
    } as const;

    expect(codexSessionReader("a", providers)(S)).toBe(lines(feasibility.child));
    expect(codexSessionReader("b", providers)(T)).toBe(lines(feasibility.child));
    expect(codexSessionReader("b", providers)(S)).toBeUndefined();
  });

  test("the home is CODEX_HOME, else .codex in the home folder", () => {
    expect(codexHome({ CODEX_HOME: "/somewhere/codex", HOME: "/home/x" })).toBe("/somewhere/codex");
    expect(codexHome({ HOME: "/home/x" })).toBe(join("/home/x", ".codex"));
    expect(codexHome({ CODEX_HOME: "", HOME: "/home/x" })).toBe(join("/home/x", ".codex"));
  });

  test("a thread with no file, a path, a directory, or an empty file gives undefined and never throws", () => {
    const home = tempHome();
    mkdirSync(join(home, sessionPath(T)), { recursive: true });
    writeFileSync(join(home, sessionPath(S)), "");

    expect(readCodexSession("01a10bd3-0000-7000-8000-000000000000", home)).toBeUndefined();
    expect(readCodexSession("../x", home)).toBeUndefined();
    expect(readCodexSession(T, home)).toBeUndefined();
    expect(readCodexSession(S, home)).toBeUndefined();
    expect(readCodexSession(S, join(home, "nowhere"))).toBeUndefined();
  });
});

// The same lookup `codex_session_file` makes in bash, for
// `codex_provider_limit`: both are run on each case, and each must find
// the session exactly when the case says it is there.
describe("a session is found here as provider-limit.sh finds it", () => {
  const found = (env: { HOME: string; CODEX_HOME?: string }, thread: string) => {
    const printed = providerLimitBash("codex_session_file", [thread], env);
    return {
      typescript: readCodexSession(thread, codexHome(env)),
      bash: printed ? readFileSync(printed, "utf-8") : undefined,
    };
  };
  const session = lines(feasibility.child);

  test("under CODEX_HOME, when it is set", () => {
    const codex = tempHome();
    const home = tempHome();
    writeSessions(codex, { [S]: feasibility.child });
    writeSessions(join(home, ".codex"), { [T]: feasibility.child });
    expect(found({ HOME: home, CODEX_HOME: codex }, S)).toEqual({ typescript: session, bash: session });
    expect(found({ HOME: home, CODEX_HOME: codex }, T)).toEqual({ typescript: undefined, bash: undefined });
  });

  test("under .codex in the home folder, when CODEX_HOME is not set", () => {
    const home = tempHome();
    writeSessions(join(home, ".codex"), { [S]: feasibility.child });
    expect(found({ HOME: home }, S)).toEqual({ typescript: session, bash: session });
  });

  test("nowhere, for a thread with no session", () => {
    const home = tempHome();
    writeSessions(home, { [S]: feasibility.child });
    expect(found({ HOME: home, CODEX_HOME: home }, T)).toEqual({ typescript: undefined, bash: undefined });
  });

  test("through a sessions folder that is a link", () => {
    const shared = tempHome();
    const shadow = tempHome();
    writeSessions(shared, { [S]: feasibility.child });
    symlinkSync(join(shared, "sessions"), join(shadow, "sessions"));
    expect(found({ HOME: tempHome(), CODEX_HOME: shadow }, S)).toEqual({ typescript: session, bash: session });
  });
});
