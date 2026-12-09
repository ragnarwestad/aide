import { queueBadge } from "../../ui/components/queue-editor";
// The small cells a spec's header row and phase lines share: state,
// duration, cost, and the phase pips. Split by theme into row-marks.ts
// (the notice-line sentences an archived or live row's own fields can
// carry).

import { badge, pips, stepLabel, type PipKind } from "../../ui/components";
import { esc, relTimeLabel, usdOrTokens } from "../../ui/html.ts";
import type { Language } from "../../../i18n";
import {
  completedThirds,
  durationLabel,
  inFlight,
  heldBackResolvesOnItsOwn,
  specStateChip,
  wordPhase,
  type PhaseWord,
  type QueueRowView,
  type RestingState,
} from "../../ui/job-state";
import { isArchivedRow, phaseDuration, type Phase, type SpecGroup } from "./data-model";

// The two cells the header line and the phase lines fill the same way.
// A spec's state and a phase's state are the same question asked at two
// altitudes, and they must never be worded differently.
// The job's own error is NOT written here any more. It is a
// sentence a runner wrote — "the specs tree is dirty: /Users/…" — and
// this cell is sized for a badge, so it went off the right edge of the
// table. The row's panel says it instead (`specNoticeRow`).
export const stateCell = (r: QueueRowView, lang: Language, resting: RestingState = {}): string =>
  specStateChip(r, lang, resting);

/** Whether a phase's state cell shows how many times it ran: only a
 *  phase run more than once does — a single run is the ordinary case. */
export const showsAttemptCount = (attempts: number): boolean => attempts > 1;

// The same two-part shape, for a PHASE — whose state is the file's
// answer (`wordPhase`), not the last job's. No badge at all means the
// phase has neither happened nor been attempted. The attempt's own
// error text is NOT repeated here: the row's panel says
// it once for the whole row, and the phase's own detail page — which
// this line links to — carries it in Activity, where that phase
// already reports what it did.
export const phaseWordCell = (
  w: PhaseWord,
  /** How many times this phase has been run, when it is more than once.
   *  Inside the badge — "done (2)" — rather than beside it: two marks
   *  for one fact read as two facts, and the pill is where the phase's
   *  own state is said. The word is in the badge's title, since "(2)"
   *  alone does not say what it counts. */
  attempts = 0,
  lang: Language = "en",
): string =>
  // `w.qualifier` is NOT drawn here, and there is nowhere in this cell
  // it could be. It is a sentence, and the "beside
  // the badge" trick is only open to marks a word wide: a badge is
  // `nowrap`, so a sentence beside one runs off the right edge of the
  // table. Under the badge it made this line taller than the phase
  // lines around it — the last place on the page where something moved
  // because something else changed, reported four times. The row's
  // panel says it instead (`phaseDisagreement`/`specNoticeRow`), once
  // for the whole spec and named for the phase it is about, and the
  // phase's own log says it too (`phaseExplanations`), so a phase line
  // is one line in every state a phase can be in.
  (w.waiting?.id ? queueBadge(lang, w.waiting.id, w.waiting.n, w.waiting.total, w.waiting.reason) : w.badge
    ? badge(
        w.badge.variant,
        showsAttemptCount(attempts) ? `${w.badge.label} (${attempts})` : w.badge.label,
        // Always set: a phone's own state cell
        // is a fixed width and can ellipsis-clip the visible label
        // (narrow.css, tr.subrow[data-step] td[data-col="state"] .badge),
        // so the full text has to stay reachable through the title.
        showsAttemptCount(attempts) ? `${w.badge.label} (${attempts}) — ${attempts} attempts` : w.badge.label,
      )
    // A dash, the same one Created and Cost draw for "nothing here": a
    // sentence such as "not run yet" would say in words what an empty
    // state cell says by being empty, in the column where every other
    // row carries one word.
    // A phase CAN have attempts behind it and still read as nothing:
    // the FILES decide the word, and two failed runs leave them saying
    // nothing happened. The count rides on the dash then, the same way
    // it rides in the badge above.
    // `data-none` is what the stylesheet indents it by: a badge carries
    // its own padding, so a bare dash left at the cell's edge would sit
    // four characters left of every word under it and read as stuck to
    // the column's left edge.
    : `<span class="muted small" data-none${showsAttemptCount(attempts) ? ` title="${attempts} attempts"` : ""}>` +
      `–${showsAttemptCount(attempts) ? ` (${attempts})` : ""}</span>`);

