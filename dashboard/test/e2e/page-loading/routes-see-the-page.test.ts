// A browser test's `page.route` holds or slows a request to see what the
// page does meanwhile. The board's service worker takes over a page once it
// is installed, and when that happens after the route was set, the page's
// requests no longer reach the route: a held request goes through, and the
// test reads a page that has already moved on. Whether it had taken over by
// then was down to how busy the machine was. Every browser the tests launch
// blocks the worker.
import { expect, test } from "bun:test";
import type { Browser } from "playwright";
import { browserDeadline, withBrowser } from "../../helpers/browser-deadline.ts";
import { e2eBrowser } from "../../helpers/setup/e2e-browser.ts";
import { queueHarness } from "../../helpers/queue-server.ts";

browserDeadline();

const harness = queueHarness("aide-e2e-routes-see-the-page-");
let browser: Browser;
let base: string;

e2eBrowser(harness, (launched) => {
  browser = launched;
  base = harness.start().base;
});

test("a route set right after the page loads still sees its requests once a service worker could have taken over", async () => {
  const page = await browser.newPage();
  await withBrowser(page.goto(`${base}/specs`), "page.goto(/specs)");
  // Only the request this test sends: the page fetches the same address
  // on its own, and how often depends on how busy the machine is.
  const seen: string[] = [];
  await page.route((url) => url.pathname === "/api/deploy-mark" && url.searchParams.has("probe"), async (route) => {
    seen.push(route.request().url());
    await route.continue();
  });
  // Long enough for a worker the page registered to install and take over.
  await page
    .waitForFunction(() => navigator.serviceWorker?.controller != null, null, { timeout: 3_000 })
    .catch(() => {});
  await page.evaluate(() => fetch("/api/deploy-mark?probe=1").then(() => undefined));
  expect(seen).toHaveLength(1);
  await page.close();
});
