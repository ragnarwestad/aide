// The test board's own Run control: put the round's fixture specs
// through again, on this same board, without starting a new server.
//
// Before the fixtures go in again the board is put back where the round
// left it at the start: every live job is cancelled and the project's jobs
// dropped, and the two throwaway repositories (the fixture project and its
// specs) are brought back to their first commit — history and all, with a
// force-push, and the dashboard's own clones of them set to the same point.
// Not a new commit on top: a spec's phases are read from the runner's own
// commits in the specs repository's history, so a history that still held
// "Run /aide-implement for 01" would have the board refuse to analyze the
// 01 the next round creates.
//
// Not scoped to a project/specFolder, like `self-stop.ts`: a test board
// serves exactly one project, the round's own.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { groupAlive, isSignallablePid, signalGroup } from "../serve-helpers/signal-group.ts";
import { basename, join } from "node:path";
import { isRoundBoard } from "../../render/ui/board-info.ts";
import { configSpecsPath } from "../../project/discover/config.ts";
import type { RoutesContext } from "./";
import { json } from "../serve-helpers";
import { inFlight, writing } from "../../queue/queue.ts";
import type { Job } from "../../queue/queue.ts";
import { endStep } from "../../queue/runner/step-result.ts";
import { unfinishedWork, waitUntilEnded, type WaitSeams } from "../../queue/job-rules/work-ended.ts";
import { liveStartedGroups, noteStartedGroup } from "../../queue/job-rules/started-groups.ts";
import { isProvisionalKey } from "../../project/spec-names.ts";
import { CATCH_UP_LOCK_WAIT_MS, withCheckoutLock } from "../../git/checkout-lock/index.ts";

/** The folder a create job's spec can be queued under: its real
 *  "NN-slug", and only once the create's landing is over. The job
 *  learns its folder before its checkout moves, so the name alone does
 *  not say the landing has finished — and the queue refuses a step for
 *  the spec while it has not. */
export function settledCreateFolder(job: { specFolder: string; landing?: Job["landing"] }): string | undefined {
  if (isProvisionalKey(job.specFolder)) return undefined;
  if (job.landing) return undefined;
  return job.specFolder;
}

/** The direct-create endpoint's final folder, before the fixture's own
 *  workflow steps are queued. */
export function createdFolder(answer: Record<string, unknown>, slug: string): string {
  if (typeof answer.specFolder !== "string" || !answer.specFolder) {
    throw new Error(`create gave no spec folder for ${slug}`);
  }
  return answer.specFolder;
}

/** What a fixture's create has come to: its folder once landed, `failed`
 *  for a create the fixture expects to fail (`expected: "create-failed"`),
 *  nothing while it goes on. A create that ends any other way than the
 *  fixture says is the round's own error, named. */
export function createEnd(
  spec: Pick<RoundSpec, "slug" | "expected">,
  job: { specFolder: string; state: string; landing?: Job["landing"] },
): { folder: string } | { failed: true } | undefined {
  const folder = settledCreateFolder(job);
  const meantToFail = spec.expected === "create-failed";
  if (folder) {
    if (meantToFail) throw new Error(`${spec.slug} was meant to fail its create, and made ${folder}`);
    return { folder };
  }
  if (job.state === "failed" || job.state === "cancelled" || job.state === "waiting") {
    if (meantToFail && job.state === "failed") return { failed: true };
    throw new Error(`create ${job.state} for ${spec.slug}`);
  }
  return undefined;
}

/** What the spec's row is expected to show once the round is over
 *  (`dashboard/test/round/run` reads it back and compares): the job's
 *  state, its stop reason when stopped, and the message — a message
 *  KEY when the board wrote one (`runner.notAnalyzed`), or a piece
 *  of the sentence when the runner script's own English is the text. */
export interface RoundExpect {
  state?: string;
  stopReason?: string;
  message?: string;
  /** The `terminalReason` a named STEP's own result must carry. The one
   *  way a fixture whose point is a refusal can say so: a step the
   *  archive gates turned away ends the job `done` with nothing
   *  archived, which is the same end state a step that never ran at all
   *  leaves — `state` and `expected` cannot tell the two apart. */
  stepReason?: { step: string; terminalReason: string };
}

