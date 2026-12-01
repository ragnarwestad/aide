// The route handler for every /queue and /api/queue path, and the
// pages that live beside it ("New spec", Settings, Add project, a
// spec's own save/tick/reset routes). Extracted from
// `createServer` (spec: split serve.ts, step 2) — it is the single
// largest piece of that closure, and unlike `serve-helpers.ts` it is
// NOT closure-free: everything it used to read off `createServer`'s
// local scope now arrives explicitly through `ctx`, built once by
// `createServer` itself.
//
// The dispatcher body below is a short `??`-chain over themed route
// files under `routes/` (split of split serve.ts, step 3). The
// chain order matches the ORIGINAL route-match order exactly — several
// routes only work because a more specific route was tried first
// (`job-detail.ts`'s single-segment id regex would otherwise swallow
// `/api/queue/create` and friends), so the order is never to be
// changed without re-checking every regex for overlap.
import type { GitRunner } from "../../git/process/index.ts";
import type { BranchStatusChecker } from "../../git/branch-status.ts";
import type { DashboardCheckout } from "../../git/dashboard-checkout/index.ts";
import type { SpecRef } from "../../project/discover";
import type {
  Job, QueueStore,
} from "../../queue/queue.ts";
import type {
  ProjectReadiness,
  ProjectStep,
} from "../../project/project-admin";
import type { Runner } from "../../queue/runner";
import type {
  ArchivedSpecView,
  JobDetailView,
  NavEntry,
  QueueRowView,
  SpecTarget,
  SpecPageView,
} from "../../render";
import type { createRootLock } from "../serve-helpers";
import type { ServerOptions } from "../options.ts";
import type { DeployFailure } from "../state.ts";
import type { DeleteLeftBehindResult } from "../land-branch";
import type { TestServersContext } from "../test-servers/lifecycle.ts";
import { handleWaitingRoutes } from "./waiting";
import { handlePageRoutes } from "./page-routes";
import { handleQueueEvents } from "./sse.ts";
import { handleQueueAdminRoutes } from "./queue-admin.ts";
import { handleProjectModelsRoute } from "./settings-save/project-models.ts";
import { handleSettingsConcurrencyRoute } from "./settings-concurrency.ts";
import { handleSettingsModelsRoutes } from "./settings-models.ts";
import { handleProviderRoutes } from "./providers";
import { handleDeploySteps } from "./deploy-steps.ts";
import { handleLandSteps } from "./land/index.ts";
import type { DeployHooks } from "../deployment";
import { handleJobActionRoutes } from "./job-actions.ts";
import { handleSpecEditRoutes } from "./spec-edit";
import { handleSpecPdfRoute } from "./spec-pdf.ts";
import { handleScheduleAdminRoutes } from "./schedule-admin-routes.ts";
import { handleJobDetailRoute } from "./job-detail.ts";
import { selfStopRoute } from "./self-stop.ts";
import { selfRunRoute } from "./self-run.ts";
import { selfDelayRoute } from "./self-delay.ts";
import { failedCreateRoutes } from "./failed-create-routes.ts";
import { handlePushRoutes } from "./push-routes.ts";
import type { Push } from "../../push";
import type { ToolReadings } from "../../render/ui/tool-checks.ts";
import type { BoardInfo } from "../../render/ui/board-info.ts";
import type { CheckoutFaults } from "../../render/ui/checkout-faults.ts";
import type { RoundProgress } from "./self-run.ts";
import type { SpecProgress } from "../schedules/spec-progress.ts";
import type { ScheduleStore } from "../../queue/schedule-store.ts";
import { logAction } from "../action-log/index.ts";

/** Everything `handleRoutes` used to read off `createServer`'s own
 *  closure, bundled so the function can live outside it. `createServer`
 *  builds one of these once, from the exact same locals it always had,
 *  and hands it to every call. `scan` is the one piece of MUTABLE
 *  closure state this function touches (it reads the current scan and
 *  invalidates it after a save/tick/create), so it is threaded through
 *  as a getter/invalidator pair rather than a value — a plain field
 *  would have captured whatever `scan` was at context-build time and
 *  never seen a later refresh. */
