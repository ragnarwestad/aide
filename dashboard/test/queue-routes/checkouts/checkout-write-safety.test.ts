import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  createServer,
} from "../../../src/serve/serve.ts";
import { parseArgs } from "../../../src/serve/serve-helpers";
import { checkoutSafetySuite } from "./checkout-safety-fixtures.ts";

/** The temp directories this suite makes for itself, outside the harness,
 *  cleared after each test, and the helpers that fill them. */
const { git, realProject, recording } = checkoutSafetySuite();

// The dashboard works in checkouts of its own.
//
// A run cut from the same checkout a person edits collides with those
// edits, and specs are archived with their code stranded on a branch.
// Everything that MUTATES a checkout resolves
// to a clone the dashboard owns; the person's own checkout at
// `<projectsRoot>/<project>` is what the display reads and nothing else.
//
// Real git here, unlike the rest of this suite: what is under test is
// which working tree a commit lands in, and a fake that ignores the
// directory it was handed could not tell the two apart.
//
// This file carries the write-direction tests — the flag and the two
// end-to-end saves. The checkout-freshness and checkout-listing
// tests are their own sibling files, sharing `git`,
// `realProject` and `recording` via ./checkout-safety-fixtures.ts.
describe("the dashboard works in checkouts of its own", () => {
  const AUTH = { "content-type": "application/json", accept: "application/json" };

  // Named on the command line, because the serving host is where these
  // clones actually take up disk and the default is a directory under
  // $HOME.
  test("the checkout root is a flag, and defaults to nothing the server invents", () => {
    expect(parseArgs(["--dashboard-checkouts", "/data/owned"]).dashboardCheckoutRoot).toBe(
      "/data/owned",
    );
    expect(parseArgs([]).dashboardCheckoutRoot).toBeUndefined();
  });

  // Eagerly, so no project ever pays a full clone inside
  // the request that first needs it.
  test("Add makes the dashboard's own checkout before anything asks for one", async () => {
    const { projectsRoot, site, owned } = realProject();
    const originOfSecond = join(projectsRoot, "..", "aide.git");
    const server = createServer({
      port: 0,
      mirrorPath: join(site, "runs.json"), queueMirrorPath: join(site, "queue.json"),
      projectRoot: projectsRoot, queueProjectRoot: projectsRoot, queueProjects: ["aide"], dashboardCheckoutRoot: owned,
    });
    try {
      const res = await fetch(`http://127.0.0.1:${server.port}/api/queue/projects`, {
        method: "POST",
        headers: AUTH,
        body: JSON.stringify({ name: "second", gitUrl: originOfSecond, codeLanding: "merge" }),
      });
      expect(res.status).toBe(200);
      expect(existsSync(join(owned, "second", "code", ".git"))).toBe(true);
    } finally {
      server.stop();
    }
  });

  // The person is mid-edit on a branch of their own when the dashboard
  // writes.
  test("a Save writes in the dashboard's own checkout and leaves the person's alone", async () => {
    const { projectsRoot, person, site, owned } = realProject();
    // A branch of their own and a half-written file: what a write in the
    // wrong checkout would trample.
    git(person, "switch", "-q", "-c", "wip");
    writeFileSync(join(person, "specs", "81-queue-and-runner", "1-description.md"), "# Mine, half-written\n");
    const before = git(person, "status", "--porcelain=v1", "--branch");
    const recorded = recording();
    const server = createServer({
      port: 0,
      mirrorPath: join(site, "runs.json"), queueMirrorPath: join(site, "queue.json"),
      projectRoot: projectsRoot, queueProjectRoot: projectsRoot, queueProjects: ["aide"], dashboardCheckoutRoot: owned, gitRun: recorded.run,
    });
    try {
      const res = await saveThroughTheForm(server.port);
      expect(res.status).toBe(200);
      expect(((await res.json()) as { ok?: boolean }).ok).toBe(true);
      // The dashboard's own copy carries the edit...
      const saved = join(owned, "aide", "code", "specs", "81-queue-and-runner", "1-description.md");
      expect(readFileSync(saved, "utf-8")).toContain("Saved by the dashboard");
      // ...and the person's half-written file is still theirs, on their
      // own branch, with nothing committed under them.
      expect(readFileSync(join(person, "specs", "81-queue-and-runner", "1-description.md"), "utf-8")).toBe(
        "# Mine, half-written\n",
      );
      expect(git(person, "status", "--porcelain=v1", "--branch")).toBe(before);
      // And nothing their directory was ever asked can CHANGE it.
      //
      // Read, it still is: the cache schedule asks the
      // person's spec folders read-only questions on a clock, outside any
      // request. What this test exists to prevent is a WRITE, and the
      // list below is every verb that would be one.
      const asked = recorded.calls
        .filter((c) => c.dir === person || c.dir.startsWith(`${person}/`))
        .map((c) => c.args.join(" "));
      expect(asked.length).toBeGreaterThan(0);
      const writes = ["checkout", "switch", "merge", "commit", "push", "add", "fetch", "reset", "clean"];
      expect(asked.filter((a) => writes.includes(a.split(" ")[0]!))).toEqual([]);
    } finally {
      server.stop();
    }
  });
});

/** A Save through the description form, not around it: the hidden
 *  `baseSha` is the commit the save compares against, and reading it off
 *  the page proves the form and the save agree about WHICH checkout that
 *  commit came out of. */
async function saveThroughTheForm(port: number | undefined): Promise<Response> {
  const form = await (
    await fetch(`http://127.0.0.1:${port}/specs/aide/81-queue-and-runner?tab=description`, {
      headers: {},
    })
  ).text();
  const baseSha = /name="baseSha" value="([^"]*)"/.exec(form)?.[1] ?? "";
  expect(baseSha).not.toBe("");
  return fetch(
    `http://127.0.0.1:${port}/api/queue/specs/aide/81-queue-and-runner/save`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      redirect: "manual",
      body: JSON.stringify({
        text: "# Queue - Description\n\n## Description\n\nSaved by the dashboard.\n",
        baseSha,
      }),
    },
  );
}
