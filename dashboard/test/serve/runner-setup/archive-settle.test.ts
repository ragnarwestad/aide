// A group Archive's follow-up that fails to write the group is logged, never
// left as a rejection nothing handles.

import { expect, test } from "bun:test";
import { settleArchivedGroup } from "../../../src/serve/runner-setup/step-done.ts";

test("a failed group write after an Archive settles is caught", async () => {
  let unhandled = 0;
  const count = () => { unhandled++; };
  process.on("unhandledRejection", count);
  try {
    const store = {
      get: () => ({ state: "done" }),
      executionGroups: { archiveSettled: () => { throw new Error("groups file could not be saved"); }, stop: () => {} },
    };
    settleArchivedGroup({ store } as never, { id: "j", project: "aide", specFolder: "1-a", executionGroupId: "g" } as never, Promise.resolve());
    await Bun.sleep(10);
  } finally { process.off("unhandledRejection", count); }
  expect(unhandled).toBe(0);
});
