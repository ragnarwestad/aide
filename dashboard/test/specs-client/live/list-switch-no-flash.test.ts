// Going from the Specs list to the Jobs list draws a new page, and its first
// live redraw must not read the other list's rows as the rows it had: every
// job the Specs list did not hold would be marked as new and flash.

import { afterEach, beforeEach, expect, test } from "bun:test";
import { Window } from "happy-dom";
import type * as RowSwap from "../../../src/specs-client/row-swap/index.ts";
import { parseRowsInContext } from "../fixtures-tbody.ts";

const head = (key: string) =>
  `<tr class="spechead" id="spec-${key}" data-folder="${key}"><td>${key}</td></tr><tr class="specgap"><td></td></tr>`;
const list = (kind: "specs" | "jobs", keys: string[]) =>
  `<div class="tablewrap"><table class="speclist" data-list="${kind}"><tbody>${keys.map(head).join("")}</tbody></table></div>`;

let loads = 0;
let win: Window;
let mod: typeof RowSwap;
let answers: ((html: string) => Promise<void>)[] = [];
const saved: Record<string, unknown> = {};
const location = { pathname: "/specs", search: "", href: "http://dash.test/specs" };

beforeEach(async () => {
  win = new Window();
  parseRowsInContext(win);
  mod = await import(`../../../src/specs-client/row-swap/index.ts?load=${++loads}`);
  answers = [];
  for (const name of ["document", "location", "fetch"]) saved[name] = (globalThis as Record<string, unknown>)[name];
  Object.assign(globalThis, {
    document: win.document,
    location,
    fetch: () => new Promise((resolve) => {
      answers.push(async (html) => {
        resolve({ ok: true, text: async () => html });
        for (let i = 0; i < 20; i++) await Promise.resolve();
      });
    }),
  });
});

afterEach(async () => {
  Object.assign(globalThis, saved);
  await win.happyDOM.close();
});

test("the first redraw of a page reached from another list marks no row as new", async () => {
  win.document.body.innerHTML = `<main><div id="jobrows">${list("specs", ["aide/1", "aide/2"])}</div></main>`;
  const first = mod.swapRows();
  await answers[0]!(list("specs", ["aide/1", "aide/2"]));
  await first;

  // The page swap replaces <main>, and with it the list's own element.
  win.document.body.innerHTML = `<main><div id="jobrows">${list("jobs", ["aide/9", "aide/8", "aide/2"])}</div></main>`;
  location.pathname = "/jobs";
  const second = mod.swapRows();
  await answers[1]!(list("jobs", ["aide/9", "aide/8", "aide/2"]));
  await second;

  expect(win.document.querySelectorAll("tr.noticed").length).toBe(0);
});

test("a job added to a list the page already holds is still marked", async () => {
  win.document.body.innerHTML = `<main><div id="jobrows">${list("jobs", ["aide/2"])}</div></main>`;
  location.pathname = "/jobs";
  const first = mod.swapRows();
  await answers[0]!(list("jobs", ["aide/2"]));
  await first;
  const second = mod.swapRows();
  await answers[1]!(list("jobs", ["aide/9", "aide/2"]));
  await second;

  expect(win.document.getElementById("spec-aide/9")!.classList.contains("noticed")).toBe(true);
});
