// A failed install names its command, and keeps the end of what it printed,
// in whole lines, for the (?) behind the message.

import { afterEach, describe, expect, test } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { installCheckout } from "../../../src/serve/deployment";
import { outputTail } from "../../../src/format/output-tail.ts";

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

/** A checkout whose install command is `script`, written as a file. */
function checkout(script: string): { root: string; cmd: string } {
  const root = mkdtempSync(join(tmpdir(), "aide-install-says-"));
  dirs.push(root);
  mkdirSync(join(root, ".aide"), { recursive: true });
  const file = join(root, "install.sh");
  writeFileSync(file, `#!/bin/sh\n${script}\n`);
  chmodSync(file, 0o755);
  writeFileSync(join(root, ".aide", "config"), `AIDE_INSTALL_CMD=${file}\n`);
  return { root, cmd: file };
}

describe("an install that fails", () => {
  test("names its command and exit code, with its last lines of stderr as the detail (AC-6)", async () => {
    const lines = Array.from({ length: 12 }, (_, i) => `line ${i + 1}`).join("\\n");
    const { root, cmd } = checkout(`printf '${lines}\\n' >&2; exit 3`);
    const result = await installCheckout(root);
    expect(result).toMatchObject({ ok: false, error: { key: "landing.installCommandFailed", values: { command: cmd, code: 3 } } });
    expect(!result.ok && result.detail).toBe(Array.from({ length: 8 }, (_, i) => `line ${i + 5}`).join("\n"));
  });

  test("falls back to stdout when it wrote nothing to stderr", async () => {
    const { root } = checkout("echo 'npm ERR! missing script: install'; exit 1");
    const result = await installCheckout(root);
    expect(!result.ok && result.detail).toBe("npm ERR! missing script: install");
  });

  test("that cannot be started names its command, with the error as the detail", async () => {
    const root = mkdtempSync(join(tmpdir(), "aide-install-says-"));
    dirs.push(root);
    mkdirSync(join(root, ".aide"), { recursive: true });
    writeFileSync(join(root, ".aide", "config"), "AIDE_INSTALL_CMD=/no/such/install-program\n");
    const result = await installCheckout(root);
    expect(result).toMatchObject({ ok: false, error: { key: "landing.installCommandNotRun", values: { command: "/no/such/install-program" } } });
    expect(!result.ok && result.detail).toBeTruthy();
  });
});

describe("an install that runs past its timeout", () => {
  test("that ignores TERM is killed and reported as timed out", async () => {
    const { root } = checkout("trap '' TERM; sleep 300");
    const began = Date.now();
    const result = await installCheckout(root, 200);
    expect(Date.now() - began).toBeLessThan(8_000);
    expect(result).toMatchObject({ ok: false, error: { key: "landing.installCommandTimedOut" } });
  }, 15_000);

  test("that closes its output and keeps running is stopped at the timeout", async () => {
    const { root } = checkout("exec >/dev/null 2>&1\nsleep 300");
    const began = Date.now();
    const result = await installCheckout(root, 200);
    expect(Date.now() - began).toBeLessThan(8_000);
    expect(result).toMatchObject({ ok: false, error: { key: "landing.installCommandTimedOut" } });
  }, 15_000);

});

describe("an install that leaves a child running", () => {
  test("ends with its own exit, and the child holding its output open is stopped", async () => {
    const { root } = checkout("sleep 300 &\necho $! > \"$(dirname \"$0\")/pid\"\necho started");
    const began = Date.now();
    const result = await installCheckout(root, 30_000);
    expect(Date.now() - began).toBeLessThan(8_000);
    expect(result).toEqual({ ok: true });
    const pid = Number(readFileSync(join(root, "pid"), "utf-8"));
    await Bun.sleep(200);
    expect(() => process.kill(pid, 0)).toThrow();
  }, 15_000);
});

describe("outputTail", () => {
  test("keeps whole lines from the end, without colour codes, carriage returns or blank lines", () => {
    expect(outputTail("a\r\n\n\x1b[31mb\x1b[0m\rc\n", 2)).toBe("b\nc");
  });
});
