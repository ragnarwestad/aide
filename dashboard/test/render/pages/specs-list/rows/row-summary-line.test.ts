import { describe, expect, test } from "bun:test";
import { renderSpecsRows } from "../../../../../src/render";
import { openKeys, row, specTarget, openRowsAt } from "../../fixtures.ts";
import { t } from "../../../../../src/i18n/index.ts";

// Split out of listing-and-units.test.ts by theme.
describe("one line per row for what is going on and what is next", () => {
  const target = specTarget;
  // Open: several of these read the button that names the next phase,
  // and since 2026-09-08 that button rides the caption line the fold
  // opens. The head line this describe is about is drawn the same way
  // either way.
  const rows = openRowsAt("2026-08-18T12:00:00Z");
  /** The FIRST line — the badge itself. Once nothing is
   *  running it carries the whole sentence. */
  const chip = (html: string) => {
    const head = html.match(/<tr class="[^"]*spechead[\s\S]*?<\/tr>\s*<tr class="specstate"[\s\S]*?<\/tr>/)?.[0] ?? "";
    const state = head.match(/<td[^>]*data-col="state"[\s\S]*?<\/td>/)?.[0] ?? "";
    return state.match(/<span class="badge b-[a-z]+"[^>]*>([^<]*)<\/span>/)?.[1] ?? "";
  };

  test("a spec with only archive left says so", () => {
    const html = rows(
      [row({ specFolder: "101-a", steps: ["implement"], state: "done" })],
      [target("101-a", { done: ["analyze", "implement"] })],
    );
    expect(chip(html)).toBe("Implemented");
    expect(html).toContain(">Archive</button>");
  });

  test("the state mark and title link follow the spec, without a Jobs button (AC-9, AC-10, AC-11, AC-12, AC-13)", () => {
    const withJobsList = [row({ specFolder: "101-a", steps: ["analyze"], state: "done" })];
    const withJobsTargets = [target("101-a", { done: ["analyze"], notVerified: 2 })];
    const withJobs = renderSpecsRows(
      withJobsList,
      { runnerAvailable: true, targets: withJobsTargets, openSpec: {}, filter: { open: openKeys(withJobsList, withJobsTargets) } },
      Date.parse("2026-08-18T12:00:00Z"),
    );
    expect(withJobs).toContain(">Idle<");
    expect(withJobs).toContain('/?q=aide%3A101');
    expect(withJobs).not.toContain(">Jobs</a>");

    const withoutJobsTargets = [target("102-b", { done: ["analyze"] })];
    const withoutJobs = renderSpecsRows(
      [],
      { runnerAvailable: true, targets: withoutJobsTargets, openSpec: {}, filter: { open: openKeys([], withoutJobsTargets) } },
      Date.parse("2026-08-18T12:00:00Z"),
    );
    expect(withoutJobs).not.toContain('/?q=aide%3A102');
  });

  // Which sentence a held-back archive gets is getSpecMessage's rule
  // (test/messages/specs/kind.test.ts); the row only has to say it, once.
  test("a held-back archive's reason is said on the row once", () => {
    for (const state of ["done", "failed"] as const) {
      const html = rows(
        [row({ specFolder: "101-a", steps: ["archive"], state })],
        [target("101-a", { archiveHeldBack: { reason: "the Slack webhook" } })],
      );
      expect(html).toContain(t("en", "list.archiveHeldBack", { step: "Archive", reason: "the Slack webhook" }));
      expect(html.match(/the Slack webhook/g)).toHaveLength(1);
    }
  });
});