/** One fixture spec of a round, and how far it has got. A round is a test
 *  board's pass over its fixture specs (`test/round/specs/`): the board
 *  creates each through `/api/queue/create` and queues its own steps, with
 *  `test/round/run` a thin shell around it. */
export interface RoundSpec {
  slug: string;
  title: string;
  steps: string[];
  expected: string;
  dependsOn: string[];
  /** A tighter time limit for every step of this spec, in seconds —
   *  the one way a fixture can make the runner's clock the outcome. */
  timeoutSec?: number;
  expect?: RoundExpect;
  /** The create goes through the model, as New spec's "let AI formulate
   *  acceptance criteria" box asks; without it the board writes the
   *  folder itself and the stand-in is never asked. */
  aiCreate?: boolean;
  /** Another fixture, by the number in its file name, whose job must have
   *  settled before this one's steps are queued: the one way a fixture can
   *  find another's work already on the default branch. */
  after?: string;
  /** The `NN-slug` folder the create step made — absent until it has. */
  folder?: string;
  /** Set when the create ended without a spec, as a fixture with
   *  `expected: "create-failed"` says it must. */
  createFailed?: boolean;
}

/** Where a test board's round is, and its fixture specs. */
export interface RoundState {
  /** `idle` until the first press; `resetting` while the board is being put
   *  back; `queueing` while the fixtures go in one by one; `running` once
   *  every spec's own steps are in the queue and until the queue has
   *  drained — the round's checkouts follow origin meanwhile, the way the
   *  specs cron does on the serving host; `done` after that; `failed` with
   *  `error` when a step of this route's own could not be done. */
  stage: "idle" | "resetting" | "queueing" | "running" | "done" | "failed";
  startedAt?: string;
  error?: string;
  specs: RoundSpec[];
}

/** One test board's round progress, held by its routes' context. */
export interface RoundProgress { current: RoundState }

export function createRoundProgress(): RoundProgress {
  return { current: { stage: "idle", specs: [] } };
}

/** Where the fixtures live: beside the code that is being served, so a
 *  branch under test carries its own — the same `dashboard/test/round/
 *  specs` the script reads. `roundFixturesDir` overrides it (a test
 *  seam). */
function fixturesDir(ctx: RoutesContext): string {
  return ctx.opts.roundFixturesDir ?? join(import.meta.dir, "..", "..", "..", "test", "round", "specs");
}

/** `undefined` for a path that is not this route's own, so it joins the
 *  same `??`-chain `handleRoutes()`'s dispatcher already is. */
export function selfRunRoute(ctx: RoutesContext, req: Request, path: string): Response | null {
  if (path !== "/api/self-run") return null;
  // An ordinary (prod) server never draws the Run button, but a request
  // can be sent by hand regardless of what the page draws.
  if (!ctx.boardInfo) return new Response("not a test board", { status: 404 });
  const { current } = ctx.roundProgress;
  if (req.method === "GET") return json(current);
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  // A board started from a spec's branch previews that spec: the round
  // script seeds its fixtures through this same route ONCE, when the
  // board comes up, and no press after that runs them again — the page
  // draws no Run button there, and a press sent by hand is refused.
  if (!isRoundBoard(ctx.boardInfo) && current.stage !== "idle") return new Response("not a round board", { status: 404 });
  // A running round can be pressed over — that is what cancels it and
  // starts again; one still being put back or queued cannot.
  if (current.stage === "resetting" || current.stage === "queueing") {
    return json({ error: "a round is already being queued", stage: current.stage }, 409);
  }
  // The round takes minutes to queue (each create has to land before
  // the next fixture can name it as a dependency), so the answer is
  // "started", at once; `GET /api/self-run` says how far it has come.
  void runRound(ctx);
  return json({ ok: true, stage: "resetting" });
}

