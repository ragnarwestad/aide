// The `serve.ts serve ...` command line entry point.

import { bindWarning } from "./queue-guard.ts";
import { convertProvidersAtBoot } from "./providers/convert-at-boot.ts";
import { createServer, type ServerOptions } from "./serve.ts";
import { lookupTailscaleName, parseArgs } from "./serve-helpers";

/** The options a server served from this command line starts with. */
export function serverOptionsFor(opts: ServerOptions): ServerOptions {
  // The one place the tool checks are turned on: a person serving the
  // board wants to know, on the page, whether each AI is usable here.
  return { ...opts, checkToolsOnStart: true, tailscaleName: lookupTailscaleName };
}

export function runCli() {
  const argv = process.argv.slice(2);
  if (argv[0] !== "serve") {
    console.error(
      "usage: serve.ts serve [--port N] [--bind ADDR]\n" +
        "                     [--mirror FILE] [--root DIR]\n" +
        "                     [--queue-mirror FILE] [--queue-projects a,b]\n" +
        "                     [--runner-bin PATH] [--pdf-bin PATH] [--result-dir DIR]\n" +
        "                     [--queue-config FILE] [--test-board SPEC]",
    );
    process.exit(2);
  }
  const opts = parseArgs(argv.slice(1));
  // Once, on the first start with providers: this command line is the one
  // place the board starts for real, so a test server never rewrites its files.
  convertProvidersAtBoot(opts);
  const s = createServer(serverOptionsFor(opts));
  console.log(`aide-dashboard serving ${opts.projectRoot ?? "no project root"} on :${s.port}`);
  const warning = bindWarning(opts.bindHost);
  if (warning) console.error(warning);
}
