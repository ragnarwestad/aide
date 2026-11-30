import { press, chosen, chosenSteps } from "../state";
import { addScripts, onBack } from "../spec-detail/open";
import { sameAddress, takesLink } from "./links";
import { isBoardPage, placePage, servedByAnother } from "./place";
import { rememberPage, rememberedPage } from "./remember";
export { PAGE_DRAWN, PAGE_FETCHING, PAGE_LEAVE } from "../../page-contract.ts";
import { PAGE_DRAWN, PAGE_FETCHING, PAGE_LEAVE } from "../../page-contract.ts";

export type SwapOptions = {
  history: "push" | "replace" | "none";
  keepScroll?: boolean;
  referrer?: "page" | "none";
  historyIndex?: number;
  remembered?: boolean;
};
type MountHooks = { unmount?: () => void; mount?: (options: { referrer: string; background: boolean }) => void };
let hooks: MountHooks = {};
let inFlight: AbortController | null = null;
const HISTORY_INDEX = "aidePageIndex";
let shownAddress = "";
let shownIndex = 0;
let restoringHistory = false;

function indexedState(index: number): Record<string, unknown> {
  const state = history.state;
  return { ...(state && typeof state === "object" ? state : {}), [HISTORY_INDEX]: index };
}

function restoreShownAddress(targetIndex: number | undefined): void {
  if (targetIndex !== undefined && targetIndex !== shownIndex) {
    restoringHistory = true;
    history.go(shownIndex - targetIndex);
    return;
  }
  history.pushState(indexedState(shownIndex), "", shownAddress);
}

/** How the leave guard answered: go on, keep the page, or give the answer
 *  up to a newer navigation that has taken the dialog over. */
type LeaveAnswer = "go" | "stay" | "dropped";

/** Asks the leave guard. A listener that cancels the event and calls
 *  `ask()` has opened a dialog, and the swap waits for its answer; one that
 *  cancels without asking refuses at once. */
function mayLeave(): Promise<LeaveAnswer> {
  return new Promise((resolve) => {
    let settled = false;
    let asked = false;
    const finish = (answer: LeaveAnswer) => { if (!settled) { settled = true; resolve(answer); } };
    const detail = {
      ask: () => { asked = true; },
      proceed: () => finish("go"),
      stay: () => finish("stay"),
      drop: () => finish("dropped"),
    };
    const allowed = document.dispatchEvent(new CustomEvent(PAGE_LEAVE, { cancelable: true, detail }));
    if (allowed) finish("go");
    else if (!asked) finish("stay");
  });
}

type DrawOptions = {
  history: SwapOptions["history"];
  historyIndex?: number;
  scroll: "top" | "kept" | { x: number; y: number };
  referrer: string;
  background: boolean;
  html: string;
};

function draw(next: Document, url: URL, options: DrawOptions): void {
  const keptScroll = options.scroll === "kept"
    ? { x: globalThis.scrollX ?? 0, y: globalThis.scrollY ?? 0, list: document.querySelector("#jobrows .tablewrap")?.scrollTop ?? 0 }
    : null;
  hooks.unmount?.();
  press.pressGen += 1;
  chosen.clear();
  chosenSteps.clear();
  if (options.history === "push") {
    shownIndex += 1;
    history.pushState(indexedState(shownIndex), "", url.href);
  } else if (options.history === "replace") history.replaceState(indexedState(shownIndex), "", url.href);
  else if (options.historyIndex !== undefined) shownIndex = options.historyIndex;
  placePage(document, next);
  if (options.html) addScripts(options.html);
  if (options.scroll !== "kept") {
    const point = options.scroll === "top" ? { x: 0, y: 0 } : options.scroll;
    globalThis.scrollTo?.(point.x, point.y);
    if (options.scroll === "top" && url.hash) {
      document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView();
    }
  }
  hooks.mount?.({ referrer: options.referrer, background: options.background });
  if (keptScroll) {
    globalThis.scrollTo?.(keptScroll.x, keptScroll.y);
    const list = document.querySelector("#jobrows .tablewrap");
    if (list) list.scrollTop = keptScroll.list;
  }
  document.dispatchEvent(new Event(PAGE_DRAWN));
  shownAddress = url.href;
}

/** The page the reader is leaving is kept, and the one asked for drawn at
 *  once from the copy kept of it, when there is one; returns that copy. */
function drawRememberedCopy(requestedUrl: URL, options: SwapOptions, referrer: string): Document | null {
  const elsewhere = !sameAddress(requestedUrl.href, shownAddress);
  if (elsewhere) rememberPage(shownAddress, document);
  const kept = options.remembered && elsewhere ? rememberedPage(requestedUrl.href) : null;
  const copy = kept && isBoardPage(kept, requestedUrl) ? kept : null;
  if (copy) {
    // The copy's Deploy mark is as old as the copy; the page being left
    // keeps its own up to date, so that one stands until the answer comes.
    const liveMark = document.querySelector("header .deploymark");
    const keptMark = copy.querySelector("header .deploymark");
    if (liveMark && keptMark) keptMark.replaceWith(copy.importNode(liveMark, true));
    draw(copy, requestedUrl, {
      history: options.history,
      historyIndex: options.historyIndex,
      scroll: "top",
      referrer,
      background: false,
      html: "",
    });
  }
  return copy;
}