export interface RoutesContext {
  opts: ServerOptions;
  nav: () => NavEntry[];
  allowed: Set<string>;
  /** Where scheduled jobs are kept: the `schedules` key of the queue config file. */
  scheduleStore: ScheduleStore;
  readScan: () => { archived: string[] } | null;
  invalidateScan: () => void;
  /** Mark every cached answer about one spec due and drop the list's scan,
   *  after a write to the spec's files (`forgetSpec`). */
  forgetSpec?: (dir: string, specFolder: string) => void;
  /** How far one spec has got, by the one rule every reader follows
   *  (`readSpecProgress`). */
  specProgress: (dir: string, specFolder: string) => SpecProgress;
  /** Read one spec's cached answers again now, and tell the page. */
  rereadSpec?: (dir: string, specFolder: string) => Promise<void>;
  /** Read every live spec of one project again now, and tell the page once. */
  rereadProject: (project: string) => Promise<void>;
  targets: () => SpecTarget[];
  withFreshness: (list: SpecTarget[]) => SpecTarget[];
  /** Whether a specs sweep has read every listed spec since the board
   *  started, and what runs once it has. Absent, the board reads as having
   *  read them. */
  specsScanned?: () => boolean;
  whenSpecsScanned?: (next: () => void) => void;
  specDir: (project: string, specFolder: string) => string | undefined;
  specRef: (project: string, specFolder: string) => SpecRef | undefined;
  specsRoot: (dir: string) => Promise<string>;
  machinerySpecDir: (project: string, dir: string) => Promise<string>;
  watchers: Set<ReadableStreamDefaultController<Uint8Array>>;
  phaseWatchers: Map<ReadableStreamDefaultController<Uint8Array>, Set<string>>;
  writeTo: (c: ReadableStreamDefaultController<Uint8Array>, text: string) => void;
  queue: QueueStore;
  displayProjectDir: (project: string) => string;
  machineryProjectDir: (project: string) => string;
  ownedSpecsRoot: (project: string) => string | undefined;
  /** `fresh`: no answer older than this call — after a save that the
   *  clone has to carry. */
  ensureCheckout: (project: string, opts?: { fresh?: boolean; clone?: boolean }) => Promise<DashboardCheckout | undefined>;
  gitRun: GitRunner;
  branchStatus: BranchStatusChecker;
  mergeLock: ReturnType<typeof createRootLock>;
  runner: Runner | null;
  tickRunner: () => Promise<void>;
  /** The port this server actually listens on, read lazily
   *  the same way `runner-setup/context.ts`'s `readServerPort` is: `Bun.serve()`
   *  has not returned yet when this context is first assembled, so a
   *  captured value would be `undefined` for the request that fires
   *  before it does. Names the port-scoped sort/state cookies. */
  serverPort: () => number;
  jobRow: (job: ReturnType<QueueStore["list"]>[number]) => Promise<QueueRowView>;
  /** What a Deploy press asks of the landing code (see `deploy-steps.ts`). */
  deploy: DeployHooks;
  /** Delete branch on an archived row: deletes a merged branch its landing
   *  left on origin (`land-branch/left-behind/delete-branch.ts`). */
  deleteLeftBehindBranch: (project: string, folder: string) => Promise<DeleteLeftBehindResult>;
  /** Tell every open tab to ask for its rows again. */
  notifyQueueChanged: () => void;
  persistAllowlist: (what: string) => ProjectStep;
  answerProjectChange: (
    action: string,
    project: string,
    steps: ProjectStep[],
    readiness?: ProjectReadiness,
  ) => Response;
  /** The archived rows a state entry shows; `only` cuts them to those keys. */
  archivedSpecSummaries?: () => ArchivedSpecView[];
  archivedSpecRows: (state: string | undefined, only?: ReadonlySet<string>) => ArchivedSpecView[];
  specPageView: (project: string, specFolder: string, tab?: string) => Promise<SpecPageView | null>;
  jobDetailView: (job: Job) => Promise<JobDetailView>;
  /** This process's own boot-time commit and the repo it runs from
   *  see `state.ts`'s own doc comment for why both fields
   *  stay `null` rather than "loading" until the boot-time read
   *  resolves. */
  readServing: () => { sha: string | null; repoRoot: string | null };
  /** The Deploy tab's own pending-restart state — see
   *  `state.ts`'s `pendingRestart` for what it means. */
  readPendingRestart: () => { jobs: string[] } | null;
  /** The step the board's last deploy job failed at, for the Deploy tab
   *  (see `state.ts`'s `deployFailures`). */
  readDeployFailure: (project: string) => DeployFailure | undefined;
  /** The address a live spec's branch has been built on (see
   *  `state.ts`'s `branchPreviews`), for the specs list's preview link. */
  readBranchPreview: (project: string, specFolder: string) => string | undefined;
  /** Where `aide-generate-pdf` writes the PDF it makes,
   *  outside every checkout. */
  pdfCacheDir: string;
  /** Path to `aide-generate-pdf` — the same script `/aide-to-pdf` runs
   */
  pdfGeneratorBin: string;
  /** Whether `md-to-pdf` is resolvable on this host, resolved
   *  once at boot. */
  pdfToolAvailable: boolean;
  /** The board registry and everything `startTestServer`/`stopTestServer`
   *  need to reach the round without a second copy of its
   *  own worktree/checkout logic. */
  testServers: TestServersContext;
  /** What the self-stop route calls once its response has
   *  been sent — the real one is `() => process.exit(0)`, wired once in
   *  `serve.ts`. A test seam, like `testServers.spawn`: no test should
   *  actually end the process running it. */
  selfStopExit: () => void;
  /** Runs the cleanup of left-behind test processes and folders, and
   *  answers with what it did. */
  runCleanup: () => Promise<string[]>;
  /** The push notifications: the subscribe and unsubscribe
   *  routes, and the public key the Settings panel hands a device. */
  push: Push;
  /** This server's tool checks and model readings: what its provider tabs
   *  record and Add a model reads. */
  toolReadings: ToolReadings;
  /** What this server is: `undefined` for an ordinary board, the spec a
   *  test board serves otherwise. */
  boardInfo: BoardInfo | undefined;
  /** This server's checkout faults, which its header says. */
  checkoutFaults: CheckoutFaults;
  /** How far this test board's own round has come. */
  roundProgress: RoundProgress;
}

