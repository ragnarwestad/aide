import { specRunChoices } from "./row-state.ts";
import { specRunDialog } from "./phase-rows.ts";
import { t, type Language } from "../../../i18n";
// The spec's own header row: what it is, how far it has got, what it
// has cost, and the one thing that can be done about it.

import { specReference } from "../../../project/spec-folder.ts";
import { specPagePath } from "../spec-page";
import { badge } from "../../ui/components";
import { rowLabel } from "../../ui/components/spec-name.ts";
import { esc } from "../../ui/html.ts";
import { inFlight, specStateChip } from "../../ui/job-state";
import type { SpecsPageOptions } from "./";
import { groupKey, isArchivedRow, type SpecGroup } from "./data-model";
import {
  activeDurationCell,
  archiveDateCell,
  costCell,
  createdLabel,
  stampHtml,
  phasePips,
} from "./cell-helpers.ts";
import { foldControl, stateAction } from "./row-controls.ts";
import { LIST_COLUMNS, SPECS_LIST_COLUMNS } from "./row-shared.ts";
import { rowAnchorId, specLocked } from "./row-state.ts";
import { SPEC_HEAD_CLASS } from "../../../page-contract.ts";
import { specState, specStateLabel, waitingForGroup } from "./data-model/spec-state.ts";
import { jobState } from "./data-model/job-state.ts";
import { capitalizeFirst } from "../../../messages/shared/written.ts";
import { firstSpecActionLabel, PDF_UNAVAILABLE, pdfControl, specActions, type SpecActionView } from "../spec-page/overview.ts";

// One line about the spec: what NOTHING ELSE on the row says. It goes
// blank rather than fall back to "no status recorded yet". No phase
// status belongs in this column at all — the markers and the State column are where a
// spec's progress is said — and a line with nothing to say says nothing.
function specSummary(g: SpecGroup): string {
  const bits: string[] = [];
  // NOT the title, and NOT the phase (2026-08-21), and NOT the
  // percentage. The folder name above IS the title — in slug
  // form once landed, in the form's own words while it is not
  // (`specHeadRow`'s `spec` constant) — and said it twice; the
  // phase is what the pips and the State column are for. The percentage
  // counted the checkbox rows the implement step ticks, and implement is
  // ONE step — so it read 0 until implement finished and 90-something
  // after, never anything between. Two specs on the same day both read
  // "0% done", one with 21 task rows behind it and one with 4. What is
  // left is what neither the pips nor the badge carries.
  if (g.dependsOn.length) bits.push(`Depends on: ${g.dependsOn.map((d) => esc(specReference(g.project, d))).join(", ")}`);
  return bits.join(" · ");
}

