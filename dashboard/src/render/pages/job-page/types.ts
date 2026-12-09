// The job page's own view types. Split out of job-page.ts by theme.

import type { TestChange } from "../../../queue/runner/types.ts";
import type { QueueRowView } from "../../ui/job-state";
import type { DiffStatEntry } from "../../../git/diff-stat.ts";
import type { ProviderLimit } from "../../../queue/queue.ts";
import type { LogPart } from "../../../queue/parse-stream";
import type { ResultTool } from "../../../queue/providers/tools.ts";

/** Which attempt a step result is: an attempt is one run of a phase, and a
 *  phase can have several in a spec's current work round (a retry, a rerun). */
export interface PhaseAttemptIdentity {
  phase: string;
  /** 1 for the round's oldest run of this phase, counting up. */
  attempt: number;
  /** When that run finished, its merge included; failing that, when its job
   *  ended or started. */
  at?: string;
}

export interface JobStepResultView {
  step?: string;
  ok: boolean;
  costUsd: number;
  /** Which CLI ran this step. Absent means claude — every
   *  result written before the second tool existed says nothing here,
   *  and claude is what ran it. `none` is a `create` step that skipped
   *  the AI session entirely. */
  tool?: ResultTool;
  /** This step's token total, absent when the run did not measure one
   *  A number, like the list's own view: the page shows a
   *  compact total, not the stored split. */
  tokens?: number;
  costMeasured: boolean;
  terminalReason: string;
  /** Present only on a step a provider's usage limit stopped. */
  providerLimit?: ProviderLimit;
  /** The provider this step ran on, as it was named then. */
  provider?: { key: string; name: string };
  subtype?: string;
  sessionId?: string;
  /** Absent while this step's own work is still landing — see
   *  `StepResult.at`, the field this is built from. */
  at?: string;
  /** This step's Log, already-escaped, as parts in the order things
   *  happened: Aide's own lines from the run log beside the step's own
   *  transcript, and the AI's lines from that. Absent when the step wrote
   *  no transcript of its own (a refused run, or one older than the field
   *  existing). */
  logs?: LogPart[];
  /** Which attempt (job) ran this step, oldest = 1. Absent
   *  when the spec this row belongs to has only ever run once — nothing
   *  to disambiguate, so nothing is drawn. This page's own single-job
   *  table never sets this; only `spec-page.ts`'s flattened, multi-job
   *  Steps tab does. */
  attempt?: number;
  /** This phase's occurrence in the current work round. */
  phaseAttempt?: PhaseAttemptIdentity;
  /** The error lines of both writers, already-escaped, in the order they
   *  happened — the Errors tab: Aide's `error:` lines and the AI's failed
   *  commands. Absent exactly when `logs` is. */
  errors?: string[];
  /** The AI's name in the Log's separator (`Claude Sonnet`). Absent when
   *  the step ran no AI. */
  aiModel?: string;
  /** The files this step's own commit(s) touched, with lines added and
   *  removed — `git diff --numstat` between the step's
   *  `headBefore`/`headAfter`. Undefined means "not checked" (no `repos`
   *  recorded — a result written before this field existed); an empty
   *  array means "checked, nothing changed" (`headBefore === headAfter`). */
  changedFiles?: DiffStatEntry[];
  /** The tests the step's own commits added and removed, by directory. */
  testChanges?: TestChange[];
  /** The pictures an implement took of the pages it changed, by file name,
   *  each with the address that serves it. Absent when the step kept none. */
  screenshots?: { file: string; href: string }[];
}

/** A spec's own file, or one section of one, as it stands on disk
 *  Shown preformatted and escaped: rendering markdown to
 *  HTML is its own decision and was put out of scope, and seeing which
 *  version is up needs the text, not a rendering of it.
 *
 *  `text: null` is "not written yet" — three of the four files are
 *  legitimately absent halfway through the workflow, and the page says
 *  so rather than showing an empty box.
 *
 *  `sha`/`at` are the commit that last touched the file. Absent when
 *  nobody asked git: the SPEC page stamps all four, because "which
 *  version is on the screen" is the question its Update button exists
 *  for; a job page shows one file and asks git nothing. */
export interface SpecFileView {
  /** How the panel names it — a file, or a file and the one section of
   *  it being shown. */
  label: string;
  text: string | null;
  sha?: string;
  at?: string;
}

export interface JobDetailView extends QueueRowView {
  finishedAt?: string;
  results: JobStepResultView[];
  /** The step running RIGHT NOW, when one is. It has no
   *  `JobStepResultView` yet — a step only gets one when it ends — so
   *  it cannot live in `results`, and its transcript is the job's own
   *  live pointer, not a finished step's file. */
  runningStep?: { step: string; sessionId?: string; logs: LogPart[]; errors?: string[]; aiModel?: string; attempt?: number; phaseAttempt?: PhaseAttemptIdentity };
}
