// The board registry: one entry per project/specFolder, persisted to a
// small JSON sidecar — loaded once at construction, kept in memory,
// written back on every change. It follows the pending-choice files'
// rules (`src/queue/store/pending-tables.ts`): a missing file is a first
// start; one that cannot be read or parsed is reported and not written
// for the life of the process; a failed write is reported until a later
// one succeeds. Memory keeps every entry either way, so Stop still finds
// the process it started.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import {
  clearStorageFault,
  isMissing,
  removeTemp,
  setStorageFault,
  storageReason,
} from "../../queue/store/storage-faults.ts";

// A board's lifecycle, not a queue job's: it shares two words with a
// job's state ("running", "failed") and nothing else. The field is
// named `status`, as it is stored in the registry file.
export type TestServerStatus = "starting" | "running" | "failed";

export interface TestServer {
  branch: string;
  commit: string;
  port: number;
  /** This server's own `Bun.spawn` pid for the round script itself —
   *  known from the instant it starts, and what `stopTestServer` sends
   *  `SIGTERM` to (negated, reaching the whole process group). Stays
   *  valid for the process's whole life, unlike `pid` below. */
  wrapperPid: number;
  /** The round's OWN "left running: pid $SERVER" pid, parsed from its
   *  log once it has finished seeding and draining every fixture spec.
   *  Display-only; absent for most of the "starting" window. */
  pid?: number;
  /** Set on an entry this server did not start but FOUND again after a
   *  restart (`recover.ts`): its wrapper is gone, so `wrapperPid` is
   *  the board's own process and the signal goes to it directly. */
  recovered?: boolean;
  url?: string;
  workDir: string;
  logPath: string;
  status: TestServerStatus;
  /** What was run to start it, as one line. */
  command?: string;
  error?: string;
  /** What the start printed last, in whole lines, behind the failure. */
  detail?: string;
  startedAt: string;
}

function parseTestServers(raw: unknown): Record<string, TestServer> {
  const out: Record<string, TestServer> = {};
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value === null || typeof value !== "object") continue;
    const v = value as Record<string, unknown>;
    if (
      typeof v.branch !== "string" ||
      typeof v.commit !== "string" ||
      typeof v.port !== "number" ||
      typeof v.wrapperPid !== "number" ||
      typeof v.workDir !== "string" ||
      typeof v.logPath !== "string" ||
      (v.status !== "starting" && v.status !== "running" && v.status !== "failed") ||
      typeof v.startedAt !== "string"
    ) {
      continue;
    }
    out[key] = {
      branch: v.branch,
      commit: v.commit,
      port: v.port,
      wrapperPid: v.wrapperPid,
      pid: typeof v.pid === "number" ? v.pid : undefined,
      recovered: v.recovered === true ? true : undefined,
      url: typeof v.url === "string" ? v.url : undefined,
      workDir: v.workDir,
      logPath: v.logPath,
      status: v.status,
      command: typeof v.command === "string" ? v.command : undefined,
      error: typeof v.error === "string" ? v.error : undefined,
      detail: typeof v.detail === "string" ? v.detail : undefined,
      startedAt: v.startedAt,
    };
  }
  return out;
}

export class TestServerStore {
  private readonly path: string | undefined;
  private readonly entries: Record<string, TestServer> = {};
  /** Set when the file could not be read: nothing is written to it. */
  private locked = false;

  constructor(opts: { path?: string } = {}) {
    this.path = opts.path;
    this.load();
  }

  private key(project: string, specFolder: string): string {
    return `${project}/${specFolder}`;
  }

  get(project: string, specFolder: string): TestServer | undefined {
    return this.entries[this.key(project, specFolder)];
  }

  /** Every tracked board, for the port-collision check. */
  all(): TestServer[] {
    return Object.values(this.entries);
  }

  /** Every tracked board WITH the project/specFolder it belongs to
   *  (the board-wide overview) — `all()` alone drops that half of
   *  the key. Splitting on the FIRST "/" is safe: `key()` above is the
   *  only place that builds this string, and every project name is a
   *  directory entry (never containing "/") additionally constrained to
   *  letters/digits/dot/dash/underscore when added by hand
   *  (`project-admin/manifest-io.ts`'s `NAME_RE`). */
  listAll(): { project: string; specFolder: string; entry: TestServer }[] {
    return Object.entries(this.entries).map(([key, entry]) => {
      const slash = key.indexOf("/");
      return { project: key.slice(0, slash), specFolder: key.slice(slash + 1), entry };
    });
  }

  set(project: string, specFolder: string, entry: TestServer): void {
    this.entries[this.key(project, specFolder)] = entry;
    this.persist();
  }

  delete(project: string, specFolder: string): void {
    delete this.entries[this.key(project, specFolder)];
    this.persist();
  }

  private load(): void {
    if (!this.path) return;
    try {
      const raw = JSON.parse(readFileSync(this.path, "utf-8")) as unknown;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        this.locked = true;
        setStorageFault({ file: this.path, store: "test-servers", action: "read", reason: "not a table of test servers" });
        return;
      }
      Object.assign(this.entries, parseTestServers(raw));
    } catch (error) {
      if (isMissing(error)) return;
      this.locked = true;
      setStorageFault({ file: this.path, store: "test-servers", action: "read", reason: storageReason(error) });
    }
  }

  private persist(): void {
    if (!this.path || this.locked) return;
    const tmp = `${this.path}.tmp`;
    try {
      mkdirSync(dirname(this.path), { recursive: true });
      writeFileSync(tmp, JSON.stringify(this.entries, null, 2));
      renameSync(tmp, this.path);
    } catch (error) {
      removeTemp(tmp);
      setStorageFault({ file: this.path, store: "test-servers", action: "write", reason: storageReason(error) });
      return;
    }
    clearStorageFault(this.path);
  }
}