// The header line for one spec: what it is, how far it has got, what it
// has cost in total, and — beside the state that says why — the one
// thing that can be done about it (`stateAction`). Which
// phases a press would run is said on the phase lines beneath
// (`phaseSubRows`), one box per line, and on the button's own label.
export function specHeadRow(
  g: SpecGroup,
  opts: SpecsPageOptions,
  opened: Set<string>,
): string {
  const lang = opts.lang ?? "en";
  // Whether this row is a RECORD rather than a control. It
  // is asked once here and consulted wherever the row would otherwise
  // read live-only state, exactly as `busy` already is — the difference
  // being that `busy` says "not right now" and this says "not ever
  // again, without a Reopen first".
  const locked = isArchivedRow(g);
  // An open row's one action, at the end of the date's cell just before
  // the state, as a job row's is.
  const action = !opts.openSpec && opened.has(groupKey(g.project, g.specFolder)) ? stateAction(g, opts) : "";
  const openAction = action ? `<span class="actionslot">${action}</span>` : "";
  // Four answers, not three: a spec that has never run, one with a job in
  // flight, one whose last job is over, and an archived one. Written as
  // `data-run`, a marker no stylesheet styles.
  const runState = locked ? "archived" : !g.lead ? "new" : inFlight(g.lead) ? "live" : "past";
  const spec = specNameLabel(g, opts, lang);
  const stateBadge = headStateBadge(g, lang, !!opts.openSpec);
  const run = opts.openSpec ? specRunDialog(g, opts) : { control: "", dialog: "" };
  const columns = opts.openSpec ? SPECS_LIST_COLUMNS : LIST_COLUMNS;
  const actionView = headActionView(g, opts, locked);
  const actions = !opts.openSpec ? "" : !g.named ? run.control + run.dialog : specActions(actionView, run.control + run.dialog, lang);
  // The PDF link stands at the right end of the title line, as a group's menu does on its card.
  const pdf = opts.openSpec && g.named ? pdfControl(actionView, lang) : "";
  // What goes under the name. A locked row draws nothing here
  // — `specSummary` has no path for it at all: it draws a title
  // for an unnamed create job and the dependency list, and an archived
  // row is `named` with nothing left to depend on. The description
  // stays searchable (`g.description`, read by `matchesSearch`); only
  // showing it under the title goes.
  const under = locked ? "" : `<div class="spec-title">${specSummary(g)}</div>`;
  return (
    specTitleRow(g, opts, opened, { lang, runState, columns, spec, pdf, under }) +
    specStateRow(g, opts, { lang, locked, openAction, stateBadge, actions })
  );
}

// The spec name is the way IN, and it opens the SPEC —
// all four of its files as they stand — rather than whichever job
// happened to run last. Which means EVERY spec has somewhere to point:
// the old branch here said "a spec that has never run has no job page
// to point at, so the name is text", and that is the sentence the spec
// page invalidates. The phase lines below still link to jobs, because
// a phase's page is that phase's own run.
// The diff link sits beside it rather than replacing it — nothing a
// reader uses today disappears.
// `.label` so the name clamps to two lines with an ellipsis
// (src/render/css.ts `.spec-name > .label`, reworked 2026-08-26): a
// one-line clamp hid most of a long folder name behind a click.
// `<project>:<folder>` since 2026-08-21. The project used to open the
// line under the name, beside the title; it belongs to the NAME — a
// folder number is only unique within its project — and the line
// under it now carries what nothing else says.
// `data-goto`: a real navigation to a different document,
// which no script can swap in — so the click is MARKED and the
// browser is left to get on with it. Without it the reader saw the
// old page, unchanged, for however long `specPageView` took, and a
// click that changes nothing reads as a click that did not register.
// A create job's spec has no folder yet, so
// the row names itself after the title given on the New spec form.
// The PROJECT is known from the first moment either way, and is drawn
// on both: a create row without it was the one row on the list shaped
// differently from every other, for no reason a reader could see.
// What changes when the folder lands is that the name becomes a link
// — there is a page to open now — and gains its number, the
// identifier every other surface uses for this spec.
// The number, then the spec's own TITLE. The number is the identifier
// every other surface uses and is never reused; the title is what a
// reader recognises the spec by. The slug between them said the title
// over again in hyphens, and is left to the link's href.
// A create job has neither number nor folder yet, so its row is the
// title alone until the folder lands.
// No title on disk — a spec whose 1-description.md says none — leaves
// the folder name standing on its own: it already carries the number,
// and prefixing it again read "81-81-queue-and-runner".
/** The spec's name on its row: the project, then the number and title. */
function specNameLabel(g: SpecGroup, opts: SpecsPageOptions, lang: Language): string {
  const number = g.named ? g.specFolder.split("-")[0] : "";
  const specName = g.title ? (number ? `${number}-${g.title}` : g.title) : g.specFolder;
  // The project is a link to its page and the rest, from the colon, the
  // spec's part (`rowLabel`): the Projects icon in the project's link, and
  // on the Running tab the spec job's icon after the colon. The Specs list
  // leaves that icon out, since every row on it is a spec. The name sits in a span of its own beside
  // the colon: the label is a flex row, so a name that wraps hangs under
  // itself rather than running back under the project.
  // On the Running tab the title opens the Specs list at its row. The Specs
  // list (which sets openSpec) draws the title as text: its › opens the
  // spec in place, so there is nowhere else for the title to lead.
  // The tooltip is the IDENTIFIER — project and folder — which is what a
  // reader copies into a command or another page. A create job has no
  // tooltip, since the whole name is already on the line, and no spec page
  // to open yet, so only the project is a link.
  const identifier = `${g.project}:${g.specFolder}`;
  const base = { project: g.project, kind: opts.openSpec ? undefined : "spec" as const, name: specName, lang };
  const jobsHref = `/?q=${encodeURIComponent(`${g.project}:${number}`)}`;
  return g.named && opts.openSpec
    ? rowLabel({ ...base, title: identifier, href: g.hasJobs ? jobsHref : undefined })
    : g.named
    ? rowLabel({ ...base, title: identifier, href: `${specPagePath(g.project, g.specFolder)}#${rowAnchorId(g)}` })
    : rowLabel(base);
}