async function runRound(ctx: RoutesContext): Promise<void> {
  const progress = ctx.roundProgress;
  progress.current = { stage: "resetting", startedAt: new Date().toISOString(), specs: [] };
  const project = [...ctx.allowed][0];
  if (!project) {
    progress.current = { ...progress.current, stage: "failed", error: "this board serves no project" };
    return;
  }
  try {
    // The checkout the round made and the runs branch from — not the
    // dashboard's own landing clone, which follows origin by itself
    // the next time a landing fetches it.
    const code = ctx.displayProjectDir(project);
    // Its specs the way a run finds them: `.aide/config`'s
    // AIDE_SPECS_PATH, else the project's own specs/ — a repository of
    // its own on a round, and reset on its own; inside the code
    // repository (no round does this) the code reset already covers it.
    const specs = configSpecsPath(code) ?? join(code, "specs");
    const ownRepo = (await ctx.specsRoot(specs)) !== (await ctx.specsRoot(code));
    await cancelLiveJobs(ctx.queue, project);
    ctx.queue.dropProject(project);
    // The last round's failed create is a message on the Specs list until
    // it is dismissed; the round makes a new one each time.
    for (const r of ctx.push.failedCreates.list()) if (r.project === project) ctx.push.failedCreates.dismiss(r.id);
    await resetRepo(ctx, code, "baseline");
    if (ownRepo) await resetRepo(ctx, specs, null);
    // The dashboard's own clones AFTER both origins are back at their
    // start: a clone can appear at any moment (`ensureCheckout` runs on
    // its own clock) and one made a moment before a branch was deleted
    // on origin still carries it as `origin/aide/*`.
    const ownedCode = ctx.machineryProjectDir(project);
    for (const owned of [ownedCode === code ? undefined : ownedCode, ctx.ownedSpecsRoot(project)]) {
      if (owned) await resetOwned(ctx, owned);
    }
    ctx.invalidateScan();
    progress.current = { ...progress.current, stage: "queueing", specs: readFixtures(fixturesDir(ctx)) };
    await queueFixtures(ctx, project, progress.current.specs, specs);
    progress.current = { ...progress.current, stage: "running" };
    await followUntilDrained(ctx, project, [specs, code]);
    progress.current = { ...progress.current, stage: "done" };
  } catch (e) {
    progress.current = { ...progress.current, stage: "failed", error: e instanceof Error ? e.message : String(e) };
  }
}

/** Every job the project still holds is ended the way the Cancel button
 *  ends one, and the round waits until no landing runs and every group
 *  the project's steps started has exited, an earlier press's included,
 *  before the repos are touched. A wait that runs out throws. */
export async function cancelLiveJobs(
  queue: Pick<RoutesContext["queue"], "list" | "transition">, project: string, seams: WaitSeams = {},
): Promise<void> {
  for (const job of queue.list()) {
    if (job.project !== project) continue;
    if (job.state !== "queued" && job.state !== "running") continue;
    const pgid = job.pgid; // the step's end clears it from the record
    const ended = { finishedAt: new Date().toISOString(), error: undefined, errorReason: undefined };
    const result = endStep(queue, job.id, "cancel", ended);
    if (!result.ok) continue;
    signalGroup(pgid);
    // Kept whether or not the signal went: a refusal is no proof of exit.
    if (isSignallablePid(pgid)) noteStartedGroup(project, pgid);
  }
  const left = () => stillGoing(queue.list(), project, seams.alive ?? groupAlive, writing);
  await waitUntilEnded(left, seams.limitMs ?? 30_000, "the cancelled work");
}

/** The project's jobs `busy` says are still going, and every process
 *  group its steps started (or a job still carries) that is alive. */
function stillGoing(jobs: Job[], project: string, alive: (pgid: number) => boolean, busy: typeof writing): string[] {
  for (const j of jobs) if (j.project === project && isSignallablePid(j.pgid)) noteStartedGroup(project, j.pgid);
  return unfinishedWork(jobs, project, liveStartedGroups(project, alive), () => true, busy);
}