/** The spec header row's own time cell: what its phases have come to so
 *  far, summed.
 *
 *  Not "when the spec was made" any more — that read as a second,
 *  unrelated clock next to Cost, which already sums live — and not
 *  gated on the workflow being finished: a spec still missing a phase,
 *  or stopped by an error, has genuinely spent whatever its settled
 *  phases show, and this cell says so rather than a bare dash. While a
 *  phase is running, `data-elapsed` mirrors `phaseDurationCell` exactly
 *  so the page's own per-second tick (`specs-client.ts`) counts this
 *  cell up too, with no further server involvement. */
export function activeDurationCell(g: SpecGroup): string {
  const ms = g.totalDurationMs ?? 0;
  // `0s`, never a dash: the column answers "how long", and nothing
  // recorded is an answer to that question. A dash reads as "unknown",
  // which is a different thing and one this cell never means.
  const text = esc(durationLabel(Math.max(0, ms)));
  return g.totalDurationSince
    ? `<span class="archive-duration" data-elapsed="${esc(g.totalDurationSince)}">${text}</span>`
    : `<span class="archive-duration">${text}</span>`;
}

/** The row's total as the head row's Time cell holds it, for the caption
 *  line's phone copy: a locked row's figure is the archived
 *  one, every other row's counts while a phase runs. */
export function specTotalCell(g: SpecGroup): string {
  return isArchivedRow(g) ? archiveDateCell(g.totalDurationMs ?? 0) : activeDurationCell(g);
}

/** One phase line's time cell: how long that phase took, or how long it
 *  has been going.
 *
 *  A running one carries `data-elapsed` — the instant to count up from
 *  — and the page's own clock rewrites the text once a second from
 *  there. The server still writes a figure into it, so the cell says
 *  something with script switched off; and the mark is a `<span>` of
 *  fixed content in a cell that is already there, so a phase starting
 *  or stopping moves nothing on the page around it. */
export function phaseDurationCell(latest: QueueRowView | undefined, step: string, now: number): string {
  const d = latest ? phaseDuration(latest, step, now) : null;
  // Empty when the QUEUE has nothing to say, so the caller can fall back
  // to the phase file's own `Time spent:` stamp — `create`'s
  // is the only record there is for a phase no job ever ran. The `0s`
  // every phase ends up showing is written once, after that fallback,
  // rather than here where it would swallow the stamp.
  if (!d) return "";
  const text = durationLabel(d.ms);
  return d.live
    ? `<span class="muted small" data-elapsed="${esc(d.since)}">${text}</span>`
    : `<span class="muted small">${text}</span>`;
}

// `blank` because a header with nothing spent still owes the reader a
// dash, while an empty phase line should simply be empty. That
// distinction is the whole reason this takes a parameter the shared
// formatter does not — everything else about the cell is `usdOrTokens`,
// which is where the dollar/token pair is decided for the whole site.
// `settled`: this figure is a real answer, not merely
// unrecorded — a finished step whose own record genuinely says $0, which
// reads exactly like "nothing here yet" without it. Opt-in and
// default-false, so every existing caller that omits it keeps today's
// behaviour byte-for-byte.
export const costCell = (
  spentUsd: number,
  spentTokens: number | undefined,
  blank: string,
  settled?: boolean,
): string => {
  if (!(spentUsd > 0 || (spentTokens ?? 0) > 0 || settled)) return blank;
  // `spentUsd || undefined` used to be enough: the guard above already
  // means spentUsd > 0 or spentTokens > 0, so a 0 here only ever meant
  // "nothing to say in dollars, read the tokens instead" (a Codex-only
  // spend). `settled` adds a case that must print as $0.00
  // rather than fall through to that same undefined — but only when
  // there is no token figure either: a settled Codex step still owes
  // the same guarantee, tokens over an invented $0.00.
  return usdOrTokens(
    spentUsd > 0 ? spentUsd : settled && !((spentTokens ?? 0) > 0) ? 0 : undefined,
    spentTokens,
  );
};

/** One pip per phase: green for a phase that has run, the accent for the
 *  one running now, grey for a phase still ahead. There is no failure
 *  colour in the strip: a pip says how far the workflow got, and what
 *  went wrong is the badge's and the row message's to say. The whole workflow in six
 *  millimetres, on the line you are already reading — shared by the
 *  list's own row and the spec page's Overview tab, so the
 *  two can never show a different chain for the same spec.
 *
 *  `create` has a pip like the other four phases. Without one, create
 *  would read as a different kind of thing rather than as the phase
 *  already behind you — the same reason the phase line got a box of its
 *  own.
 *
 *  It does not go through `wordPhase` with them, though: create has
 *  past, queued and running states. A spec that exists was created,
 *  so the pip is past unless a create job is in flight right now.
 *  `done` used to be the reason — it comes from the git history, which
 *  counts only the runner's own `Run /aide-<step> for <folder>` commits,
 *  and a spec written by hand has no create commit, so every one of
 *  those showed a grey pip saying the spec had not been made yet.
 *  That gap is closed one layer down (`withFreshness` puts create into
 *  the set for any spec whose folder is on disk), so the phase LINE
 *  agrees now. */
