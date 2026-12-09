// The one machine every change of a Deploy job's stage (`DeployStage`) goes
// through. The stage outlives the process that fires the restart: the
// process that starts after it reads `fired` and finishes the job
// (`serve/deploy-job/after-restart.ts`).
//
// A Deploy fetches the board's checkout and installs it, waiting first for
// merges in flight and the merge lock, then restarts the service once no
// merge is left, fetching again when one landed meanwhile. A service nothing
// restarts is checked as it stands. After the restart the new process checks
// the commit it serves, and restarts once more when it serves an older one.

import { getNextSnapshot, setup } from "xstate";

/** The stage a Deploy job's run is in, kept on its job as `deploy.stage`. */
export const DEPLOY_STAGES = [
  /** Merges in flight or the merge lock hold the fetch back. */
  "waiting",
  /** The board's checkout is fetched, first or again. */
  "fetching",
  "installing",
  /** Installed; the restart waits for merges in flight to settle. */
  "restarting",
  /** The restart was fired; this process waits to be replaced. */
  "fired",
  /** The new process served an older commit and fired the restart once more. */
  "fired-again",
  /** The commit the service runs is checked. */
  "checking",
  /** The run ended, done or failed. */
  "ended",
] as const;

export type DeployStage = typeof DEPLOY_STAGES[number];

export type DeployEvent =
  /** Merges in flight or the merge lock hold the fetch back. */
  | { type: "WAIT" }
  /** The checkout is fetched, first or again. */
  | { type: "FETCH" }
  /** The fetched commit is installed. */
  | { type: "INSTALL" }
  /** Installed: the restart waits for merges in flight to settle. */
  | { type: "RESTART_WAIT" }
  /** The restart was fired; this process waits to be replaced. */
  | { type: "FIRED" }
  /** The new process serves an older commit and fires the restart once more. */
  | { type: "REFIRED" }
  /** The commit the service runs is checked. */
  | { type: "CHECK" }
  /** The run ended, done or failed. */
  | { type: "END" };

export const deployMachine = setup({ types: { events: {} as DeployEvent } }).createMachine({
  id: "deploy",
  initial: "idle",
  on: { END: ".ended" },
  states: {
    idle: { on: { FETCH: "fetching" } },
    fetching: { on: { WAIT: "waiting", FETCH: "fetching", INSTALL: "installing", RESTART_WAIT: "restarting", CHECK: "checking" } },
    waiting: { on: { FETCH: "fetching" } },
    installing: { on: { FETCH: "fetching", RESTART_WAIT: "restarting", CHECK: "checking" } },
    restarting: { on: { FETCH: "fetching", FIRED: "fired", CHECK: "checking" } },
    fired: { on: { CHECK: "checking" } },
    "fired-again": { on: { CHECK: "checking" } },
    checking: { on: { REFIRED: "fired-again" } },
    ended: {},
  },
});

/** Where `event` takes a run in `stage` (absent: not started), or `stage`
 *  itself when the machine does not take the event there. */
export function nextDeployStage(stage: DeployStage | undefined, event: DeployEvent): DeployStage | undefined {
  const snapshot = deployMachine.resolveState({ value: stage ?? "idle", context: {} });
  if (!snapshot.can(event)) return stage;
  return getNextSnapshot(deployMachine, snapshot, event).value as DeployStage;
}

/** The stage of a run, also for one an earlier version fired, which
 *  recorded the restart but no stage. */
export function deployStageOf(deploy: { stage?: DeployStage; restartedAt?: string; restartAttempts?: number } | undefined): DeployStage | undefined {
  if (deploy?.stage) return deploy.stage;
  if (!deploy?.restartedAt) return undefined;
  return (deploy.restartAttempts ?? 1) >= 2 ? "fired-again" : "fired";
}

/** A deploy job's own record of the run (the board's `deploy` step): the
 *  checkout, the commits before (`from`) and after its fetch, the restart and the
 *  firing process's `STARTED_AT`, read by the next process to finish the job,
 *  and the stage the run is in. */
export interface DeployRecord {
  root: string;
  from?: string;
  commit?: string;
  restartedAt?: string;
  leaving?: string;
  restartAttempts?: number;
  pending?: { sha: string; subject: string; url?: string }[];
  stage?: DeployStage;
}

/** A store a Deploy's stage is written through. */
export interface DeployStore {
  get(id: string): { deploy?: DeployRecord } | undefined;
  update(id: string, patch: { deploy: DeployRecord }): unknown;
}

/** Moves Deploy job `id`'s run on `event`, and writes the stage when it changed. */
export function sendDeploy(store: DeployStore, id: string, root: string, event: DeployEvent): DeployStage | undefined {
  const deploy = store.get(id)?.deploy;
  const stage = deployStageOf(deploy);
  const next = nextDeployStage(stage, event);
  if (next !== stage && next) store.update(id, { deploy: { ...(deploy ?? { root }), stage: next } });
  return next;
}