/** A create job whose folder has not landed has no spec to close or print
 *  yet: its row offers Run alone. */
function headActionView(g: SpecGroup, opts: SpecsPageOptions, locked: boolean): SpecActionView {
  const specLanding = ownMergeRunning(g, opts);
  return {
    project: g.project,
    specFolder: g.specFolder,
    archived: locked,
    closeAvailable: true,
    closeUnavailableReason: specLanding
      ? "a merge is in progress"
      : specLocked(g) ? "another job for this spec is still running" : undefined,
    pdfUnavailableReason: opts.pdfAvailable === false ? PDF_UNAVAILABLE : undefined,
  };
}

/** The head row's first line: the fold, and the name across the whole row. */
function specTitleRow(
  g: SpecGroup, opts: SpecsPageOptions, opened: Set<string>,
  o: { lang: Language; runState: string; columns: number; spec: string; pdf: string; under: string },
): string {
  const { lang, runState, columns, spec, pdf, under } = o;
  return (
    // `data-folder`, not `data-spec`: the attribute NAME would otherwise
    // end in the same "a-spec" that half the fixtures use as a folder,
    // and a test looking for a spec by name would find the markup.
    // `data-run` sits BEFORE `data-folder`: about twenty test helpers read a
    // head row by `data-folder="…">` with the `>` directly after it.
    `<tr class="${SPEC_HEAD_CLASS}" id="${esc(rowAnchorId(g))}" data-run="${runState}"` +
    (g.group ? ` data-spec-group-member="${esc(`${g.project}\n${g.group.name}`)}"` : "") +
    ` data-folder="${esc(g.specFolder)}">` +
    // The whole row wide, since 2026-09-22. It spanned the Spec and
    // Phase columns until then, and a long project name ate the line: a
    // spec on `woodstack-climate` started its title nearly halfway
    // across the cell and wrapped after a handful of words, while the
    // three figures to the right sat on a line of their own anyway.
    // Nothing else stands on this line, so there is nothing for the
    // title to share it with.
    // The row's own button rides with the name, at the end of the name
    // box — where the pips were until 2026-09-07. The workflow is
    // LINEAR, so the button's label says how far the spec has come:
    // "Implement" means create and analyze are behind it. The pips drew
    // that same fact a second time, in the widest column on the row.
    //
    // The badge is left alone in the State cell by the same move, which
    // is what lets the table align the two by column instead of by two
    // hand-set widths inside one cell.
    // The chevron spans BOTH of the header's lines and is centred in
    // them: it opens the whole spec, not the title line, and a control
    // one line tall was hard to hit (asked for 2026-09-22). Out here it
    // also gives the title and the pips below it the same left edge for
    // nothing — they both start where this cell ends.
    `<td class="foldcell" rowspan="2" data-col="fold">${foldControl(g, opts.filter ?? {}, opened, lang, opts.listPath, !!opts.openSpec)}</td>` +
    `<td colspan="${columns - 1}">${pdf ? `<div class="groupheadline">` : ""}<div class="spec-name">${spec}` +
    `</div>${pdf ? `${pdf}</div>` : ""}` +
    under +
    `</td>` +
    `</tr>`
  );
}

