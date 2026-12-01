// The deploy job's steps as the run log and the Running page carry them: a
// step's mark is the line `stepMarks` reads back from the run log
// (`--- Step 3 of 5: Restart the service — done`), and its key is the place
// `stepKey()` gives it, so a mark and its planned line are one line on the
// page. The steps themselves are `queue/deploy/steps.ts`.

import { t, type Language } from "../../i18n";
import type { PlannedStep } from "../../queue/parse-stream";
import { stepKey } from "../../queue/parse-stream/step-marks.ts";
import { DEPLOY_STEPS, DEPLOY_STEP_LABEL, type DeployStep } from "../../queue/deploy/steps.ts";

export { DEPLOY_STEPS, type DeployStep };

const place = (step: DeployStep): string => `${DEPLOY_STEPS.indexOf(step) + 1} of ${DEPLOY_STEPS.length}`;

/** How a step ends in the log. */
export type DeployMark = "started" | "done" | "skipped" | `stopped: ${string}`;

/** Writes the run-log line that marks `step`, in English whatever the
 *  reader's language: the run before the restart and the process after it
 *  both mark through here. */
export const markDeployStep = (
  output: { mark(place: string, title: string, ending: string): void },
  step: DeployStep,
  ending: DeployMark,
): void => output.mark(place(step), t("en", DEPLOY_STEP_LABEL[step]), ending);

/** The plan the Running page lists for a deploy: every step, waiting. */
export const deployPlan = (lang: Language): PlannedStep[] =>
  DEPLOY_STEPS.map((step) => ({ key: stepKey(place(step), ""), label: t(lang, DEPLOY_STEP_LABEL[step]) }));
