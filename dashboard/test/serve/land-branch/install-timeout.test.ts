// A landing that merges a code root runs the project's install with the
// timeout the server was configured with, not the installer's own default.

import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { formatSentence } from "../../../src/messages/format.ts";
import { landCtx, landingGit, landLogged } from "./landing-fixtures.ts";

const JOB = { id: "job-1", project: "aide", specFolder: "150-spec" };

describe("the install after a code root lands", () => {
  test("is stopped at the configured install timeout", async () => {
    const code = mkdtempSync(join(tmpdir(), "aide-landing-install-"));
    mkdirSync(join(code, ".aide"));
    writeFileSync(join(code, ".aide", "config"), "AIDE_INSTALL_CMD=sleep 2\n");
    const { ctx } = landCtx(landingGit().run, {
      queue: {
        get: () => undefined,
        update: () => {},
        transition: () => ({ ok: true }),
        branchesFor: () => [],
      },
      machineryProjectDir: () => code,
      queueInstallTimeoutMs: 200,
    });
    const logged = await landLogged(ctx, JOB, [{ root: code, url: "" }]);
    const stopped = formatSentence("en", { key: "landing.installCommandTimedOut", values: { command: "sleep 2", seconds: 0.2 } });
    expect(logged.some((line) => line.endsWith(` — ${stopped}`))).toBe(true);
  });
});
