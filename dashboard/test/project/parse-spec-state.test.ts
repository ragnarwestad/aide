// ReadSpecState is the one reader of 4-status.json — this
// pins its shape and its "missing means null, never a fallback parse"
// contract.

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  currentAcceptancePhase,
  currentPhase,
  parseSpecStateText,
  readSpecState,
  type SpecState,
} from "../../src/project/parse-spec-state.ts";

let dir: string;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "parse-spec-state-"));
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("readSpecState", () => {
  test("null when there is no 4-status.json at all", () => {
    expect(readSpecState(join(dir, "does-not-exist"))).toBeNull();
  });

  test("null on invalid JSON, never a throw", () => {
    const d = mkdtempSync(join(tmpdir(), "parse-spec-state-bad-"));
    writeFileSync(join(d, "4-status.json"), "{not json");
    expect(readSpecState(d)).toBeNull();
    rmSync(d, { recursive: true, force: true });
  });

  test("reads every field back verbatim", () => {
    const d = mkdtempSync(join(tmpdir(), "parse-spec-state-full-"));
    const state = {
      completedPhases: ["create", "analyze", "implement"],
      archived: { date: "2026-08-20" },
      reopened: { date: "2026-08-23", boundaryCommit: "1d0fe79" },
      acceptanceCriteria: [{ task: "REQ-1: x", done: true }],
      phaseCounts: { "Phase 1: RED": { done: 1, total: 2 } },
    };
    writeFileSync(join(d, "4-status.json"), JSON.stringify(state));
    expect(readSpecState(d)).toEqual(state);
    rmSync(d, { recursive: true, force: true });
  });

  test("archived and reopened are null, not undefined, when absent", () => {
    const d = mkdtempSync(join(tmpdir(), "parse-spec-state-nulls-"));
    writeFileSync(
      join(d, "4-status.json"),
      JSON.stringify({
        completedPhases: [],
        archived: null,
        reopened: null,
        acceptanceCriteria: [],
        phaseCounts: {},
      }),
    );
    const state = readSpecState(d);
    expect(state?.archived).toBeNull();
    expect(state?.reopened).toBeNull();
    rmSync(d, { recursive: true, force: true });
  });

  test("missing array/object fields default to empty rather than throwing", () => {
    const d = mkdtempSync(join(tmpdir(), "parse-spec-state-partial-"));
    writeFileSync(join(d, "4-status.json"), JSON.stringify({}));
    const state = readSpecState(d);
    expect(state).toEqual({
      completedPhases: [],
      archived: null,
      reopened: null,
      acceptanceCriteria: [],
      phaseCounts: {},
    });
    rmSync(d, { recursive: true, force: true });
  });
});

// The branch reader (`BranchFileStepsChecker`) has `git show`
// output, not a file path — `parseSpecStateText` is `readSpecState`'s
// JSON-parsing core, pulled out so both readers share one parsing rule.
describe("parseSpecStateText", () => {
  test("reads every field back verbatim from a JSON string", () => {
    const state: SpecState = {
      completedPhases: ["create", "analyze"],
      archived: { date: "2026-08-20" },
      reopened: { date: "2026-08-23", boundaryCommit: "1d0fe79" },
      acceptanceCriteria: [{ task: "REQ-1: x", done: true }],
      phaseCounts: { "Phase 1: RED": { done: 1, total: 2 } },
    };
    expect(parseSpecStateText(JSON.stringify(state))).toEqual(state);
  });

  test("null on invalid JSON, never a throw", () => {
    expect(parseSpecStateText("{not json")).toBeNull();
  });

  test("missing array/object fields default to empty rather than throwing", () => {
    expect(parseSpecStateText("{}")).toEqual({
      completedPhases: [],
      archived: null,
      reopened: null,
      acceptanceCriteria: [],
      phaseCounts: {},
    });
  });

  test("null for a JSON array, the same answer as a missing file", () => {
    expect(parseSpecStateText("[]")).toBeNull();
  });

  test("a phase count that is not two numbers is dropped, so currentPhase does not throw", () => {
    const state = parseSpecStateText(
      JSON.stringify({ phaseCounts: { "Phase 1": null, "Phase 2": { done: "1", total: 2 }, "Phase 3": { done: 0, total: 1 } } }),
    )!;
    expect(state.phaseCounts).toEqual({ "Phase 3": { done: 0, total: 1 } });
    expect(currentPhase(state)).toBe("Phase 3");
    expect(currentAcceptancePhase(state)).toBeNull();
  });

  test("an acceptance row that is not an object with a task and a done flag is dropped", () => {
    const state = parseSpecStateText(
      JSON.stringify({ acceptanceCriteria: [null, { done: true }, { task: "AC-1: a", done: false }] }),
    )!;
    expect(state.acceptanceCriteria).toEqual([{ task: "AC-1: a", done: false }]);
  });
});

