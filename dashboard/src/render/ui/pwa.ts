// What makes the dashboard installable: a web app manifest, the icons
// it names, the one icon iOS insists on, and a service worker.
//
// `pwa.ts` and not `manifest.ts` on purpose — "the manifest" in this
// codebase is a project's `.aide/project.yaml` (`parse-manifest.ts`,
// `ManifestData`, `projectManifest`), and two things called the
// manifest is one too many.
//
// Everything here is a string or a few bytes held in memory and served
// by `serve.ts`. `brand.ts` opens by saying why: nothing this site
// hands a browser is a file kept in sync by hand. A web app manifest
// cannot honour that literally — it is a resource at a URL by
// definition, and so are its icons and the worker's script. Computing
// them keeps what the rule is FOR (no build step, no asset pipeline,
// nothing that can drift from the source that generated it) while
// giving the browser the real URL and the real Content-Type it needs.
// The generated static site gets no manifest of its own: installing is
// something you do to the SERVED dashboard, which is where a reader
// who wants it already is.
import { Buffer } from "node:buffer";

import { t, type Language } from "../../i18n";
import { esc } from "./html.ts";
import { capitalizeFirst } from "../../messages/shared/written.ts";
import { appBadge, appIcon, appIconMaskable, MARK } from "./brand.ts";
import { LOADING_CSS, TOKENS_CSS } from "./css";
import { rasterizeIcon, rasterizeMark } from "./icon-png.ts";

/** The window's own colour, light and dark: what paints the title bar
 *  of an installed desktop app and the status bar on a phone. Both are
 *  `--bg` from `css.ts` — the page's background — written out again
 *  here because neither a `<meta>` tag nor a JSON field can read a CSS
 *  custom property. `test/pwa.test.ts` pins them to those tokens, so a
 *  palette change that forgets this file fails there rather than
 *  turning up as a seam across the top of the installed app. */
export const THEME_COLORS = { light: "#EFECE5", dark: "#1F1712" };
const ICON_GROUND = "#EFECE5";

/** The icons the manifest names. One SVG per purpose, which `"sizes":
 *  "any"` lets a launcher scale to whatever it is drawing, and PNGs
 *  drawn from those same SVGs at load: Chrome on Android offers an
 *  install rather than a shortcut only when the manifest has raster
 *  icons of 192 and 512 pixels and a maskable one. */
export const APP_ICON = appIcon(ICON_GROUND);
export const APP_ICON_MASKABLE = appIconMaskable(ICON_GROUND);
export const APP_ICON_PNG_192 = rasterizeIcon(APP_ICON, 192);
export const APP_ICON_PNG_512 = rasterizeIcon(APP_ICON, 512);
export const APP_ICON_MASKABLE_PNG_512 = rasterizeIcon(APP_ICON_MASKABLE, 512);
/** What a push notification names as its `badge` — the mark on
 *  transparency, at the size Android asks for. Not in the manifest: a
 *  badge is not an app icon, and nothing installs it. */
export const APP_BADGE_PNG_96 = rasterizeMark(appBadge(), 96);

/** Where the installed app is launched: an address of its own, which sends
 *  it on to the Running tab when the tab has a row, and to the Specs list
 *  when it has none. `/` is the Running tab; as the first page a browser tab
 *  loads, with no row, it gives way to the Specs list (`start-page.ts`). */
export const APP_START_ROUTE = "/app";

/** What a shortcut on the app's icon shows: the one icon the board has
 *  for itself, since no page has an icon of its own. */
const SHORTCUT_ICON = { src: "/icon-192.png", sizes: "192x192", type: "image/png" };

/** The manifest itself. `start_url` is the address above, with no query
 *  string; `id` stays `/`, so an app installed on `/` is the same app. */
