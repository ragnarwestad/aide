import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { scriptArgv } from "../../integrations/script-argv.ts";
import { spawnEnv } from "../tool-path.ts";
import { stopGroup } from "../../integrations/signal-group.ts";

export interface ProcessHooks {
  started?: (pid: number) => void;
  ended?: (pid: number) => void;
}

export function scriptFor(name: string, opts: { beside?: string; override?: string } = {}): string {
  if (opts.override) return opts.override;
  if (opts.beside) {
    const sibling = join(opts.beside, name);
    if (existsSync(sibling)) return sibling;
  }
  const path = join(process.env.HOME || homedir(), ".local", "bin", name);
  return existsSync(path) ? path : name;
}

export async function runProcess(
  argv: string[],
  cwd: string,
  timeoutMs: number,
  extraEnv: Record<string, string> = {},
  hooks: ProcessHooks = {},
): Promise<ProcessResult> {
  const env = { ...spawnEnv(), ...extraEnv };
  return runBounded(scriptArgv(argv, env.PATH), cwd, timeoutMs, env, hooks);
}

export interface ProcessResult {
  code: number;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

/** Runs `cmd` as-is in a process group of its own and bounds it by
 *  `timeoutMs` until the process itself has exited, not until its output
 *  closes: a command can close both streams and keep running. Whatever
 *  the group left running is stopped before the output is read, since a
 *  leftover holding the pipes open would keep the read waiting. Without
 *  `env`, the command inherits the server's own environment. */
export async function runBounded(
  cmd: string[],
  cwd: string,
  timeoutMs: number,
  env?: Record<string, string | undefined>,
  hooks: ProcessHooks = {},
): Promise<ProcessResult> {
  const proc = Bun.spawn({ cmd, cwd, ...(env ? { env } : {}), stdout: "pipe", stderr: "pipe", detached: true });
  hooks.started?.(proc.pid);
  let timedOut = false;
  let stopping = () => {};
  const timer = setTimeout(() => {
    timedOut = true;
    stopping = stopGroup(proc.pid);
  }, timeoutMs);
  const stdout = new Response(proc.stdout).text();
  const stderr = new Response(proc.stderr).text();
  const code = await proc.exited;
  clearTimeout(timer);
  hooks.ended?.(proc.pid);
  const leftovers = stopGroup(proc.pid);
  const out = { code, stdout: await stdout, stderr: await stderr, timedOut };
  leftovers();
  stopping();
  return out;
}
