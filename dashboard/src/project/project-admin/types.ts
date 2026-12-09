// The shapes every project-admin operation reports through, and the
// one-line refusal every operation that fails outright uses. Split out
// of project-admin.ts (split project-admin.ts by theme).

import type { BoardMessage } from "../../messages/types.ts";

/** The steps an add or a remove is made of. `name` is the request
 *  itself: a project name becomes a directory under the projects root
 *  AND an argument to `git clone`, so it is checked before anything
 *  else runs — a refusal that happens after the clone is not a refusal.
 *  `clone` is the one way a checkout gets here: a project is added by
 *  its git address and cloned, never registered from a directory that
 *  was already on the host. */
export type ProjectStepName =
  | "name"
  | "clone"
  | "manifest"
  | "specsConfig"
  | "worktreeLinks"
  | "codeLanding"
  | "previewFrom"
  | "installCmd"
  | "previewCmd"
  | "worktreeSetup"
  | "testCmd"
  | "acPrefix"
  | "description"
  | "icon"
  | "pin"
  | "hide"
  | "allowlist"
  | "confirm";

export interface ProjectStep {
  step: ProjectStepName;
  ok: boolean;
  error?: string;
  /** Something that went RIGHT and the operator still has to know —
   *  today only where the settings of a project with no manifest are
   *  kept. A note never makes the step fail. */
  note?: string;
}

/** What a readiness check is ABOUT. Each one mirrors a
 *  prerequisite `aide-run-spec` tests before it starts, and nothing
 *  else: a check the runner does not make would refuse a project that
 *  runs perfectly well. */
export type ReadinessCheckName =
  | "gitRoot"
  | "specsRoot"
  | "specsRepo"
  | "defaultBranch"
  /** Whether the dashboard's own checkout can be made, when it has not
   *  been yet. Once it exists it answers to `defaultBranch`
   *  like any other participating repository — the same question, about
   *  the checkout a run actually uses. */
  | "dashboardCheckout"
  | "worktreeLinks";

/** One answer to whether a run could start in the project: a prerequisite
 *  `aide-run-spec` tests before it starts, checked ahead by the board. */
export interface ReadinessCheck {
  check: ReadinessCheckName;
  /** Which path this answer is about. `defaultBranch` is asked of
   *  EVERY participating repository — the project's and, when the specs
   *  live elsewhere, the specs repo's — so the name alone would not say
   *  which repo answered. */
  subject: string;
  /** Whether the check passed. */
  ok: boolean;
  /** Whether this answer stops a run. Only ever true where `ok` is
   *  false, and false for the answers that are worth SAYING without
   *  being wrong: a checkout on a feature branch (the run moves it),
   *  or no worktree links configured (most projects need none). */
  blocking: boolean;
  /** The answer in English, rendered from `message`: what every caller
   *  that reads a reason reads. */
  detail: string;
  /** The same answer without a language, for a page to draw in the
   *  reader's own. */
  message?: BoardMessage;
}

export interface ProjectReadiness {
  canRun: boolean;
  checks: ReadinessCheck[];
  /** The whole answer in one line, built here so every place that shows
   *  it says the same words — a second copy in the browser code would be
   *  a second copy of the wording. */
  note: string;
}

export interface ProjectAdminResult {
  ok: boolean;
  steps: ProjectStep[];
  /** Whether a run could START in the project just added — a separate
   *  answer from `ok`, which says only that the registration completed
   *  Absent when there was no successful registration to
   *  assess, and on a removal, which registers nothing. */
  readiness?: ProjectReadiness;
}

export interface AddProjectRequest {
  name: string;
  /** Clone it from here. The only way a project is added: the
   *  dashboard's own checkout IS the project's directory, so there is
   *  one layout and one moment a clone happens. */
  gitUrl?: string;
  description?: string;
  /** `AIDE_SPECS_PATH` for the project's own `.aide/config`. Omitted
   *  means the config is not written at all — `<project>/specs` is the
   *  fallback both readers already implement. */
  specsPath?: string;
  /** What happens to code when a spec is archived, the same choice the
   *  project page's own Edit offers. Required: an Add without it is
   *  refused. `merge` writes NOTHING — it is what a manifest with no
   *  `codeLanding` already means, and a key stating that is a key to
   *  keep in step with it — and `pr` is written. */
  codeLanding?: string;
  /** How a branch of the project can be tried: one of `PREVIEW_FROMS`,
   *  `none` when omitted. Refused when it is anything else. Saved by the
   *  route once the project exists, the way the Config tab saves it. */
  previewFrom?: string;
  /** `worktreeLinks`: the space-separated, repo-relative paths a
   *  run has to link into its worktree because git does not carry them
   *  — `node_modules`, `.venv`. Omitted means the key is not written:
   *  the dashboard cannot infer which gitignored paths a project's own
   *  test command needs, so it never invents one. */
  worktreeLinks?: string;
}

/** The one-refusal-step answer every add/settings-change route that
 *  fails before it has done anything else uses. */
export const fail = (step: ProjectStepName, error: string): ProjectAdminResult => ({
  ok: false,
  steps: [{ step, ok: false, error }],
});