export const webmanifest = (lang: Language): string =>
  JSON.stringify(
    {
      // The app's identity to the browser, so a later change of scope
      // does not read as a different app that has to be reinstalled.
      id: "/",
      name: "aide -board",
      short_name: "aide -board",
      description: t(lang, "pwa.tagline"),
      start_url: APP_START_ROUTE,
      scope: "/",
      // Without this it is a bookmark with an icon, not an app.
      display: "standalone",
      // Asks Chrome to fold the OS-drawn title bar into the page
      // itself, so the app's own header sits where that blank strip
      // would be instead of stacking under it (page.css, "Window
      // Controls Overlay"). Falls through to plain "standalone"
      // wherever it is not understood (any non-Chromium browser), so
      // an install elsewhere sees no change at all.
      display_override: ["window-controls-overlay", "standalone"],
      background_color: THEME_COLORS.light,
      theme_color: THEME_COLORS.light,
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        { src: "/icon-512.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        { src: "/icon-512-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
      ],
      // Shown on a long press of the app's icon. The New spec route is
      // written out: `NEW_SPEC_ROUTE` lives in a module that reaches
      // `shell.ts`, which imports this file, and this constant is
      // computed while the module loads. `test/pwa.test.ts` pins the two.
      shortcuts: [
        { name: t(lang, "shell.tabRunning"), url: "/", icons: [SHORTCUT_ICON] },
        { name: t(lang, "shell.tabSpecs"), url: "/specs", icons: [SHORTCUT_ICON] },
        { name: t(lang, "newSpec.pageTitle"), url: "/new", icons: [SHORTCUT_ICON] },
      ],
    },
    null,
    2,
  ) + "\n";

/** The manifest in English: the published copy, which no request asks for in a language. */
export const WEBMANIFEST = webmanifest("en");

/** iOS's home-screen icon, at the 180 pixels it asks for: Safari will
 *  not rasterize an SVG for `apple-touch-icon`. */
export const APPLE_TOUCH_ICON = rasterizeIcon(APP_ICON, 180);

/** What the worker answers a page load with when the server cannot be
 *  reached after a submission. The browser must not repeat that submission. */
const offlinePageIn = (lang: Language): string => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>aide -board — ${esc(t(lang, "pwa.notReachable"))}</title>
<style>
:root { color-scheme: light dark; background: ${THEME_COLORS.light}; }
@media (prefers-color-scheme: dark) { :root { background: ${THEME_COLORS.dark}; } }
body { font: 16px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  margin: 0; padding: 3rem 1.5rem; max-width: 32rem; }
</style>
</head>
<body>
<h1>${esc(capitalizeFirst(t(lang, "pwa.notReachable")))}</h1>
<p>${esc(t(lang, "pwa.notReachableBody"))}</p>
<p><a href="/">${esc(t(lang, "pwa.tryAgain"))}</a></p>
</body>
</html>
`;

const WAIT_PROBE_HEADER = "X-Aide-Wait-Probe";

/** Keep retrying the same address, with one request at a time. */
export const WAIT_SCRIPT = `
  const status = document.getElementById("connection-status");
  const retry = document.getElementById("connection-retry");
  let retryTimer;
  let fetching = false;
  let done = false;
  let slower = false;
  const slowTimer = setTimeout(() => {
    slower = true;
    status.textContent = SLOW_MESSAGE;
    retry.hidden = false;
  }, LEFT_MS);

  async function ask() {
    if (fetching || done) return;
    clearTimeout(retryTimer);
    fetching = true;
    try {
      await fetch(location.href, {
        cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(45000),
        headers: { "${WAIT_PROBE_HEADER}": "1" },
      });
      done = true;
      clearTimeout(slowTimer);
      location.reload();
    } catch {
      retryTimer = setTimeout(ask, slower ? 5000 : 1000);
    } finally {
      fetching = false;
    }
  }

  retry.addEventListener("click", event => {
    event.preventDefault();
    void ask();
  });
  void ask();