// Line 2, its own row since the title took line 1 whole. A ROW and
// not a grid on the one above: the table already sizes these
// columns, and it drops them one at a time as the box narrows
// (list.css's four breakpoints) — mirroring those percentages in a
// grid would be the same six widths written twice. What a phone
// shows falls out of the same markup: there the last three columns
// are zero, so the figures land beside the badge by themselves,
// which is what narrow.css used to lay out by hand.
// 
// `data-folder` again, so a helper can find this line on its own;
// the anchor id, `data-run` and the `spechead` class stay on the
// title's row, which is the row every other reader looks for.
/** The head row's second line: when it was created, its state, and its figures. */
function specStateRow(
  g: SpecGroup, opts: SpecsPageOptions,
  o: { lang: Language; locked: boolean; openAction: string; stateBadge: string; actions: string },
): string {
  const { lang, locked, openAction, stateBadge, actions } = o;
  return (
    `<tr class="specstate" data-folder="${esc(g.specFolder)}">` +
    // At the left, in the columns the title no longer needs, when the spec
    // was created, which is what the Created sort orders by. The Running tab
    // adds the pips at the cell's right edge, which say how far a spec that
    // is being run has come; a phone has room for the pips alone.
    `<td colspan="2">${opts.openSpec
      ? `<span class="muted small">${esc(createdLabel(g.createdAt))}</span>`
      : `<span class="createdpips"><span class="muted small">${stampHtml(g.createdAt)}</span>` +
        `<span class="pipslot">${phasePips(g.phases, g.done, lang)}</span>${openAction}</span>`}</td>` +
    // The badge says what is happening, or — once nothing is — the
    // resting state and what can happen next. No sentence
    // under it says what to press: the control names the
    // phase it would run, so such a line would tell a reader to press what
    // they were looking at, to do what it already said. The pips and the
    // badge each answer a narrower question of their own.
    //
    // No button stands here: the row's one action rides the caption line
    // inside the fold (`phase-rows.ts`), so this row is information and
    // nothing else.
    // `.badgeslot` mirrors `.actionslot`: an invisible holder that can
    // reserve a width (mobile does) without stretching the pill inside
    // it — a min-width on the badge itself widened the coloured pill
    // (2026-08-24).
    // The pips ride in front of the badge for a PHONE only (narrow.css
    // lays the two out on the row's second line, the pips at the left
    // and the badge over the phases' own state column). A desktop hides
    // them: there the button's label already says how far the spec has
    // come, and the pips drew that fact a second time.
    `<td data-col="state">${stateBadge ? `<span class="badgeslot">${stateBadge}</span>` : ""}</td>` +
    (opts.openSpec
      ? `<td data-col="actions"><span class="row">${actions}</span></td>`
      : "") +
    // How long the spec's phases have come to, summed. The most recent
    // job's own start would throw the row to the top of a list sorted by
    // it on every run, and the spec's own creation date says nothing about
    // the work. A dash
    // where nothing has settled yet. The spec's PDF is among the open
    // spec's actions, beside Close and Update.
    (!opts.openSpec ? (locked
      ? `<td class="archive-date" data-col="started">${archiveDateCell(g.totalDurationMs ?? 0)}</td>`
      : `<td data-col="started">${activeDurationCell(g)}</td>`) : "") +
    (!opts.openSpec ? `<td class="num" data-col="cost">${costCell(g.spentUsd, g.spentTokens, "–", g.done.length > 0)}</td>` : "") +
    `</tr>`
  );
}

