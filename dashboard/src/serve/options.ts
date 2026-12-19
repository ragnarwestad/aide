// createServer's own configuration surface — a pure type with no
// closure state, so moving it carries no risk the rest of that file's
// wiring does.

import type { CheckableTool, NavEntry, ProviderStatus, ToolCheck, ToolModels, ToolUsage } from "../render";
import type { Provider } from "../queue/providers/index.ts";
import type { Sentence } from "../messages/types.ts";
import type { QueueDefaults } from "../queue/queue.ts";
import type { GitRunner } from "../git/process/index.ts";
import type { GhRunner } from "../integrations/pull-requests.ts";
import type { RestartHook } from "./deployment";
import type { FinalizeCreateSpec } from "./land-branch/types.ts";
import type { PortProbe, Spawner } from "./test-servers/lifecycle.ts";
import type { watch } from "node:fs";

export interface ServerOptions {
  /** Direct-create transaction seam for route tests. */
  directCreateSpec?: (input: import("./routes/direct-create/index.ts").DirectCreateInput) => Promise<import("./routes/direct-create/index.ts").DirectCreateResult>;
  /** Cache-warming seam for route tests. */
  rereadSpec?: (dir: string, specFolder: string) => Promise<void>;
  port: number;
  mirrorPath?: string;
  // Nav entries for /live: derived from --root's manifests when given,
  // else the fixed fallback `navEntries()` itself returns.
  navEntries?: NavEntry[];
  /** Where to listen. Default `DEFAULT_BIND_HOST`, 127.0.0.1; the mini pins its Tailscale
   *  address, the way claude-usage's plist does. */
  bindHost?: string;
  /** Host names the dashboard answers to besides `localhost`, `127.0.0.1`,
   *  `[::1]` and its Tailscale name — from `queue-config.json`'s
   *  `allowedHosts`. */
  allowedHosts?: string[];
  /** Looks up the machine's Tailscale name on the first request that needs
   *  it. Only `cli.ts` sets it, so no test spawns a process. */
  tailscaleName?: () => Promise<string | undefined>;
  queueMirrorPath?: string;
  executionGroupsPath?: string;
  /** Where a model picked for a phase before any job exists survives to
   *  the `pending-models.json` sibling of the queue
   *  mirror. Absent means such a pick is never durable, exactly as
   *  before this existed. */
  pendingModelsPath?: string;
  /** Where the newest model id each choice ran on survives to — the
   *  `model-ids.json` sibling of the queue mirror. */
  modelIdsPath?: string;
  /** Where a phase choice recorded at create time, or at a later Run,
   *  survives to — the `pending-steps.json` sibling of the
   *  queue mirror. Absent means such a choice is never durable, exactly
   *  as before this existed. */
  pendingStepsPath?: string;
  /** Root scanned for `.aide/project.yaml` — the queue resolves project
   *  NAMES against it, so a request never carries a path. */
  projectRoot?: string;
  /** The allowlist. Empty or absent means no project may be queued.
   *  Seeded from `--queue-projects` on a first install and from
   *  `queue-config.json`'s `projects` field after that; mutated live by
   *  the Add/Remove routes. */
  queueProjects?: string[];
  /** Where that allowlist is PERSISTED — the `--queue-config` file.
   *  Threaded through from `parseArgs` because the routes that change
   *  the allowlist have to write it back, and a config path that stops
   *  at `parseArgs` leaves them with nowhere to write. */
  queueConfigFile?: string;
  /** Ask each AI once, after this server comes up, whether it is usable
   *  on this machine. OFF unless set, and set in one place:
   *  `cli.ts`, which is the only entry a person actually serves from.
   *
   *  The default is the whole point. A suite that starts a real server
   *  per fixture would spawn four real CLIs for every one of them, enough
   *  at once to load the machine and slow the board this dashboard IS.
   *  A test that never mentions these tools must not be able to start
   *  them by accident, and only an explicit yes can.
   *
   *  The same flag decides whether the real tools are asked for each
   *  provider's usage, at start, on `usagePollMs` and when a provider is
   *  saved. */
  checkToolsOnStart?: boolean;
  /** Test seam: the process launcher the tool checks run their commands
   *  with, at start and before a job. Unset runs the real commands. */
  toolCheckRun?: typeof import("./process").runProcess;
  queueDefaults?: QueueDefaults;
  /** Path to `aide-run-spec`. Without it the queue only stores jobs —
   *  nothing is ever started, and the page says so. */
  queueRunnerBin?: string;
  /** Where each allowlisted project is checked out on this machine —
   *  the checkout a PERSON edits. Read for display; never written to. */
  queueProjectRoot?: string;
  /** Where the dashboard keeps the clones it works in. One
   *  per project, made the first time it is needed. Defaults to
   *  `~/.aide/dashboard/checkouts`; named here so a test can put them
   *  somewhere it owns. */
  dashboardCheckoutRoot?: string;
  queueResultDir?: string;
  /** Where a `schedule` step's own output lives, outside any worktree so
   *  it survives past the run. Read by both the spawn (which
   *  writes the env var naming it) and the `/schedule-output/` route
   *  (which serves whatever landed there). Defaults to
   *  `DEFAULT_SCHEDULE_OUTPUT_ROOT`; named here so a test can put it
   *  somewhere it owns, the same reason `dashboardCheckoutRoot` is. */
  scheduleOutputRoot?: string;
  /** How far a finished step publishes its work: none, branch or pr.
   *  From the queue config; `branch` when unset. */
  queuePush?: string;
  /** How many steps may run at once. From the queue config's
   *  `concurrency`; two when unset. */
  queueConcurrency?: number;
  /** argv for the gate notifier — claude-usage's contract, run with no
   *  shell. Absent means no notifications are sent. */
  queueNotifyCommand?: string[];
  /** How the merge check runs git. A test seam: the real one spawns a
   *  subprocess, which no test should. */
  gitRun?: GitRunner;
  /** How GitHub is asked whether a pull request merged. A test seam: the
   *  real one spawns `gh`, which no test should. */
  ghRun?: GhRunner;
  /** How each specs root is watched. A test seam: the real one is
   *  node:fs `watch`, whose events arrive when the OS gets round to it. */
  specsWatch?: typeof watch;
  /** How long the project's own install command may run after its code
   *  merged. A test seam above all — the default is a bound, not a
   *  setting anybody is expected to tune. */
  queueInstallTimeoutMs?: number;
  /** What restarts the dashboard server once a code-root install has
   *  succeeded, and how long that restart waits for other landings to
   *  clear first. A test seam above all: every queue-route
   *  test reaches the real launchd calls otherwise, which is harmless
   *  on a machine with no job registered but a genuine hazard on one
   *  that has. Defaults to `createLaunchdRestart()`. */
  restart?: RestartHook;
  /** What a provider's Models and Installation tabs run in place of the real CLIs:
   *  the models read and the check. A test seam, and both halves are required, so a test that
   *  sets it can never fall through to a real CLI on the other. */
  toolProbe?: {
    check: (tool: CheckableTool, provider?: Provider) => Promise<ToolCheck>;
    models: (tool: CheckableTool, opts: { configured: string[]; env?: Record<string, string>; bin?: string }) => Promise<ToolModels>;
  };
  /** What opening the Providers page, a provider's page, or a
   *  save runs in place of the real read of a provider's tool and login. A
   *  test seam. `login: false` asks only whether the tool starts. */
  providerProbe?: (key: string, provider: Provider, opts?: { login?: boolean }) => Promise<ProviderStatus>;
  /** What reads a provider's usage in place of the real tool: at start, on
   *  `usagePollMs` and when a provider is saved. A test seam, and the only
   *  thing that reads usage on a server started without `checkToolsOnStart`. */
  usageProbe?: (key: string, provider: Provider) => Promise<ToolUsage>;
  restartPollMs?: number;
  restartDeferTimeoutMs?: number;
  /** The checkout the running dashboard was started from. Only a landing
   *  into THIS root restarts the dashboard; another project's install is
   *  that project's own business. Defaults to the repo this file lives in. */
  dashboardRoot?: string;
  /** The landing's test gate; the real one runs the project's suite through
   *  aide-resolve-test-cmd and aide-record-test-run. Tests pass a stub. */
  landingGate?: (
    root: string,
    job: { project: string; specFolder: string },
    branch: string,
    button: string,
  ) => Promise<{ ok: boolean; error?: Sentence; detail?: string; retriedAfter?: string }>;
  /** Landing's own finalize step for a `create` job; the real
   *  one calls `aide-create-spec --assign-number`. Tests pass a stub. */
  finalizeCreateSpec?: FinalizeCreateSpec;
  /** How often the drift check asks origin how far each project's
   *  checkout has fallen behind. It is a SCHEDULE, not a
   *  cache window: the page render reads the last answer and never
   *  takes one itself. `0` turns the schedule off entirely — a test
   *  seam, for observing the never-checked row without racing a timer.
   *  Omitted, it is the checker's own TTL, which is the window the
   *  answer was already considered current for. */
  driftPollMs?: number;
  /** How often the spec caches are refilled. Like
   *  `driftPollMs` it is a SCHEDULE, not a cache window: every page
   *  render reads the last answer and never takes one itself. `0` turns
   *  the schedule off entirely — a test seam, for observing a page that
   *  has never been warmed without racing a timer. Omitted, it is the
   *  checkers' own TTL, which is the window each answer was already
   *  considered current for. */
  specCachePollMs?: number;
  /** How often each project's scheduled jobs are checked for a
   *  due fire. It is a SCHEDULE, not a cache window, like
   *  `driftPollMs` and `specCachePollMs`: nothing but this timer ever
   *  asks the question, and a manual "run now" goes through the ordinary
   *  queue form instead. `0` turns it off entirely — a test seam, for
   *  observing a schedule that has never been polled without racing a
   *  timer. Omitted, it is `DEFAULT_TTL_MS`, the same default the other
   *  two schedules share. */
  scheduleCheckMs?: number;
  /** How often GitHub is asked whether a `cloudflare-pages` project's
   *  branch has been built. A SCHEDULE, like `driftPollMs`; `0` turns it
   *  off, which is a test seam. Omitted, `BRANCH_PREVIEW_POLL_MS`. */
  branchPreviewPollMs?: number;
  /** How often the usage of every Claude Code and Codex provider is read
   *  again, after the reading at start. A SCHEDULE, like `driftPollMs`; `0`
   *  turns it off, the reading at start included, which is a test seam.
   *  Omitted, `USAGE_POLL_MS`. */
  usagePollMs?: number;
  /** How often the queue asks the runner whether a step has ended, and
   *  starts what comes next. A test seam; omitted, 2000. */
  queuePollMs?: number;
  runnerAvailable?: boolean;
  /** Where `aide-generate-pdf` writes the PDF it makes, keyed
   *  by project/specFolder/commit — outside every checkout, so a press
   *  never leaves an untracked file behind. Defaults to
   *  `DEFAULT_PDF_CACHE_DIR`; named here so a test can put it somewhere
   *  it owns, the same reason `dashboardCheckoutRoot` is. */
  pdfCacheDir?: string;
  /** Path to `aide-generate-pdf` — the same script `/aide-to-pdf` runs
   *  A test seam: the test harness spawns a real filesystem and
   *  real git with no subprocess-mocking layer, and no test should
   *  depend on the real script actually running `md-to-pdf`. */
  pdfGeneratorBin?: string;
  /** Whether `md-to-pdf` is resolvable on this host, overriding the
   *  boot-time `Bun.which` check the same way `runnerAvailable` overrides
   *  its own live check — a test seam, for the same reason
   *  `pdfGeneratorBin` is one: no test should depend on `md-to-pdf`
   *  actually being installed on the machine running `bun test`. */
  pdfToolAvailable?: boolean;
  /** A request header a proxy in front of this server sets to the
   *  signed-in user's name — the tailnet proxy's own header
   *  is the worked example in `hosting.md`. It gates nothing
   *  now that no token check is left for it to skip; it is still read,
   *  and refused at start-up unless `bindHost` is loopback (`127.0.0.1` or `::1`, or absent, which is
   *  `DEFAULT_BIND_HOST`), since a header from anywhere else
   *  can be forged by anyone who can reach the port. */
  headerAuth?: { header: string; users: string[] };
  /** Where the board registry persists — the `boards.json`
   *  sibling of the queue mirror. Absent means a tracked board is never
   *  durable across a restart, exactly as `pendingModelsPath` absent
   *  behaves for a pending model pick. */
  testServersPath?: string;
  /** Set when THIS process is itself a test board — the
   *  specFolder `dashboard/test/round/run` was told to serve. Threads
   *  into the header's Prod/Test line and the self-stop route; absent
   *  (an ordinary server) means both read as Prod. */
  testBoardSpec?: string;
  /** What the self-stop route calls once its response has been sent
   *  the real one is `() => process.exit(0)`. A test seam,
   *  like `testServersSpawn`: no test should actually end the process
   *  running it. */
  selfStopExit?: () => void;
  /** What the cleanup route runs; absent, the cleanup of this host. A
   *  test seam: no test should stop processes on the machine running it. */
  runCleanup?: () => Promise<string[]>;
  /** Where the test board's Run control (self-run.ts) reads the round's
   *  fixture specs from; absent means `dashboard/test/round/specs`
   *  beside the code being served. A test seam. */
  roundFixturesDir?: string;
  /** Overrides the boot-time "is the round available on this host" check
   *  the same test-seam shape `pdfToolAvailable` already is: no
   *  test should depend on a real checkout carrying
   *  `dashboard/test/round/run`. */
  testServersAvailable?: boolean;
  /** Spawns the round script for a board. A test seam: the
   *  real one is `Bun.spawn(..., { detached: true })` + `.unref()`, and
   *  no test should start a real round, which takes minutes and real
   *  model spend. */
  testServersSpawn?: Spawner;
  /** Polls whether a tracked board's own wrapper process is still alive
   *  A test seam, like `testServersSpawn`. */
  testServersIsAlive?: (pid: number) => boolean;
  /** Asks what is listening on one of the test-server ports, so a board
   *  still running is found again after a restart (`test-servers/recover.ts`).
   *  A test seam, like `testServersSpawn`: the real one reads the process
   *  table with `lsof` and `ps`. */
  testServersOnPort?: (port: number) => Promise<{ pid: number; workDir: string } | undefined>;
  /** Whether Tailscale exposes a test-server pool port on this host
   *  right now. A test seam, like `testServersOnPort`: no
   *  test should shell out to a real `tailscale` binary. */
  testServersPortExposed?: (port: number) => Promise<boolean | undefined>;
  /** Whether one of the test-server ports can be bound right now. A
   *  test seam, like `testServersSpawn` — and the one that keeps this suite
   *  off the machine's real ports: the default probe BINDS 8801-8806 to
   *  find out, so a test server left running on this host would fail
   *  board tests, and with them every landing whose merge runs the
   *  suite. `findFreePort` takes the parameter for exactly this. */
  testServersPortProbe?: PortProbe;
  /** Where the devices that turned push notifications on are kept —
   *  the `push-subscriptions.json` sibling of the queue mirror.
   *  Absent keeps them in memory only, exactly as `testServersPath` absent
   *  behaves for the board registry. */
  pushSubscriptionsPath?: string;
  /** Where the server's own push key pair is kept, mode 0600.
   *  Absent keeps a pair for this process only. */
  pushKeyPath?: string;
  /** Where the creates that ended without a spec are kept, so their message
   *  outlives a restart. Absent keeps them in memory only. */
  failedCreatesPath?: string;
  /** The request that carries a push to the device's push service. A test
   *  seam: no test should send anything off the machine. */
  pushFetch?: typeof fetch;
}