const emptyState = (): SpecState => ({
  completedPhases: [],
  archived: null,
  reopened: null,
  acceptanceCriteria: [],
  phaseCounts: {},
});

describe("currentPhase", () => {
  test("null with no Phase section at all", () => {
    expect(currentPhase(emptyState())).toBeNull();
  });

  test("the first section with an unfinished row", () => {
    const state = emptyState();
    state.phaseCounts = {
      "Phase 1: RED": { done: 2, total: 2 },
      "Phase 2: GREEN": { done: 1, total: 3 },
      "Phase 3: REFACTOR": { done: 0, total: 1 },
    };
    expect(currentPhase(state)).toBe("Phase 2: GREEN");
  });

  test('"done" once every phase section is finished', () => {
    const state = emptyState();
    state.phaseCounts = { "Phase 1: RED": { done: 1, total: 1 } };
    expect(currentPhase(state)).toBe("done");
  });

  test("falls through to the Acceptance criteria section once every other phase is finished", () => {
    const state = emptyState();
    state.phaseCounts = {
      "Phase 1: RED": { done: 1, total: 1 },
      "Acceptance criteria": { done: 0, total: 2 },
    };
    expect(currentPhase(state)).toBe("Acceptance criteria");
  });
});

describe("currentAcceptancePhase", () => {
  test("null when there is no Acceptance criteria section", () => {
    expect(currentAcceptancePhase(emptyState())).toBeNull();
  });

  test("null once every acceptance row is done", () => {
    const state = emptyState();
    state.phaseCounts = { "Acceptance criteria": { done: 2, total: 2 } };
    expect(currentAcceptancePhase(state)).toBeNull();
  });

  test("the heading, while a row is still open", () => {
    const state = emptyState();
    state.phaseCounts = {
      "Phase 1: RED": { done: 1, total: 1 },
      "Acceptance criteria": { done: 0, total: 2 },
    };
    expect(currentAcceptancePhase(state)).toBe("Acceptance criteria");
  });

  test("set even while an earlier phase is still current, unlike currentPhase", () => {
    const state = emptyState();
    state.phaseCounts = {
      "Phase 1: RED": { done: 0, total: 1 },
      "Acceptance criteria": { done: 0, total: 1 },
    };
    expect(currentPhase(state)).toBe("Phase 1: RED");
    expect(currentAcceptancePhase(state)).toBe("Acceptance criteria");
  });
});

// --- A Not verified row in 4-status.json ---------------------------

describe("a Not verified row in the state file", () => {
  test("the row's notVerified flag is read back, and its absence stays absent", () => {
    const parsed = parseSpecStateText(
      JSON.stringify({
        acceptanceCriteria: [
          { task: "AC-1: a", done: true, notVerified: true },
          { task: "AC-2: b", done: true },
        ],
      }),
    );
    expect(parsed?.acceptanceCriteria[0]?.notVerified).toBe(true);
    expect("notVerified" in parsed!.acceptanceCriteria[1]!).toBe(false);
  });

  test("currentPhase and currentAcceptancePhase read a phase counted done as finished", () => {
    // `phaseCounts` is written by the bash side, which counts the mark as done.
    const state = parseSpecStateText(
      JSON.stringify({ phaseCounts: { "Phase 1: RED": { done: 1, total: 1 }, "Acceptance criteria": { done: 2, total: 2 } } }),
    )!;
    expect(currentPhase(state)).toBe("done");
    expect(currentAcceptancePhase(state)).toBeNull();
  });
});
