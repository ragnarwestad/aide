// The lines under the header every page shares: the install warning
// and a pressed Deploy whose restart waits for
// landings in flight, then the faults of the server answering the request.
// All read state directly rather than having it threaded through
// `pageShell()`'s call sites.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { currentCheckoutFaults, checkoutFaultPresentation } from "./checkout-faults.ts";
import { UNANSWERED_MINUTES } from "./faults/unanswered.ts";
import { rowMessage, btn } from "./components";
import { esc } from "./html.ts";
import { jobsSentence } from "./components/spec-name.ts";
import { getDeployFaultNotice } from "./faults/deploy-fault.ts";
import { getPendingRestartNotice, getPendingRestartStartedAt } from "./pending-restart.ts";
import { t, type Language } from "../../i18n";
import { formatSentence } from "../../messages/format.ts";
import { currentToolReadings } from "./tool-checks.ts";
import { TOOL_TAB_LABELS } from "../pages/settings-page/tools.ts";
import { PROVIDERS_ROUTE } from "../pages/settings-page/providers.ts";
import { providerTabPath } from "../pages/settings-page/provider-detail.ts";
import { capitalizeFirst } from "../../messages/shared/written.ts";
import { currentScheduleFaults } from "./faults/schedule-faults.ts";
import { scheduleSettingsPath } from "../pages/schedule-page/tabs.ts";
import { storageFaults } from "../../queue/store/storage-faults.ts";

/** Where deploy/install-after-merge.sh writes its log: macOS's own log
 *  directory, and beside the dashboard's state everywhere else. */
export function defaultInstallLog(home: string, platform: string): string {
  return platform === "darwin"
    ? join(home, "Library/Logs/aide-dashboard/install.log")
    : join(home, ".aide/dashboard/logs/install.log");
}

const DEFAULT_INSTALL_LOG = () => defaultInstallLog(process.env.HOME ?? "", process.platform);

// A tool the installer could not declare is otherwise
// visible only in a log file nobody has a reason to open — read here so
// it reaches every ordinary dashboard visit instead. Only the
// LAST run's block matters: an old warning a later run already cleared
// must not keep showing.
function lastInstallWarnings(lang: Language): string[] {
  const path = process.env.AIDE_INSTALL_LOG ?? DEFAULT_INSTALL_LOG();
  let text: string;
  try {
    text = readFileSync(path, "utf-8");
  } catch {
    return [];
  }
  const lastBlock = text.split(/^--- .* ---$/m).pop() ?? "";
  // Two tagged warnings only: the declared-tools step's (`[aide tools]`,
  // core/scripts/_install-bin.sh) and the serve job's (`[aide serve]`,
  // deploy/install-after-merge.sh — the launchd job passing an option
  // this build no longer accepts, which kills the board at its next
  // restart). The installers also print ⚠️ for things a machine may
  // legitimately not have — Codex, a browser MCP, a PATH line — and a
  // banner that fired on any of those would be on after every merge,
  // which is the same as no banner.
  //
  // Each warning is its own line, in the installer's own words: "see
  // the log" sent the reader to a file for the one sentence that says
  // what is wrong — here, that the board will not start after its next
  // restart. The log's path rides along for the full output.
  return [...lastBlock.matchAll(/⚠️\s+\[aide (tools|serve)\]\s*(.+)$/gm)].map((m) =>
    t(lang, "shell.installWarning", { problem: m[2]!.trim(), path }),
  );
}

/** The Deploy wait on every page, not only the Deploy tab: the jobs it
 *  names — and any started during the wait — are what the restart's
 *  deadline kills. */
export function restartWaitingNotice(lang: Language): string {
  const waiting = getPendingRestartNotice();
  if (waiting.length === 0) return "";
  const { text, html } = jobsSentence(lang, "shell.restartWaiting", {}, waiting);
  const drawnBy = getPendingRestartStartedAt();
  const notice = rowMessage("waiting", text, { tag: "p", hook: "restart-notice", html });
  // When this process started, for `restart-watch.ts` to load the page
  // again once a new one answers.
  return drawnBy ? notice.replace("<p ", `<p data-started-at="${esc(drawnBy)}" `) : notice;
}

/** A tool the board checked and found wanting. Without this the answer
 *  lives on a Settings tab nobody has a reason to open, and the first
 *  anyone learns of it is a run that failed. One line per tool, each
 *  thing wrong with its own fix. */
function toolFaultNotices(lang: Language): string {
  return (currentToolReadings()?.toolsWithFaults() ?? [])
    .map(({ faults }) => rowMessage("waiting", formatSentence(lang, faults) ?? "", { tag: "p", hook: "tool-fault" }))
    .join("");
}

