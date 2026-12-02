// The install log is written by deploy/install-after-merge.sh and read by
// the dashboard for its warning banner, so both have to name the same
// file: macOS's own log directory there, ~/.aide/dashboard/logs elsewhere.
// That the script writes where this says is run in
// test/deploy/install-after-merge.test.ts.

import { describe, expect, test } from "bun:test";
import { defaultInstallLog } from "../../../src/render/ui/header-notices.ts";

describe("where the install log is", () => {
  test("macOS keeps it in the user's log directory", () => {
    expect(defaultInstallLog("/Users/a", "darwin")).toBe("/Users/a/Library/Logs/aide-dashboard/install.log");
  });

  test("Linux keeps it beside the dashboard's own state", () => {
    expect(defaultInstallLog("/home/a", "linux")).toBe("/home/a/.aide/dashboard/logs/install.log");
  });
});