/** The board page an answer carries, or null when the swap was abandoned
 *  meanwhile; throws for an answer that is no board page. */
async function boardPageFrom(
  response: Response, requestedUrl: URL, from: string, signal: AbortSignal,
): Promise<{ next: Document; finalUrl: URL; html: string } | null> {
  const contentType = response.headers.get("content-type") ?? "";
  const finalUrl = new URL(response.url || requestedUrl.href, from);
  if (!finalUrl.hash) finalUrl.hash = requestedUrl.hash;
  if (!response.ok || !contentType.includes("text/html") || finalUrl.origin !== location.origin) throw new Error("not a board page");
  const html = await response.text();
  if (signal.aborted) return null;
  const next = new DOMParser().parseFromString(html, "text/html");
  if (!isBoardPage(next, finalUrl)) throw new Error("not a board page");
  return { next, finalUrl, html };
}

export async function swapPage(target: string, options: SwapOptions): Promise<boolean> {
  if (typeof document.dispatchEvent !== "function" || typeof DOMParser === "undefined") {
    location.href = target;
    return true;
  }
  if (!shownAddress) shownAddress = location.href;
  const leave = await mayLeave();
  if (leave !== "go") {
    // A dropped swap leaves history to the navigation that took the dialog over.
    if (leave === "stay" && options.history === "none") restoreShownAddress(options.historyIndex);
    return false;
  }
  inFlight?.abort();
  const controller = new AbortController();
  inFlight = controller;
  const from = location.href;
  const requestedUrl = new URL(target, from);
  const referrer = options.referrer === "none" ? "" : from;
  const scroll = { x: globalThis.scrollX ?? 0, y: globalThis.scrollY ?? 0 };
  let copy: Document | null = null;
  try {
    const answer = fetch(requestedUrl, {
      cache: "no-store",
      headers: { accept: "text/html" },
      signal: controller.signal,
      referrerPolicy: options.referrer === "none" ? "no-referrer" : undefined,
    });
    copy = drawRememberedCopy(requestedUrl, options, referrer);
    document.dispatchEvent(new Event(PAGE_FETCHING));
    const page = await boardPageFrom(await answer, requestedUrl, from, controller.signal);
    if (!page) return false;
    const { next, finalUrl, html } = page;
    // A newer server drew it: loaded whole, so the script that runs it is the new one too.
    if (servedByAnother(document, next)) throw new Error("served by a newer server");
    draw(next, finalUrl, {
      history: copy && options.history !== "none" ? "replace" : options.history,
      historyIndex: options.historyIndex,
      scroll: copy ? "kept" : options.keepScroll ? scroll : "top",
      referrer,
      background: true,
      html,
    });
    return true;
  } catch (error) {
    if ((error as Error).name === "AbortError") return false;
    if (copy || options.history === "none") location.reload();
    else if (options.history === "replace") location.replace(target);
    else location.assign(target);
    return false;
  } finally {
    if (inFlight === controller) inFlight = null;
  }
}

export function bindPageSwap(doc: Document, nextHooks: MountHooks = {}): void {
  hooks = nextHooks;
  shownAddress = location.href;
  const stateIndex = history.state?.[HISTORY_INDEX];
  shownIndex = typeof stateIndex === "number" ? stateIndex : 0;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (typeof history.pushState === "function" && typeof history.replaceState === "function") {
    const pushState = history.pushState.bind(history);
    const replaceState = history.replaceState.bind(history);
    history.pushState = (data: unknown, unused: string, url?: string | URL | null) => {
      rememberPage(shownAddress, document);
      pushState(data, unused, url);
      shownAddress = location.href;
    };
    history.replaceState = (data: unknown, unused: string, url?: string | URL | null) => {
      rememberPage(shownAddress, document);
      replaceState(data, unused, url);
      shownAddress = location.href;
    };
  }
  doc.addEventListener("click", ((event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!link) return;
    const taken = takesLink(event, link, location.href);
    if (!taken) return;
    event.preventDefault();
    void swapPage(taken.url.href, { history: "push", keepScroll: sameAddress(taken.url.href, location.href), referrer: taken.referrer, remembered: true });
  }) as EventListener);
  globalThis.addEventListener?.("popstate", (event: Event) => {
    if (restoringHistory) {
      restoringHistory = false;
      return;
    }
    if (onBack()) {
      inFlight?.abort();
      inFlight = null;
      shownAddress = location.href;
      return;
    }
    const index = (event as PopStateEvent).state?.[HISTORY_INDEX];
    void swapPage(location.href, { history: "none", historyIndex: typeof index === "number" ? index : undefined, remembered: true });
  });
}