`;

/** JSON for a `<script>`: every `<` is escaped, so the markup it carries
 *  can never close the script it sits in. */
const scriptJson = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");

/** What the worker answers a page load with when the server has not
 *  answered within half a second: the spec page's loading element, with
 *  the board's own tokens and nothing fetched. The worker fills in
 *  `__HOST__` and `__LEFT_MS__` (the time left before showing the slow-connection message). */
const waitPageIn = (lang: Language): string => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>aide -board — ${esc(t(lang, "pwa.connectingTitle"))}</title>
<style>${TOKENS_CSS}${LOADING_CSS}
body { margin: 0; font-family: var(--sans); }
.pageloading { padding-inline: var(--sp-4); text-align: center; }
#connection-retry { color: var(--accent); }
</style>
</head>
<body>
<div class="pageloading" role="status">${MARK}<span id="connection-status">${esc(t(lang, "pwa.connecting", { host: "__HOST__" }))}</span>
<a id="connection-retry" href="" hidden>${esc(t(lang, "pwa.tryAgain"))}</a></div>
<script>(() => { const SLOW_MESSAGE = ${scriptJson(t(lang, "pwa.stillConnecting"))}; const LEFT_MS = __LEFT_MS__; ${WAIT_SCRIPT} })();</script>
</body>
</html>
`;

/** The service worker, as the browser will receive it.
 *
 *  It exists for four things: so the browser offers to install the
 *  page at all, so an installed app says something honest when the
 *  server is slow or not there (a wait page, then a not reachable
 *  page), and so a push from the server (a spec needs a person) is
 *  shown as a notification, which opens in the window already open. It caches NOTHING, and that is
 *  the design
 *  rather than an omission — every line of this dashboard is live
 *  state, and a queue served out of yesterday's storage would be worse
 *  than no app at all. */
export const serviceWorker = (lang: Language): string => `// Served from /sw.js — built in src/render/ui/pwa.ts.
const OFFLINE_PAGE = ${JSON.stringify(offlinePageIn(lang))};
const WAIT_PAGE = ${JSON.stringify(waitPageIn(lang))};
const WAIT_AFTER_MS = 500;
const SLOW_AFTER_MS = 30000;
const HTML = { "content-type": "text/html; charset=utf-8" };

// The addresses this worker answered with a wait page, and when. The next
// GET of one is the wait page's own reload: it goes straight to the server.
const waited = new Map();

const offlinePage = () => new Response(OFFLINE_PAGE, { status: 503, headers: HTML });

const waitPage = (url, startedAt) => {
  const now = Date.now();
  for (const [address, at] of waited) if (now - at >= SLOW_AFTER_MS) waited.delete(address);
  waited.set(url, now);
  const left = Math.max(0, SLOW_AFTER_MS - (now - startedAt));
  const html = WAIT_PAGE
    .replace("__HOST__", () => new URL(url).host)
    .replace("__LEFT_MS__", () => String(left));
  return new Response(html, { headers: HTML });
};

// Take over at once: there is no cached anything for an older copy to
// be holding on to, so nothing is gained by waiting for the old worker.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// A push from the server (a spec needs a person). Every push shows a
// notification, whatever it carries: iOS revokes a subscription that
// receives a push and shows nothing. No tag, so a second event about the
// same spec is a second notification and not a silent replacement.
self.addEventListener("push", (event) => {
  let n = {};
  try { n = event.data.json(); } catch (e) {}
  // No backticks in here: this whole worker is a template literal, and
  // one would end it.
  //
  // No icon: Android already draws the installed app's icon beside the
  // notification, and an icon here adds a second, larger copy at its
  // right edge. The badge is the small glyph in the status bar, which
  // Android draws as a white silhouette of whatever is opaque, so it
  // points at the mark on transparency and never at an app icon, whose
  // background rect would silhouette to a solid square.
  //
  // The number on the app's icon travels with the push: set when it
  // arrives, cleared at 0, left alone when the push carries none. It is
  // reached as self.navigator, and a device without the Badging API or one
  // that refuses the call still gets its notification.
  const nav = self.navigator;
  const badge = typeof n.waiting !== "number" || !nav || typeof nav.setAppBadge !== "function"
    ? Promise.resolve()
    : (n.waiting > 0 ? nav.setAppBadge(n.waiting) : nav.clearAppBadge()).catch(() => {});
  event.waitUntil(Promise.all([self.registration.showNotification(n.title || "aide -board", {
    body: n.body || "",
    badge: "/badge-96.png",
    data: { url: n.url || "/" },
  }), badge]));
});

// A tap opens the spec the notification is about, in the window of the
// board that is already open. Chrome allows one window action per tap, so
// once a window has been focused no new one is tried; a window that will
// not navigate stays where it was.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then(async (windows) => {
      const open = windows[0];
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      try { await open.navigate(url); } catch (e) {}
    }),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  // A successful wait-page probe earns one direct reload even after a long wait.
  if (request.method === "GET" && request.headers.get("${WAIT_PROBE_HEADER}") === "1") {
    event.respondWith(fetch(request).then((response) => {
      waited.set(request.url, Date.now());
      return response;
    }));
    return;
  }
  // Page loads only. An image or an API call that fails is the page's
  // own business, and answering one with HTML would lie about its type.
  if (request.mode !== "navigate") return;
  // A page load that is not a GET (a form posted by a button) must reach
  // the server once and never be raced.
  if (request.method !== "GET") {
    event.respondWith(fetch(request).catch(offlinePage));
    return;
  }
  const at = waited.get(request.url);
  waited.delete(request.url);
  if (at !== undefined && Date.now() - at < SLOW_AFTER_MS) {
    const startedAt = Date.now();
    event.respondWith(fetch(request).catch(() => waitPage(request.url, startedAt)));
    return;
  }
  const startedAt = Date.now();
  event.respondWith(new Promise((resolve) => {
    let settled = false;
    const settle = (answer) => { if (!settled) { settled = true; resolve(answer()); } };
    const timer = setTimeout(() => settle(() => waitPage(request.url, startedAt)), WAIT_AFTER_MS);
    fetch(request).then(
      (answer) => { clearTimeout(timer); settle(() => answer); },
      () => { clearTimeout(timer); settle(() => waitPage(request.url, startedAt)); },
    );
  }));
});
`;