export function phasePips(phases: Phase[], done: string[], lang: Language = "en"): string {
  return pips(
    phases.map((p) => ({
      kind: phasePipKind(p, done),
      title: stepLabel(p.step, lang),
      // How much of a running implement is behind it. The
      // fallback above is the latest attempt whatever became of it,
      // so the "only while it runs" half of the rule is what keeps a
      // stale phase from filling a pip for work that has stopped —
      // and that half lives in `completedThirds`, once.
      third: completedThirds(pipAttempt(p)),
    })),
  );
}

/** A job the runner is holding back: still queued, not started, and not
 *  merging an earlier step either. */
const waitsOnHold = (r: QueueRowView): boolean => r.state === "queued" && !r.landing && r.errorReason === "held-back";

/** The attempt a phase's pip speaks for: one that is running or merging
 *  first, even when a held-back job sits ahead of it, else whatever is in
 *  flight, else the latest. */
const pipAttempt = (p: Phase): QueueRowView | undefined =>
  p.attempts.find((a) => inFlight(a) && !waitsOnHold(a)) ?? p.attempts.find(inFlight) ?? p.attempts[0];

/** What one phase's pip is. An automatic hold still counts as queued.
 *  A hold that needs someone to act leaves the phase as the files and history say. The
 *  motion is for a phase whose job is running right now. */
export function phasePipKind(p: Phase, done: string[]): PipKind {
  if (p.step === "create") {
    const attempt = pipAttempt(p);
    return attempt && inFlight(attempt) ? attempt.state === "queued" && !attempt.landing ? "queued" : "now" : "past";
  }
  // One rule, one function: what the FILES say, qualified by the
  // most relevant attempt (whatever is in flight, else the latest).
  // The pips used to read the job history alone, so a spec analysed
  // by hand showed four grey pips and a cancelled re-run turned a
  // finished phase grey again.
  const attempt = pipAttempt(p);
  const live = attempt && waitsOnHold(attempt) && !heldBackResolvesOnItsOwn(attempt) ? undefined : attempt;
  return wordPhase(done.includes(p.step), p.heldBack, live, { ...p.history, waiting: p.waiting, step: p.step, fileResult: p.fileResult }).pip;
}

/** The Time column for a locked row: how long the work took, and never
 *  anything else. A date here is a different question wearing the
 *  column's clothes, and an empty cell asks whether anything ran — so a
 *  spec whose phases summed to nothing reads `0s`, the same as an active
 *  row's. */
export function archiveDateCell(durationMs: number): string {
  return `<span class="archive-duration">${esc(durationLabel(Math.max(0, durationMs)))}</span>`;
}

/** What the "not landed" mark says on hover, age included.
 *  Spelled out here rather than at the call site so the fact and its
 *  freshness cannot drift apart — the same reason `driftPrefix` exists,
 *  and the same idea: an answer a schedule took is shown WITH how old
 *  it is rather than withheld.
 *
 *  `relTimeLabel`, not `relTime` — this goes in a `title` attribute,
 *  where markup would show as literal tags. `checkedAt` is epoch ms
 *  (the checker's cache stamp) and the label takes an ISO string. */
export function notLandedTitle(checkedAt: number | undefined, now: number): string {
  const why = "its branch is still on origin — re-run archive";
  if (checkedAt === undefined) return why;
  return `${why}, checked ${relTimeLabel(new Date(checkedAt).toISOString(), now)}`;
}

/** When the spec was created, as the collapsed row on the Specs list says
 *  it: the date and the time to the minute, in the server's own time, the
 *  same in every language. What the Created sort orders by. Empty for a
 *  spec git could not date. */
/** `createdLabel` as markup, its year in a span of its own, which a phone
 *  leaves out where the line has room for the rest alone. */
export function stampHtml(at: string | undefined): string {
  const label = createdLabel(at);
  return label ? `<span class="stampyear">${esc(label.slice(0, 5))}</span>${esc(label.slice(5))}` : "";
}

export function createdLabel(createdAt: string | undefined): string {
  const at = createdAt ? new Date(createdAt) : undefined;
  if (!at || Number.isNaN(at.getTime())) return "";
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`;
}
