import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Browser } from "playwright";
import { launchBrowser } from "../../helpers/setup/e2e-browser.ts";
import { queueHarness } from "../../helpers/queue-server.ts";
import { browserDeadline } from "../../helpers/browser-deadline.ts";

browserDeadline();
const harness = queueHarness("aide-scheduled-actions-");
let browser: Browser;
beforeAll(async () => { browser = await launchBrowser(); });
afterAll(async () => { await browser.close(); harness.cleanup(); });

const attempt = (id: string, name: string) => ({ id, project: "aide", specFolder: `schedule-${name}`, steps: ["schedule"], stepIndex: 0,
  state: "waiting", stopReason: "provider-limit", usageLimitWait: { until: "2027-01-01T00:00:00Z", resetKnown: true },
  timeoutSec: {}, permissionMode: {}, model: { schedule: "codex-fast" }, results: [], createdAt: "2026-11-01T00:00:00Z" });

test("a quota wait is cancelled from its row, and a cancelled run offers Start with Remove in its menu, and a failed one Remove alone", async () => {
  const { base } = harness.start({ queueMirror: JSON.stringify([attempt("old-report", "nightly"), { ...attempt("other-report", "other"), state: "failed" }]) });
  const page = await browser.newPage();
  try {
    await page.goto(`${base}/?state=all&open=aide/schedule-nightly@old-report,aide/schedule-other@other-report&live=0`);
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "OK", exact: true }).click();
    await page.waitForFunction(async () => (await (await fetch("/api/queue/old-report")).json()).job.state === "cancelled");
    await page.getByRole("button", { name: "Start", exact: true }).waitFor();
    expect(await page.getByRole("button", { name: "Start", exact: true }).count()).toBe(1);
    expect(await page.getByRole("button", { name: "Remove", exact: true }).count()).toBe(1);
    await page.getByLabel("More actions for", { exact: false }).click();
    await page.locator('button[data-ask="jobremove-old-report"]').click();
    await page.getByRole("dialog").getByRole("button", { name: "OK", exact: true }).click();
    await page.waitForFunction(async () => !!(await (await fetch("/api/queue/old-report")).json()).job.removedAt);
    await page.locator("[id=\"spec-aide/schedule-nightly@old-report\"]").waitFor({ state: "detached" });
  } finally { await page.close(); }
});