/** The worker in English: the published copy, which no request asks for in a language. */
export const SERVICE_WORKER = serviceWorker("en");

/** The same eight answers as files, by the name they are served under —
 *  what a published copy of the site needs beside its pages, where no
 *  server stands in front to compute them. */
export const PWA_FILES: Readonly<Record<string, string | Buffer>> = {
  "manifest.webmanifest": WEBMANIFEST,
  "sw.js": SERVICE_WORKER,
  "icon-512.svg": APP_ICON,
  "icon-512-maskable.svg": APP_ICON_MASKABLE,
  "icon-192.png": APP_ICON_PNG_192,
  "icon-512.png": APP_ICON_PNG_512,
  "icon-512-maskable.png": APP_ICON_MASKABLE_PNG_512,
  "badge-96.png": APP_BADGE_PNG_96,
  "apple-touch-icon.png": APPLE_TOUCH_ICON,
};

/** The four elements that turn a page into something a browser offers
 *  to install. They go in every `<head>` the shell builds, beside
 *  `ICON_LINKS` and for the same reason: one place, every page. */
export const PWA_LINKS =
  `<link rel="manifest" href="/manifest.webmanifest">\n` +
  // iOS reads this and not the manifest's icons for "Add to Home Screen".
  `<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n` +
  `<meta name="theme-color" content="${THEME_COLORS.light}" media="(prefers-color-scheme: light)">\n` +
  `<meta name="theme-color" content="${THEME_COLORS.dark}" media="(prefers-color-scheme: dark)">`;

let readWaiting: (() => number) | null = null;

/** Set once at boot to count the specs that wait for a person; null on a
 *  generated page and in a test that boots no server. */
export function setWaitingCount(read: (() => number) | null): void {
  readWaiting = read;
}

/** How many specs wait for a person right now, or undefined when no count
 *  is known. */
export function readWaitingCount(): number | undefined {
  return readWaiting?.();
}

/** The count a page loads with, for `app-badge.ts` to read; "" when no
 *  count is known. */
export function waitingMeta(): string {
  const n = readWaitingCount();
  return n === undefined ? "" : `<meta name="aide-waiting" content="${n}">`;
}