/** What the round's git needs of the routes' context. */
type RoundGit = Pick<RoutesContext, "gitRun">;
type Wait = (ms: number) => Promise<void>;

/** One git command, run once: every sequence below runs under the
 *  checkout's lock, so no run and no catch-up of the dashboard's own
 *  moves the checkout at the same time. */
async function gitOrThrow(ctx: RoundGit, at: string, args: string[], timeoutMs = 20_000): Promise<string> {
  const r = await ctx.gitRun(at, args, timeoutMs);
  if (r.code === 0) return r.stdout;
  throw new Error(`git ${args.join(" ")} in ${at}: ${(r.stderr ?? r.stdout).trim()}`);
}

/** `move` under `dir`'s checkout lock, the runner's own; a wait that runs
 *  out ends the round, naming the lock. */
async function underCheckoutLock(dir: string, move: () => Promise<void>, wait?: Wait): Promise<void> {
  const held = await withCheckoutLock(dir, move, wait ? { wait } : {});
  if (!held.locked) throw new Error(`the wait for the checkout's lock at ${held.lock} ran out`);
}

/** Every ref that can still reach the old history has to go, not the
 *  branches alone: the runner reads a spec's completed steps with
 *  `git log --all`, and a remote-tracking `origin/aide/*` left behind
 *  by a branch deleted on origin still reaches every commit the last
 *  round made — which is how a fresh 01 read as already implemented. */
async function dropRunBranches(ctx: RoundGit, at: string): Promise<void> {
  const run = (args: string[], timeoutMs?: number) => gitOrThrow(ctx, at, args, timeoutMs);
  const local = (await run(["branch", "--list", "--format=%(refname:short)", "aide/*"]))
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const trees = (await run(["worktree", "list", "--porcelain", "-z"])).split("\0\0");
  for (const tree of trees) {
    const fields = tree.split("\0");
    if (!fields.some((field) => field.startsWith("branch refs/heads/aide/"))) continue;
    const path = fields.find((field) => field.startsWith("worktree "))?.slice(9);
    if (path) await run(["worktree", "remove", "--force", path]);
  }
  await run(["worktree", "prune"]);
  if (local.length) await run(["branch", "-D", "-q", ...local]);
  await run(["fetch", "-q", "--prune", "origin"], 30_000);
  const tracking = (await run(["for-each-ref", "--format=%(refname)", "refs/remotes/origin/aide/"]))
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  for (const ref of tracking) await run(["update-ref", "-d", ref]);
}

/** The dashboard's own clone (where the landings merge) set hard to
 *  origin's main, under the same per-root lock the landings take, so no
 *  landing merges into it while it is being put back. */
async function resetOwned(ctx: RoutesContext, owned: string): Promise<void> {
  if (!existsSync(join(owned, ".git"))) return;
  await ctx.mergeLock.run(owned, () =>
    underCheckoutLock(owned, async () => {
      await gitOrThrow(ctx, owned, ["fetch", "-q", "--prune", "origin"], 30_000);
      await gitOrThrow(ctx, owned, ["checkout", "-q", "main"]);
      await gitOrThrow(ctx, owned, ["reset", "-q", "--hard", "origin/main"]);
      await dropRunBranches(ctx, owned);
    }),
  );
}

/** The repository back to `base` — the `baseline` tag the round stamps
 *  on the fixture project, or the specs repo's own first commit — on
 *  `main`, force-pushed, with every `aide/*` branch the runs left
 *  deleted on origin and here. `reset --hard` leaves ignored files
 *  alone, so the project's `.aide/config` stays. Under the checkout's
 *  lock, since the runs branch from this checkout. */