export async function handleRoutes(ctx: RoutesContext, req: Request, url: URL, path: string): Promise<Response> {
  const response = await answerRoute(ctx, req, url, path);
  await logAction({
    log: (line) => console.error(line),
    noteOnJob: (id, entry) => ctx.queue.noteAction(id, entry),
  }, req, path, response);
  return response;
}

async function answerRoute(ctx: RoutesContext, req: Request, url: URL, path: string): Promise<Response> {
  return (
    (await handleWaitingRoutes(ctx, req, path)) ??
    selfStopRoute(ctx, req, path) ??
    (await selfDelayRoute(ctx, req, path)) ??
    selfRunRoute(ctx, req, path) ??
    (await handlePageRoutes(ctx, req, url, path)) ??
    handleQueueEvents(ctx, req, path) ??
    failedCreateRoutes(ctx, req, path) ??
    (await handleDeploySteps(ctx, req, path)) ??
    (await handleLandSteps(ctx, req, path)) ??
    (await handleProjectModelsRoute(ctx, req, path)) ??
    (await handleQueueAdminRoutes(ctx, req, path)) ??
    (await handleSettingsConcurrencyRoute(ctx, req, path)) ??
    (await handleSettingsModelsRoutes(ctx, req, path)) ??
    (await handleProviderRoutes(ctx, req, url, path)) ??
    (await handlePushRoutes(ctx, req, url, path)) ??
    (await handleJobActionRoutes(ctx, req, path)) ??
    (await handleSpecEditRoutes(ctx, req, url, path)) ??
    (await handleSpecPdfRoute(ctx, req, path)) ??
    (await handleScheduleAdminRoutes(ctx, req, url, path)) ??
    (await handleJobDetailRoute(ctx, req, url, path)) ??
    new Response("not found", { status: 404 })
  );
}
