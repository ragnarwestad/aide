import { expect, test } from "bun:test";
import { cancelLanding, readLandingCancelsFrom } from "../../../../src/serve/land-branch/cancel-landing.ts";
import { runScript } from "../../../../src/serve/land-branch/run-script.ts";
import type { LandingState } from "../../../../src/queue/landing/machine.ts";

test("Cancel remains in force between test commands and prevents retries", async () => {
  const id = "cancel-between-commands";
  const stages = new Map<string, LandingState | undefined>([[id, "testing"]]);
  const store = { get: (jobId: string) => ({ landing: stages.get(jobId) }), update: (jobId: string, patch: { landing?: LandingState }) => { stages.set(jobId, patch.landing); } };
  readLandingCancelsFrom(store);
  try {
    expect((await runScript(["/bin/sh", "-c", "exit 0"], "/tmp", 1000, id)).code).toBe(0);
    cancelLanding(store, id);
    await expect(runScript(["/bin/sh", "-c", "exit 0"], "/tmp", 1000, id)).rejects.toThrow("cancelled");
    await expect(runScript(["/bin/sh", "-c", "exit 0"], "/tmp", 1000, id)).rejects.toThrow("cancelled");
  } finally { readLandingCancelsFrom({ get: () => undefined }); }
});
