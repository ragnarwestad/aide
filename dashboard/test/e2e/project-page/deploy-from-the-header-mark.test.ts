// The header's Deploy mark opens the same question as the Deploy tab, and
// OK queues a job and opens its row on the Running tab.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import type { Browser } from "playwright";
import { launchBrowser } from "../../helpers/setup/e2e-browser.ts";
import { setDeployWaiting } from "../../../src/render/ui/deploy-mark/index.ts";
import { browserDeadline } from "../../helpers/browser-deadline.ts";
import { heldDeployBoard, routeBoard } from "../../project/detail/project-detail-route-fixtures.ts";

browserDeadline();

let browser: Browser;
let base: string;

beforeAll(async () => {
  browser = await launchBrowser();
  base = heldDeployBoard("aide-deploy-mark-job-");
  setDeployWaiting(() => ({ project: "aide", commits: 1, branch: "main" }));
});

afterAll(async () => {
  setDeployWaiting(undefined);
  await browser.close();
  routeBoard.cleanup();
});

describe("Deploy from the header mark", () => {
  test("opens the shared question and OK queues the job (AC-1, AC-2)", async () => {
    const page = await browser.newPage();
    await page.goto(`${base}/specs?live=0`);
    await page.locator("header button.deploymark").click();
    const dialog = page.locator("dialog[open]");
    await dialog.getByText("Deploy aide?").waitFor({ state: "visible" });
    await dialog.getByRole("button", { name: "OK" }).click();
    await page.waitForURL((u) => u.pathname === "/" && u.hash.startsWith("#spec-aide/deploy:deploy@"), { timeout: 10_000 });
    const row = page.locator('tr[id^="spec-aide/deploy:deploy@"]');
    await row.waitFor({ state: "visible", timeout: 5000 });
    await row.locator('a[data-fold="open"]').click();
    await page.locator("tr.subrow[data-step]").first().waitFor({ state: "visible", timeout: 5000 });
    expect(await page.locator("tr.subrow[data-step]").count()).toBe(5);
    setDeployWaiting(() => ({ project: "aide", commits: 1, branch: "main", underWay: "running" }));
    await page.goto(`${base}/specs?live=0`);
    const mark = page.locator("header button.deploymark");
    expect(await mark.isDisabled()).toBe(true);
    await mark.evaluate((button: HTMLButtonElement) => button.click());
    expect(await page.locator("dialog[open]").count()).toBe(0);
    await page.close();
  });
});
