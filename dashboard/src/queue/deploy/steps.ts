// The deploy job's five steps, in the order they run, and the label each is
// shown by. Here, beside the job's stage, so the run, the process that
// finishes it after the restart, the Running page's plan and the project
// page's failure line all read one definition.

import type { TranslationKey } from "../../i18n";

export const DEPLOY_STEPS = ["fetch", "install", "restart", "wait", "check"] as const;
export type DeployStep = (typeof DEPLOY_STEPS)[number];

/** The key of each step's label. */
export const DEPLOY_STEP_LABEL: Record<DeployStep, TranslationKey> = {
  fetch: "deploy.stepFetch",
  install: "deploy.stepInstall",
  restart: "deploy.stepRestart",
  wait: "deploy.stepWait",
  check: "deploy.stepCheck",
};