export async function resetRepo(ctx: RoundGit, dir: string, base: string | null, wait?: Wait): Promise<void> {
  const run = (args: string[], timeoutMs?: number) => gitOrThrow(ctx, dir, args, timeoutMs);
  await underCheckoutLock(dir, async () => {
    await run(["checkout", "-q", "main"]);
    const target = base ?? (await run(["rev-list", "--max-parents=0", "main"])).trim().split("\n").pop()!;
    await run(["reset", "-q", "--hard", target]);
    await run(["push", "-q", "--force", "origin", "main"], 30_000);
    const remote = (await run(["ls-remote", "--heads", "origin", "refs/heads/aide/*"], 20_000))
      .split("\n")
      .map((l) => l.split("\t")[1] ?? "")
      .filter((r) => r.startsWith("refs/heads/aide/"))
      .map((r) => r.slice("refs/heads/".length));
    if (remote.length) await run(["push", "-q", "origin", "--delete", ...remote], 30_000);
    await dropRunBranches(ctx, dir);
  }, wait);
}

/** What the specs cron does on the serving host every two minutes, and
 *  what the script's own drain loop did: the round's checkouts follow
 *  origin while the queue works, so a spec's state (read from the
 *  checkout a person looks at) catches up with what a landing pushed —
 *  a dependency on an archived spec is answered from there. Until no
 *  job of the project is in flight and every process group its steps
 *  started has exited; a wait that runs out throws, naming what is still going. */
export async function followUntilDrained(
  ctx: Pick<RoutesContext, "queue" | "gitRun" | "invalidateScan">, project: string, dirs: string[], seams: WaitSeams = {},
): Promise<void> {
  const left = () => stillGoing(ctx.queue.list(), project, seams.alive ?? groupAlive, inFlight);
  try {
    const between = () => pullDisplay(ctx, dirs);
    await waitUntilEnded(left, seams.limitMs ?? 30 * 60_000, "the round's work", { pollMs: seams.pollMs ?? 5000, between });
  } finally {
    await pullDisplay(ctx, dirs);
    ctx.invalidateScan();
  }
}

/** A fast-forward of the checkouts a person looks at, each under its
 *  lock; a checkout that cannot fast-forward, or whose lock stays held,
 *  is left as it is — the next pull may. */
async function pullDisplay(ctx: RoundGit, dirs: string[]): Promise<void> {
  for (const dir of dirs) {
    await withCheckoutLock(dir, () => ctx.gitRun(dir, ["pull", "-q", "--ff-only"], 30_000), {
      waitMs: CATCH_UP_LOCK_WAIT_MS,
    });
  }
}

/** The fixtures in file-name order: `<slug>.json` beside `<slug>.md`. A
 *  fixture names a dependency by the NUMBER in its file name ("01"),
 *  since the folder that number becomes is only decided when the spec
 *  is created. */
export function readFixtures(dir: string): RoundSpec[] {
  if (!existsSync(dir)) throw new Error(`no fixtures at ${dir}`);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const slug = basename(f, ".json");
      const meta = JSON.parse(readFileSync(join(dir, f), "utf8")) as {
        title: string;
        steps: string[];
        expected: string;
        dependsOn?: string[];
        timeoutSec?: number;
        expect?: RoundExpect;
        aiCreate?: boolean;
        after?: string;
      };
      return {
        slug,
        title: meta.title,
        steps: meta.steps,
        expected: meta.expected,
        dependsOn: meta.dependsOn ?? [],
        ...(typeof meta.timeoutSec === "number" ? { timeoutSec: meta.timeoutSec } : {}),
        ...(meta.expect ? { expect: meta.expect } : {}),
        ...(meta.aiCreate ? { aiCreate: true } : {}),
        ...(meta.after ? { after: meta.after } : {}),
      };
    });
}

/** One fixture's create request, with what New spec posts by default:
 *  acceptance ticking required. A create request that leaves it out is
 *  "not required", and a fixture about an unticked row then shows no
 *  hold to tick. */
export function fixtureCreateBody(
  project: string,
  spec: RoundSpec,
  description: string,
  dependsOn: string[],
): Record<string, unknown> {
  return {
    project,
    title: spec.title,
    description,
    acceptanceRequired: true,
    ...(spec.aiCreate ? { aiFormulateAcceptance: true } : {}),
    ...(dependsOn.length ? { dependsOn } : {}),
  };
}