/** Whether this spec's own merge is running; another spec's merge in the
 *  project leaves Close offered, since Close's merge waits for the lock. */
function ownMergeRunning(g: SpecGroup, opts: SpecsPageOptions): boolean {
  return (opts.groupJobs ?? []).some((job) => job.project === g.project && job.specFolder === g.specFolder && job.landing);
}

export function firstActionLabel(g: SpecGroup, opts: SpecsPageOptions): string {
  const locked = isArchivedRow(g);
  const specLanding = ownMergeRunning(g, opts);
  const view: SpecActionView = {
    project: g.project, specFolder: g.specFolder, archived: locked, closeAvailable: g.named,
    closeUnavailableReason: specLanding ? "a merge is in progress" : specLocked(g) ? "another job for this spec is still running" : undefined,
    pdfUnavailableReason: opts.pdfAvailable === false ? PDF_UNAVAILABLE : undefined,
  };
  const runAvailable = specRunChoices(g, opts).length > 0;
  return firstSpecActionLabel(view, runAvailable, opts.lang ?? "en");
}

// A pull request open for this row's branch is a fact about the work,
// not a second state the spec is IN: it is true for the whole window
// from implement opening one to the branch finally landing, so it says
// nothing about which of the states the spec passes through in between
// it sits beside. It is said on the notice line instead, ranked among
// this row's other marks (`errorMarkNotices`/`archivedRowNotices`,
// row-marks.ts).
// The earliest phase the spec's own files say has not happened — the
// same one `chosenSteps`/`actionState` name a box or a button for
// (from the same `nextPhase()` call below, so the badge and the button cannot name
// different phases).
// Worded for a reader here through `stepLabel`, so a phase added to
// `STEP_LABELS` later reaches this sentence too.
// NOT on a locked row. `nextPhase` deletes `archive` from
// the done-set before it looks for what is missing — right for a spec
// still on the active list, and wrong for one whose folder has already
// moved: it resolves to "archive" for every archived spec there is,
// and `restingChip` would draw "ready" beside a spec that is finished.
// What the State column says for a locked row, drawn directly rather
// than through `stateCell`/`restingChip`: those two answer "what is
// happening, and what can happen next", and for this row the answer to
// both is that it is over — the bare word, always.
// A branch left open or not landed is an ERROR, not a second state,
// and is said on the notice line instead (`archivedRowNotices`).
// A closed row's badge word is CLOSED_STATE
// ("closed"), never ARCHIVED_STATE — same literal-word precedent this
// badge already followed for "archived", now told apart by `g.state`.
/** Jobs shows the active job or the progress of a settled spec. */
export function headStateBadge(g: SpecGroup, lang: Language, onSpecs = false): string {
  if (g.lead?.queuePosition?.id) return specStateChip(g.lead, lang, {}, !onSpecs);
  if (!onSpecs && waitingForGroup(g)) return badge("waiting", t(lang, "list.state.waiting"));
  if (!onSpecs) {
    const state = jobState(g);
    if (state === "held-back") return badge("waiting", capitalizeFirst(t(lang, "state.heldBack")));
    if (state === "created" || state === "analyzed" || state === "implemented") {
      return badge("ready", t(lang, `list.state.${state}`));
    }
    if (state === "done" && isArchivedRow(g) && !(g.lead && inFlight(g.lead))) return badge("done", t(lang, "list.done"));
    if (g.lead && state === g.lead.state) return specStateChip(g.lead, lang, {}, true);
    if (state === "failed") return badge("refused", t(lang, "list.state.failed"));
  }
  const state = specState(onSpecs ? g : { ...g, executionGroupActive: false });
  const label = specStateLabel(state, lang, onSpecs);
  const variant = state.key === "active" ? "running" : state.key === "archived" || state.key === "closed" ? "done" : "ready";
  return badge(variant, label);
}

