// Read the settings out of a hand-edited .aide/project.yaml. A key
// nothing reads is left out of the result, so a manifest that still
// carries one keeps working.

import { parse } from "yaml";

/** The three ways a branch can be tried, in the order the Add form and
 *  the Config tab offer them. The one list: the parser, the choices and
 *  the validators all read it. */
export const PREVIEW_FROMS = ["none", "command", "cloudflare-pages"] as const;

export type PreviewFrom = (typeof PREVIEW_FROMS)[number];

export const isPreviewFrom = (v: string | undefined): v is PreviewFrom =>
  (PREVIEW_FROMS as readonly (string | undefined)[]).includes(v);

/** The parsed `.aide/project.yaml`: the project's committed settings, true of
 *  it on every machine, as opposed to the per-machine `.aide/config`. */
export interface ManifestData {
  name?: string;
  description?: string;
  /** `previewFrom` says how one branch of the project can be tried
   *  before it is merged: the host builds every branch
   *  (`cloudflare-pages`), the board starts the project on its own
   *  machine (`command`), or it cannot be tried without merging
   *  (`none`). A word this does not recognize is left ABSENT, which
   *  reads as `none`. */
  deployment?: { previewFrom: PreviewFrom };
  /** The gitignored paths a run has to symlink into its worktree, space
   *  separated. Here rather than in `.aide/config` because it
   *  is true of the PROJECT on any machine — that a Vite project needs
   *  `node_modules` does not depend on whose laptop it is checked out
   *  on — and `.aide/config` is dropped by a global ignore rule, so a
   *  clone arrived on the next machine with that knowledge gone.
   *
   *  A scalar, not a list, and the dashboard writes it: `aide-run-spec`
   *  reads the same line with one anchored `sed`, and the run's own
   *  refusal wording names this key when the value came from here. */
  worktreeLinks?: string;
  /** The project's translation files, space-separated gitattributes
   *  patterns such as `packages/i18n/messages/*.json`. The bash side
   *  (`aide_translation_attributes`) is what acts on it: a merge takes
   *  them key by key, and Analyze never counts one as shared. Read here
   *  so a manifest carrying it parses like any other. */
  translationFiles?: string;
  /** Whether this project's archived CODE goes straight onto its default
   *  branch, or waits for a pull request. Absent means
   *  `merge`, which is what every project did before this key existed.
   *
   *  Here rather than in `.aide/config` for a sharper reason than the
   *  worktree links have: whether code is reviewed before it lands is a
   *  TEAM policy, and `.aide/config` is dropped by a global ignore rule
   *  — a policy a fresh clone cannot see is a policy the project does
   *  not have. It has no `.aide/config` fallback at all, unlike
   *  `worktreeLinks`, which has one only because it had an older
   *  spelling to migrate from.
   *
   *  A value this does not recognize is left ABSENT rather than carried
   *  through, so no reader downstream has to decide for itself what a
   *  word it has never heard means. */
  codeLanding?: "merge" | "pr";
  /** The project's test command: the whole suite, run by a step, the
   *  landing and `/aide-implement` (`aide-resolve-test-cmd`). Read here
   *  and nowhere else, so every checkout runs the same command. */
  AIDE_TEST_CMD?: string;
  /** The command for running named test files once, used to check red
   *  files alone before a step calls a test unstable. */
  AIDE_TEST_FILES_CMD?: string;
  AIDE_TEST_CHANGED_CMD?: string;
  /** How to start this project so a person can LOOK at a spec's branch
   *  before its checks are ticked (spec: previews beyond aide). The
   *  dashboard runs it in a worktree of that branch, on a port from its
   *  own pool, and the command is expected to serve on `$PORT` and keep
   *  running until it is stopped.
   *
   *  A project that carries `dashboard/test/round/run` (aide itself)
   *  needs none — that script is what its own preview starts. */
  previewCmd?: string;
  /** The command that installs a worktree's own dependencies, run at the
   *  root of every worktree the board makes for the project
   *  (`aide-worktree-setup`) before anything runs there. Absent means
   *  none: the worktree gets only what `worktreeLinks` links in. */
  worktreeSetup?: string;
  /** What `/aide-implement` puts before a criterion's id in a test's name
   *  (`aide-ac-prefix`): `{spec}` stands for the spec's number as its
   *  folder writes it, so `F{spec}` names criterion n of spec NN as `(FNN AC-n)`.
   *  Absent means ``. */
  acPrefix?: string;
  /** The project's icon: a path, from the repository's root, to an image
   *  file its default branch tracks. Absent: the board looks for a
   *  tracked favicon. */
  icon?: string;
}

export type ManifestResult =
  | { ok: true; data: ManifestData }
  | { ok: false; error: string };

function toStr(v: unknown): string | undefined {
  return v == null ? undefined : String(v);
}

export function parseManifest(text: string): ManifestResult {
  let raw: unknown;
  try {
    raw = parse(text);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "manifest is not a YAML mapping" };
  }
  const r = raw as Record<string, unknown>;
  const data: ManifestData = {};

  if (r.name != null) data.name = toStr(r.name);
  if (r.description != null) data.description = toStr(r.description);
  if (r.deployment != null && typeof r.deployment === "object") {
    const previewFrom = toStr((r.deployment as Record<string, unknown>).previewFrom)?.trim();
    if (isPreviewFrom(previewFrom)) data.deployment = { previewFrom };
  }
  if (r.worktreeLinks != null) data.worktreeLinks = toStr(r.worktreeLinks);
  if (r.translationFiles != null) data.translationFiles = toStr(r.translationFiles);
  if (r.AIDE_TEST_CMD != null) data.AIDE_TEST_CMD = toStr(r.AIDE_TEST_CMD);
  if (r.AIDE_TEST_CHANGED_CMD != null) data.AIDE_TEST_CHANGED_CMD = toStr(r.AIDE_TEST_CHANGED_CMD);
  if (r.AIDE_TEST_FILES_CMD != null) data.AIDE_TEST_FILES_CMD = toStr(r.AIDE_TEST_FILES_CMD);
  if (r.previewCmd != null) data.previewCmd = toStr(r.previewCmd);
  if (r.worktreeSetup != null) data.worktreeSetup = toStr(r.worktreeSetup);
  if (r.acPrefix != null) data.acPrefix = toStr(r.acPrefix);
  if (r.icon != null) data.icon = toStr(r.icon);
  // The one field here that is VALIDATED rather than normalized: it is a
  // two-value enum, and an unrecognized spelling has to fail toward the
  // safe default the same way an absent key does.
  const landing = toStr(r.codeLanding)?.trim();
  if (landing === "merge" || landing === "pr") data.codeLanding = landing;

  return { ok: true, data };
}