/** Through the board's own HTTP API, the same two calls the script made
 *  — so a fixture reaches the queue exactly as a spec made on the New
 *  spec page does, refusals included. */
async function queueFixtures(ctx: RoutesContext, project: string, specs: RoundSpec[], specsDir: string): Promise<void> {
  const base = `http://127.0.0.1:${ctx.serverPort()}`;
  const headers: Record<string, string> = { "content-type": "application/json", accept: "application/json" };
  const api = async (path: string, body: unknown): Promise<Record<string, unknown>> => {
    const res = await fetch(`${base}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
    const answer = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error(`${path} refused: ${String(answer.error ?? res.status)}`);
    return answer;
  };
  const dir = fixturesDir(ctx);

  // One fixture's own direct create, then its own steps once the final
  // folder has been pulled into the board's checkout.
  const runFixture = async (spec: RoundSpec): Promise<void> => {
    const dependsOn = spec.dependsOn.map((dep) => {
      const made = specs.find((s) => s.slug.startsWith(`${dep}-`))?.folder;
      if (!made) throw new Error(`no folder yet for dependency ${dep} of ${spec.slug}`);
      return made;
    });
    const description = readFileSync(join(dir, `${spec.slug}.md`), "utf8");
    const created = await api("/api/queue/create", fixtureCreateBody(project, spec, description, dependsOn));
    spec.folder = createdFolder(created, spec.slug);
    // Direct creation pushed the folder into the specs repository. Pull it
    // into the checkout the board reads before asking for its steps.
    await pullDisplay(ctx, [specsDir]);
    ctx.invalidateScan();
    if (spec.after) {
      const other = specs.find((s) => s.slug.startsWith(`${spec.after}-`));
      const waitUntil = Date.now() + 600_000;
      while (other?.folder && !jobSettled(ctx.queue.list(), other.folder)) {
        if (Date.now() > waitUntil) throw new Error(`${spec.slug} waited ten minutes for ${other.slug}`);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
    await api("/api/queue", {
      project,
      specFolder: spec.folder,
      steps: spec.steps,
      ...(spec.timeoutSec !== undefined ? { timeoutSec: spec.timeoutSec } : {}),
    });
  };

  // One fixture at a time, in the fixtures' own order, so direct creation
  // assigns the same numbers every time and dependencies can name folders
  // already created earlier in the list.
  for (const spec of fixtureOrder(specs)) await runFixture(spec);
}

/** The order the round creates its fixtures in: the fixtures' own, which
 *  is also the order their numbers come out in. A fixture that depends on
 *  one listed after it could never be created, so it is refused by name. */
export function fixtureOrder(specs: RoundSpec[]): RoundSpec[] {
  specs.forEach((spec, i) => {
    for (const dep of spec.dependsOn) {
      const at = specs.findIndex((s) => s.slug.startsWith(`${dep}-`));
      if (at < 0) throw new Error(`no fixture found for dependency ${dep} of ${spec.slug}`);
      if (at > i) throw new Error(`${spec.slug} depends on ${specs[at]!.slug}, which comes after it`);
    }
    if (spec.after) {
      const at = specs.findIndex((s) => s.slug.startsWith(`${spec.after}-`));
      if (at < 0) throw new Error(`no fixture found for ${spec.after}, which ${spec.slug} waits for`);
      if (at > i) throw new Error(`${spec.slug} waits for ${specs[at]!.slug}, which comes after it`);
    }
  });
  return specs;
}

/** Whether the jobs for a spec folder have settled: there is at least one,
 *  and none is queued, running or landing its work. Every job counts, since
 *  the create's own job carries the folder too and settles first. */
export function jobSettled(
  jobs: readonly { specFolder?: string; state: string; landing?: unknown }[],
  folder: string,
): boolean {
  const mine = jobs.filter((j) => j.specFolder === folder);
  return mine.length > 0 && mine.every((j) => !inFlight(j));
}
