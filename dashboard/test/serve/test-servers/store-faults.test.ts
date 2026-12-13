// A test-server registry file the board cannot read is reported and left
// as it is; a write that fails is reported until a later one succeeds.
// Memory keeps every entry either way.

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TestServerStore, type TestServer } from "../../../src/serve/test-servers/store.ts";
import { clearAllStorageFaults, storageFaults } from "../../../src/queue/store/storage-faults.ts";

const entry = (overrides: Partial<TestServer> = {}): TestServer => ({
  branch: "aide/150-x",
  commit: "abc123",
  port: 8801,
  wrapperPid: 111,
  workDir: "/tmp/aide-board-store-faults",
  logPath: "/tmp/aide-board-store-faults/board.log",
  status: "running",
  startedAt: "2026-09-09T00:00:00.000Z",
  ...overrides,
});

let dir: string;
let path: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "aide-board-store-faults-"));
  path = join(dir, "test-servers.json");
});
afterEach(() => {
  clearAllStorageFaults();
  rmSync(dir, { recursive: true, force: true });
});

describe("TestServerStore: a registry file it cannot read", () => {
  test("is left unchanged by a later set, and is named as a read fault", () => {
    const truncated = JSON.stringify({ "aide/a-spec": entry() }).slice(0, 40);
    writeFileSync(path, truncated);
    const store = new TestServerStore({ path });
    store.set("aide", "other-spec", entry({ port: 8802 }));
    expect(readFileSync(path, "utf-8")).toBe(truncated);
    expect(storageFaults()).toEqual([expect.objectContaining({ file: path, store: "test-servers", action: "read" })]);
    expect(store.get("aide", "other-spec")).toMatchObject({ port: 8802 });
  });

  test("a file that parses but is not a table is left unchanged too", () => {
    writeFileSync(path, "[]");
    const store = new TestServerStore({ path });
    store.set("aide", "other-spec", entry());
    expect(readFileSync(path, "utf-8")).toBe("[]");
    expect(storageFaults()).toEqual([expect.objectContaining({ file: path, store: "test-servers", action: "read" })]);
  });

  test("a missing file is a first start: no fault, and the first set writes it", () => {
    const store = new TestServerStore({ path });
    expect(storageFaults()).toEqual([]);
    store.set("aide", "150-x", entry());
    expect(new TestServerStore({ path }).get("aide", "150-x")).toEqual(entry());
  });
});

describe("TestServerStore: a write that fails", () => {
  test("is named as a write fault, keeps the entry in memory, and clears once a write succeeds", () => {
    const store = new TestServerStore({ path });
    mkdirSync(path);
    store.set("aide", "150-x", entry());
    expect(storageFaults()).toEqual([expect.objectContaining({ file: path, store: "test-servers", action: "write" })]);
    expect(store.get("aide", "150-x")).toEqual(entry());
    rmSync(path, { recursive: true });
    store.delete("aide", "150-x");
    expect(storageFaults()).toEqual([]);
  });
});