/** An AI whose configured models its last Models reading no longer offers.
 *  One line per AI: what is wrong, and the Remove to press on the Models
 *  tab of the provider whose reading found it, linked. Worked out from the
 *  choices as they are now, so a Remove clears it at once. */
function missingModelsNotices(lang: Language): string {
  return (currentToolReadings()?.toolsMissingModels() ?? [])
    .map(({ tool, models, provider }) => {
      const problem = t(lang, "shell.modelsGone", { tool: TOOL_TAB_LABELS[tool], models: models.join(", ") });
      const tab = t(lang, "settings.part.models");
      const where = provider ? t(lang, "shell.modelsGoneWhere", { tab, provider: provider.name }) : t(lang, "shell.modelsGoneWhereAny", { tab });
      const href = provider ? providerTabPath(provider.key, "models") : PROVIDERS_ROUTE;
      const MARK = "\u0000";
      const fix = t(lang, "shell.modelsGoneFix", { button: t(lang, "project.remove"), where: MARK });
      const lines = `${t(lang, "message.problem")}: ${capitalizeFirst(problem)}\n${t(lang, "message.solution")}: ${capitalizeFirst(fix)}`;
      const link = `<a data-goto href="${esc(href)}">${esc(where)}</a>`;
      return rowMessage("waiting", lines.replace(MARK, where), { tag: "p", hook: "tool-fault", html: esc(lines).replace(MARK, link) });
    })
    .join("");
}

/** A scheduled job the board cannot start on the AI and model it names.
 *  One line per job, linking to that job's Settings tab. */
function scheduleFaultNotices(lang: Language): string {
  return currentScheduleFaults()
    .map(({ project, name, problem }) => {
      const values = { job: `${project}:${name}`, problem };
      const where = t(lang, "shell.scheduleFaultWhere");
      const MARK = "\u0000";
      const link = `<a data-goto href="${esc(scheduleSettingsPath(project, name))}">${esc(where)}</a>`;
      const html = esc(t(lang, "shell.scheduleFault", { ...values, where: MARK })).replace(MARK, link);
      return rowMessage("failed", t(lang, "shell.scheduleFault", { ...values, where }), { tag: "p", hook: "schedule-fault", html });
    })
    .join("");
}

/** A project whose own checkout the dashboard will not touch.
 *  One line per project: two broken checkouts are two different things
 *  to look at, and the line carries what git said, because that is the
 *  whole answer to "why is this project's list wrong". */
function checkoutFaultNotices(lang: Language): string {
  return (currentCheckoutFaults()?.list() ?? [])
    .map(({ project, said, recheck }) => {
      const presentation = checkoutFaultPresentation(recheck);
      return rowMessage(presentation.variant, t(lang, recheck ? "shell.checkoutNotChecked" : "shell.checkoutFault", { project, said, minutes: String(UNANSWERED_MINUTES) }), {
        tag: "p",
        hook: "checkout-fault",
        actions: presentation.dismissible ? btn({ label: t(lang, "shell.dismiss"), type: "button", small: true, data: { "dismiss-checkout-warning": "" } }) : undefined,
      });
    })
    .join("");
}

/** What a finished deploy left wrong (the service does not run the
 *  checkout's commit): on every page until a later deploy or restart
 *  puts it right. */
function deployFaultNotice(lang: Language): string {
  const fault = getDeployFaultNotice();
  if (fault === null) return "";
  return rowMessage("failed", formatSentence(lang, fault) ?? "", { tag: "p", hook: "deploy-fault" });
}

const WRITE_SENTENCE = {
  queue: "shell.storageFaultQueueWrite",
  groups: "shell.storageFaultGroupWrite",
  pending: "shell.storageFaultPendingWrite",
  "test-servers": "shell.storageFaultTestServersWrite",
} as const;

/** A queue, groups, pending-choice or test-server file the board could not read or write: one line per
 *  file, saying what the failure left behind, until a write succeeds. */
function storageFaultNotices(lang: Language): string {
  return storageFaults()
    .map(({ file, store, action, reason }) => {
      const key = action === "read" ? "shell.storageFaultRead" : WRITE_SENTENCE[store];
      return rowMessage("failed", t(lang, key, { file, reason }), { tag: "p", hook: "storage-fault" });
    })
    .join("");
}

export function headerNotices(lang: Language): string {
  const installBanner = lastInstallWarnings(lang)
    .map((warning) => rowMessage("waiting", warning, { tag: "p", hook: "install-warning" }))
    .join("");
  return (
    installBanner + checkoutFaultNotices(lang) + toolFaultNotices(lang) + missingModelsNotices(lang) + scheduleFaultNotices(lang) + deployFaultNotice(lang) + storageFaultNotices(lang)
  );
}
