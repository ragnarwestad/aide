# The specs list and the spec page

## Table of contents

- [The row, open and shut](#the-row-open-and-shut)
- [The row's controls](#the-rows-controls)
- [What is ticked, and why](#what-is-ticked-and-why)
- [Which phases a spec has had](#which-phases-a-spec-has-had)
- [The State column](#the-state-column)
- [The notice line under the name](#the-notice-line-under-the-name)
- [Judging a held-back archive from the row](#judging-a-held-back-archive-from-the-row)
- [Not verified, and Failed](#not-verified-and-failed)
- [A phase's own transcript](#a-phases-own-transcript)
- [Which tests prove a criterion](#which-tests-prove-a-criterion)
- [Forms the page script posts](#forms-the-page-script-posts)
- [The create line, and the pips](#the-create-line-and-the-pips)
- [A failed create](#a-failed-create)
- [Filtering and searching the list](#filtering-and-searching-the-list)
- [Changing a running job's tail](#changing-a-running-jobs-tail)
- [The spec page](#the-spec-page)
    - [Saving from the page](#saving-from-the-page)
- [What the script adds](#what-the-script-adds)
- [The page changes when something changes](#the-page-changes-when-something-changes)
- [A spec's date does not move, and a phase says how long it took](#a-specs-date-does-not-move-and-a-phase-says-how-long-it-took)

---

What a row on `/specs` says, what its controls do, what a spec's own page shows, and how the page keeps itself current.
The queue behind the rows is on [Running specs](running-specs.md); how a step's branch merges is on
[Branches and merging](landing.md). What a row's own error sentence has to say is the one rule on
[Error sentences](error-sentences.md).

The Specs tab shows the number of open specs: Created, Idle and Reopened. The total updates live across all
projects on the board and does not change with the page's search or filters. Active, archived and closed specs
are excluded; on a phone the number stays beside the Specs icon.


## The row, open and shut

One row per spec, not per job, and shut by default. A shut row shows the Projects icon before the project and the spec
icon before the spec's name and title, followed by one status line.
On the Specs list that line is when the spec was created (the date and the time to the minute, what the Created sort
orders by), its state and its actions. The list has four headings: Created, Specification, State and Actions. It sorts
by Created, Specification, State and Actions. Actions sorts by the localized name of the first action the row offers.
On the Jobs tab the line is the Updated stamp — the newest time any of the row's jobs was made, started or finished,
which is what the tab orders by — with the phase pips at its right, the state, the time and the cost. A phone from
430px shows the stamp without its year (none on a card with six or seven pips below 470px); a narrower one shows the
pips alone. Under the row sit its notice lines, the `N not verified`
line among them when the spec has one. They belong to the shut row, so a reader sees what went wrong without opening
it.

The row's chevron is a link to the spec's own address (`/specs/<project>/<spec>`), so one row is open at a
time. It carries the list's view (state, project, sort, search) and ends in the row's anchor, so the
open row is in view. The open row's chevron leads back to `/specs`.

On the Specs list the page script takes a plain press on a shut chevron and opens the row where it is, without loading
a page. The standard Loading dialog blocks page input until the detail request settles. The spec's address is pushed, and the page asks that address with
`?detail=1`: the answer is that spec's rows with the spec drawn in its detail row, followed by a `<script src>` for the
tab's editor or viewer when it needs one, which the page script adds as a new script so the bundle mounts in the row.
`spec-detail-drawn` is then sent on `document`, which `spec-form-actions.ts` hears and binds Save and Cancel for the
forms just drawn. A spec that was open is shut where it stands and its rows are drawn again for the new address; if it
sat above the pressed row, the list scrolls back by its height, so the pressed row stays where it was on the screen.
When the spec cannot be loaded (an answer that is not 2xx, a request that fails, or an answer with no detail row), the
row says so in its own area, from the row's `data-failed` sentence, and the page accepts presses again.

Back to `/specs` shuts the open row where it stands, and a Back while the spec is still on its way drops the request.
Back or Forward to a spec's address loads that page. The press is left to the browser, which loads the spec's address as
a page, for a modified click, a page without script, and an open spec whose Save is active, since the browser's
leave-page question is the one that guards an unsaved edit; Back to `/specs` with such an edit puts the spec's address
back and loads the list, so the same question is asked. The criteria's › redraws that spec's rows alone: the
page asks for `?rows=1&only=<project>/<spec>` and replaces just those rows, since the whole list runs to a megabyte once
the archive is on it. That chevron is a spinner until they are back. The page asks its own address: `/specs?rows=1…`
or `/specs/<project>/<spec>?rows=1…` here, and `/?rows=1…` on the Jobs tab, which draws the same rows for the specs it
shows and folds its rows in place. Every other link on the page takes the folds from the address rather than from its
own href, which was drawn before the last ›.

Each spec is a card: its rows share one rounded frame on the page's ground, and an empty `tr.specgap` row after the
group's last row puts the space between two cards. The gap closes a group rather than opening the next, because the
row refresh treats a spec as its head row and every row up to the next head row — a gap in front of a spec would be
swapped away with the spec above it.

Opening is a link to the spec's address, and the address is what says which row is open: `/specs` draws every row
shut, and `/specs/<project>/<spec>` draws the list with that row open. `/specs?open=<project>/<folder>` (a link
that bookmarks and other pages still use; a push notification opens the Jobs tab instead) answers a redirect to the spec's address, with the rest of the query, when there is such a spec;
with several keys it goes to the first. The Jobs tab is the other page that draws these rows, and it keeps `?open=`
for its own folds.

On the Specs list an open row is the spec: its title line, short state, description, settings, dependencies,
acceptance criteria and the spec documents. It shows no phase lines, steps or logs. The Jobs link opens the Jobs tab
with every round of this spec and no other row. Run opens a dialog for choosing the phases and each phase's AI and
model. When the job starts, alone or with other specs as a group, the dialog closes and the reader stays on the
Specs tab, with the list's filters and scroll position as they were and the spec's row showing its new state.

The Jobs tab's open row reveals the workflow phases underneath, always in that order, so how far a spec has got
is readable without counting rows. The phase lines sit directly under the row; its message rows come after them.
A phase never run shows a muted "not run yet". A phase run more than once shows its LATEST attempt with the count
beside it, because a re-run is ordinary.

The Specs header carries the spec state. While a phase runs or merges, it says Active, without the phase name.
The Jobs header instead names what is happening, such as Analyzing, Implementing or Archiving. The Jobs
row keeps the detailed state for that run. A finished job says Done, including when its spec is archived or closed.
An archive that did not merge says Failed and offers Archive again. Reopen is offered on Specs, never on Jobs.

The header is two lines: the title, kept to one line and cut with an ellipsis where it does not fit, then the status
line. On the Specs list an open row is drawn the same as a shut one. On the Jobs tab an open row drops the second
line, and the caption line carries the spec's summed Time and Cost instead, over the phases' own figures. Each phase line says its own state, failed, stopped and held back included, so the badge and the pips would
only say it twice. A phone lays the caption line out the same way: the captions, then the row's button in the state
column at the phase badges' own size, then the total in the Time column.

## The row's controls

The Specs list puts the spec's buttons in the Actions column. Its help mark comes first, followed by Run, Reopen and
Close, each only when it applies. The PDF link stands at the right end of the title line. The Actions heading sorts
by the first action's name, and the controls align with the right edge. The State column contains the spec's state and no control. The open spec's tab row contains navigation
only. On a phone the Actions cell takes a full line and wraps its controls,
so every action remains reachable without scrolling the table sideways.

The Jobs tab's open row adds one line per phase and a caption line above them. Each phase line carries its own tick box, its
own AI select and its own model select — the AI select only when more than one tool is configured, since one tool
is nothing to choose between. On a narrow screen the two selects collapse into one disclosure labelled with what
they are set to, `Claude/sonnet`.

The caption line carries the job row's action, and the row draws one at a time. While nothing of this spec is
running it is the run button, **labelled with the phase it would run** — "Implement", not "Run" — and disabled,
still named, when that phase is unticked. Pressing it queues everything ticked as a single job in the workflow's
order: the browser submits checkboxes in the order they are drawn, so ticking `implement` before `analyze` still
queues analyze first. While something is running it is **Cancel** instead, a button that opens a confirmation
dialog whose OK posts the cancel; like Close and Reopen, it needs script. While `create` is the running step there is no
button at all: cancelling it would throw away the title and the description with no spec left to run again from.

A reader who wants to start a new job presses Run on Specs. The dialog uses the recorded phase choices when they
exist. Otherwise it ticks every unfinished phase and uses the board's default AI and model for each. A reader who
wants to stop between steps chooses one phase at a time.

**The Depends on picker is the last line of the open row**, after the phase lines, for every spec that is neither
archived nor closed and whose folder exists. It offers the specs the New spec form offers for the project, less the spec
itself, with the ones the spec depends on ticked; a dependency since archived or closed is no longer offered but stays
ticked until it is removed. The scan resolves each entry of the `Depends on:` line to its folder, so a bare number ticks
the spec it names. Save posts the picker to `POST /api/queue/specs/<project>/<spec>/tracking` and the rows are redrawn
in place; Cancel puts back what the server drew. A tick not yet saved outlives a redraw, each row's picker apart from
the others. While a job of the spec is queued, running or merging the picker shows only what the spec depends on, with
no list to pick from and no Save or Cancel, as the phase lines above it are locked then. A spec alone in its project that depends on nothing reads "Depends on: none", with no list to pick
from. Under the picker, in the same form and saved by the same Save, are the four settings the spec was created
with, using the same settings as New spec: the three analyze reads — Acceptance ticking required, "Acceptance criteria
checks" and "Let me choose the approach" — take a change until analyze has run and while no job of the spec is queued,
running or merging; "Let AI formulate acceptance criteria", which create has already used, is locked with
no field name. A change not yet saved outlives a redraw and offers Save and Cancel, which are pressable only while a field differs from what was saved, as a tick does, and it outlives a job too: the locked card shows
what was saved meanwhile, and the change comes back when the job ends on a field that can still be changed. What can be changed,
whether Save and Cancel show, and what Cancel puts back are decided in one place, `cardStep` (`src/project/spec-card.ts`), which the
row's drawing, its page script, New spec and the tracking route all ask. On a spec with an open `aide/<folder>` branch the picker and the row's own line show the branch's `Depends on:`
line, since a save is written there; archive stays held on what the checkout names too, because the runner's own check
reads the checkout.

Execution-group membership is created on Running, not on an individual Specs row. Every member keeps four progress
pips on Specs and Jobs, but its Archive pip follows the group's shared Archive job. An active grouped member has no
individual Archive phase line or action. Its Archive details name and link to the group. The combined card owns the
shared Archive line, progress and Start, Cancel or Archive action on Jobs.

**A phase the running job has already passed is disabled; one still ahead of it is not.** The queue would refuse a
duplicate of a phase the job already holds, so its box is shut. The phases in the job's tail are a different
question, and their boxes stay live: each posts itself to `POST /api/queue/<id>/steps` as it is ticked, with no
button to press — see [Changing a running job's tail](#changing-a-running-jobs-tail). That one control needs the
script; everything else on the row does not.

## What is ticked, and why

The choices are in the Run dialog on Specs and on the phase lines on Jobs. Before the first Run, every remaining
phase is ticked and uses the board's default AI and model. After Run, what was ticked is the recorded choice until
the reader changes it on a later Run.

A spec with no such choice recorded — no create, no Run — falls back to ticking every phase it has not had. A
phase already done is left unticked either way; ticking it anyway is a rerun, and no rule stands in the way. A
recorded choice that ticks nothing at all is honoured exactly as given, which is what keeps a finished-looking
spec from offering an Archive nobody asked for. A recorded choice whose every phase has since run is spent, and
the row ticks the phases it has not had instead: a spec run through Implement alone is offered Archive next.

Two kinds of spec are offered a round rather than given one: a spec whose archive is held back on unticked
acceptance criteria, and a spec reopened with its files kept whose implement has already run. For both, Analyze and Implement are offered but
never ticked by default, whatever was recorded, and Archive is ticked — the recorded choice names the round that
has just run, and a press meant for archive must not start another.

## Which phases a spec has had

**One line decides it, and nothing else:** `- **Workflow steps completed:** create, analyze` in the Tracking info
of its `4-status.md`. Each step writes its own name there once it has succeeded, and `core/rules/spec-structure.md`
§ 4-status is where that contract lives.

Nothing is inferred from a file's size, from a heading being present, or from a percentage. Each of those is a
proxy for the question rather than an answer to it, and a proxy that reads a spec as analysed before analyze has
run sends the next step off an empty template. A status file carrying no such line has had nothing as far as the
page is concerned: a spec that reads as unfinished is visible and is fixed by running the step, where a silent
guess is neither.

A step whose newest run failed is not done, whatever an earlier run left in that line: the row reads Failed and
offers the step again, and it reads Done once a later run of that step completes. A stop counts as a failure by
`leavesStepUndone` (`src/step-endings.ts`, read from `core/scripts/lib/step-endings/catalog.json`); `timeout`, `provider-limit` and a cancel leave the earlier Done as it
was. A step stopped at `model-at-capacity` is not a failure either, but leaves its step to run again, as a stop on
the acceptance criteria does. The state file itself is not rewritten, so the gates that read it are unchanged.

The percentage keeps its own job. It says how far the TDD phases INSIDE implement have got, which is a different
question from whether implement ran. It is not shown on the row — implement is ONE step, so the figure reads 0
until implement finishes and 90-something after, never anything between, and two specs of entirely different sizes
both read "0% done". The spec's own page shows it in full.

## The State column

The State column carries the spec's own state and nothing else:

- **Created** — only Create has completed, or no job has run.
- **Idle** — work beyond Create has been attempted and none is queued or running now.
- **Reopened** — the spec was reopened and no phase has run in the new round.
- **Archived** or **Closed** — the spec is finished.
- **Active** — a job is queued or running, its branch is merging, or it belongs to an unfinished execution group;
  the phase name is shown on Jobs instead. Group membership takes priority over Archived and Closed until the group
  is completed or removed.

Every member of a prepared, queued, running, stopped, waiting-for-acceptance or archiving execution group shows Active
and has no individual Run button. A completed or removed group no longer affects the member's state or Run button.
While the group is queued, running or archiving, Close and document editing are unavailable, and the spec's settings,
dependencies and acceptance criteria cannot be changed. The server also refuses direct write requests in those states.
The group's own controls remain available; a member's own queued or running job keeps its ordinary controls.

When a job waits, stops, fails or is held back, the State column keeps showing how far the spec itself has got. The
Jobs tab shows what happened to the job. How many acceptance criteria are not verified is the row's own notice line
(see [Not verified, and Failed](#not-verified-and-failed)), not a mark in the State column. The open spec page shows
the same state as the list row.

A spec title links to the Jobs tab, filtered to that spec, when the spec has jobs. A spec with no jobs has a plain
text title. The header row has no separate Jobs button.

An analyze stopped on its acceptance criteria reads Failed, and its notice line names each fault the
plan review found. Its phase counts as not done, even on a spec analyzed before, so the Jobs tab's button offers Analyze again.

Analyze reviews shared file paths against the actual changes and completes its plan. Unrelated changes to the
same file are independent. When its decisions require another spec to finish first, the board adds that dependency
and queues Analyze and its remaining steps, held until the dependency archives. An informational notice names
what was added and why. Existing dependencies stay in place. A direct or indirect cycle rejects the whole update
and shows the chain; no dependency is added in that case. An overlap without a reasoned decision stops Analyze
without authorizing an automatic change.

## The notice line under the name

A push that never reached origin, a merge that did not finish, a pull request the code is waiting on (or one
`gh` could not open), an archived branch left open — these are facts about the work, not a second state the spec
is IN, so none of them draws a badge in the State column. Each is said once in the row's own notice line instead.

The notices are ranked, and joined with " · " when more than one applies, in a sentence written for a user: what
happened and what to do, never git's own stderr. Each keeps its own link where it has one, so a reader never loses
one fact's link by another fact joining it on the same line. Three stand in a box of their own and are never joined:
the held-back message, the test server's, and the preview link's. The preview link goes to the address a project's
host has built the spec's branch on, for a project whose manifest says `deployment.previewFrom: cloudflare-pages`; it
shows in the same window as the test server's link, and only once the build has succeeded.

A spec implement sent back to a full analysis, or whose analyze wrote a short analysis over a limit, carries one more
notice line, in the info variant of the row message component (`rowMessage()`, `dashboard/docs/design-system.md`): "Sent
back to a full analysis: <the sentence>". It is read from the `Sent back to a full analysis:` bullet in the Tracking
info of `1-description.md`, the create phase's own file, so it shows on a live and an archived row alike, and on the
spec page. Without the bullet, or with an empty one, the row draws nothing.

## Judging a held-back archive from the row

**A held-back archive can be judged without leaving the list.** The held-back message carries a › to its left. It
adds or removes the spec's key in `?checks=<project>/<folder>,…`, kept by every sort and filter link the way
`?open=` is, and unfolds the spec's acceptance criteria under the message: every criterion with its Notes cell and
a checkbox for its state, and nothing from the phase tables.

The one Save posts to the Status tab's own tick route with `?fromList=1`, so the ticks are stored the same way,
and the message goes once every criterion is settled — ticked, or marked Not
verified. Saving does not start the archive. Ticks not yet saved
survive the list's live redraw. A spec whose rows cannot be read draws one line saying so, with a link to its
Status tab, in place of the list.

## Choosing the approach from the row

**A spec created with "Let me choose the approach" ticked is asked which approach to build.** Its analysis marks
every approach in `3-solution.md` `(recommended)`, `(real alternative)` or `(considered and rejected)`. When two or
more are real alternatives and no choice is recorded, the row carries a waiting line, "Implement held back: choose
the approach to build, then press Save", and under it one radio button per real alternative: its letter and title,
linked to its lead on the Solution tab (`#approach-<letter>`, which the tab scrolls to), with the recommended one
picked and marked. Save posts the pick to the spec's approach route, which writes `**Chosen approach:** Approach X`
under the plan's Approaches heading, on the open branch when there is one.

- The recommended one: nothing more. An Implement held for the choice starts at the next tick.
- Another one: a job held for the choice is cancelled first, then the line is written, then Analyze is queued with
  the held job's remaining steps and their models, so the new plan is made for that approach and Implement and
  Archive follow it. With no held job, Analyze alone is queued.

Cancel puts the recommended one back. A pick not yet saved survives the live redraw. The line is quiet while an
Analyze or Implement runs or merges, gone once a choice is recorded in the newest round of the plan, and gone once an
Implement has completed without one. While any step of the spec runs, the radios are drawn disabled and there is
nothing to save. A spec that did not ask, or whose analysis found fewer than two real alternatives, has no such line.

## Not verified, and Failed

**Each acceptance row has two boxes, side by side at the right of its text.** They are offered under the › and on
the Status tab, in two columns under a one-line heading: "Verified?" at the right of the text's column, and "Yes"
and "Not yet" each over its own box (the heading is drawn once, where the list has a box, and each box's accessible
name repeats it). "Not yet"
is the "Not verified" box. A read-only mark (✅, ☐, "Not verified", "Failed") sits in the same two columns, so the
text stays at the left of every row. When acceptance ticking is required, every row starts open, including a
criterion no test proves. The reader sets Not verified row by row, or for every row by clearing "Acceptance ticking
required" when creating the spec. No skill sets the mark; the runner applies that saved choice after analyze.
A row marked Not verified counts as done, so archive is not held back by it, and an archived spec keeps an
info line `N not verified` on its list row, whose › unfolds the criteria. A live spec shows the count only under
the Not verified filter: before the archive every row of a spec that needs no ticking stands Not verified, so the
count says nothing yet. A closed spec has none. On a row
held back for unticked criteria the held-back line's › unfolds that list, and the count's line has none of its own.
While a job runs on the spec the unfolded list is drawn with its boxes disabled and nothing to save. When the rows cannot be read, the unfolded line says so and links to
the Status tab. The State filter has a "Not verified" entry that shows only specs with such a row, archived ones
included.

On an archived spec a Not verified row stays open to change, on the Status tab and under the › of the row's own
line, under the columns "Yes" and "Failed". It can be ticked, or marked Failed with a note saying what did
not hold; the note field appears under the criterion while Failed is ticked. Those two are the only changes an
archived spec accepts. Ticking the last Not verified row removes the line and the spec leaves the
filter.

**A Failed row keeps the spec in the Not verified filter and carries a Reopen button on Specs.** Jobs shows the
failed criterion without Reopen. The info line reads `N not verified · M failed`, each number only when above zero, and the filter matches a spec with at least
one row of either kind. A Failed row is open for archive and is drawn read-only with its `Failed:` note. The only
way out of that state is the Reopen button on the row, which opens the same dialog as the row's own
Reopen. Reopen puts the Failed rows back to open and keeps their notes; such a note counts as a changed criterion
for the rule that a new round needs at least one.

## A phase's own transcript

**A phase that has run unfolds to its own transcript.** Every phase line of the Jobs tab's open row that has run or is running,
or has something to explain about its state, starts with a ›. It adds or removes the phase's key, `<project>/<folder>:<step>`, in `?phases=<key>,…`, kept by
every sort and filter link the way `?open=` is, and it is a plain link.

The unfolded row starts with a `Model:` line when the step's run reported the id it ran on (a Claude Code step; an
archived phase reads it from its file's `Model id` line, with the recorded word for the choice), and nothing when it
reported none. A Claude id is read as its model's name and takes the family word's place, so `Opus` that ran on
`claude-opus-5-5` reads `Model: Opus 5.5`; any other id follows the choice, as `Model: Opus · <model id>`. It then shows the step's Log — the same log the Logs tab shows for the newest attempt
that ran the step, part by part and every line of it — in a box twenty lines tall that opens at its end and scrolls
back to the start, and a link to that step on the Logs tab. The row is a window on that one log, not a shorter copy:
Aide's own lines are in it in their place, so a Merge job's merge step and its test run show there while they go on.
A phase whose job the queue has forgotten says no messages are kept and links to the Logs tab itself.

**The Review and Verify lines under Implement are sessions of their own.** An implement step's review and, when a
Verify model is chosen, its verification run beside the implement session, and the result reports each with its
state, time, tokens and cost. The newest implement attempt's result gives the line its State, Time and Cost cells, and
a › that adds `<project>/<folder>:implement.review` (or `.verify`) to `?phases=`. Folded out, the line shows that
session's own bytes of the step's transcript, cut by the range the result carries and read as the tool that session ran
on (`sideMessagesFor`, `serve/spec-views/phase-messages.ts`); the implement session's log stays the Implement line's
own. The step's cost and tokens are the total over all three, which is what every total on the board adds up, and the
Implement line shows the total less the two side sessions. A session that did not run keeps its pickers, and its State and Time read "–" as a phase not run does. An archived or
closed spec shows the figures only while the queue still holds the run, since the phase file records the phase as one
figure.

**The Tests line under Implement counts the tests the newest implement brought.** The runner counts, in the step's
own commits, the test declarations added and removed per directory of test files (`test(`/`it(` in files named
`*.test.*` or `*.spec.*`, `def test_` in `test_*.py` or `*_test.py`) and writes them to the result as `testChanges`.
The line shows the totals, `+14 −2`, with the count per directory in its title, and the step's Files tab lists them
per directory above the changed files. An implement that touched no test file has no Tests line.

**The Review line under Analyze chooses the AI and model of the plan review.** It offers the same AI and model pickers
as Implement's Review line, and they are locked where Analyze's own are. With no pick of its own and none in Settings,
it shows the AI and model Analyze runs on next. Its State is Done once the spec's `3-solution.md` holds a Plan review
section with a `**Findings:**` line. On a short analysis, which writes no plan, it reads Skipped, with the reason in its
title; otherwise "–" before the review. Its Time reads "–", and it has no cost and no ›: the review
session's time, cost and log are Analyze's.

**The phase line's State/Action cell says the standard state alone; what explains it is in the unfolded row.** After the
`Model:` line come the phase's explanations, one info line each: the description changed since the analysis (analyze
only), no pull request could be opened for the latest attempt's branch, and the sentence the row's notice says about the
phase (`phaseExplanations`, `render/pages/specs-list/phase-messages/explanations.ts`). They are worked out from the
phase's state on every draw, never written into the transcript, so a new analysis or a pull request opened by a later
attempt takes them away. A phase that has not run but has one of them unfolds to them alone.
Above the Log the unfolded row lists the steps the attempt's log has marked, in the order marked and Aide's own among
them, as the job row's step lines do (`stepRows`, `render/pages/specs-list/phase-messages/index.ts`): the state, the
time once it ended or counting from its start while it runs, and the tokens, with a › to its own part of the Log. A
step's › and name stand one level in under the phase's name, its › where the phase's name starts, while its state, time
and tokens stay in their columns. On the Jobs tab, the step’s own unfolded log uses the same deeper level. The
step's key in `?phases=` is the phase's key and the step's index, `aide/01-x:analyze.0`. An attempt that marked no
step lists none.

**Tokens per step.** A step's tokens are the usage the stream reported between its marks, summed per model call. A
tool that reports usage less often than per call gives a step what can be attributed to it: Claude reports per message
(output tokens are the count at the message's start, so a step reads low on output), opencode per model step, and Codex
once per turn, so a Codex step shows a dash unless it was open through a whole turn. A run from before the marks were
recorded shows a dash on its model steps, for time and for tokens.
A phase that is only queued, or that nothing touched, has no ›.

## Which tests prove a criterion

**Each criterion names the tests that prove it**, here and on the Status tab: the tests whose names carry its
AC-id, from `ac-coverage.json`, which the runner writes into the spec's folder after a completed implement
(`core/scripts/lib/run-spec/record/ac-coverage.sh`). It is read from the spec's open branch, where implement wrote it, and
from the default branch once archive has merged it. Only lines the branch added count, since `AC-1` is in the tests of
many specs. Each criterion with tests has one compact line. It says **Unit** when a test that does not drive a browser
names the criterion, and **Browser** when a Playwright test names it. The line opens in place to a list grouped by file,
with the test names below each path and the Browser icon beside each Playwright file. The opened criterion stays open
when the list redraws itself. A file is a browser test when it imports `playwright`, `@playwright/test` or Python's
`playwright`, regardless of which folder contains it. Display names omit trailing criterion ids; the coverage record
keeps the original names.
A criterion
no test names gets an amber line saying so, unless analyze's Notes cell already says `Not tested:` and why.

## Forms the page script posts

Every control here is a real form, whose own fields are what a press sends, and the page script posts it: the Jobs tab's
button with the phases ticked, Cancel's OK, the checks' Save. Every action answers JSON, which the script reads (see
[what the script adds](#what-the-script-adds)); expanding a row is a plain link.

**New spec** is a link to `/new`, a page of its own; the list itself carries no form for making a spec. Such a form
would need a spec dropdown, and a dropdown could not stay current — the row refresh deliberately replaces the ROWS
alone, so a half-set control is never wiped, and a spec created since the page loaded would be in the list and not
in the dropdown. The notice that says the runner is unavailable stands outside every fold, so that a reader is
never a click away from learning that nothing here can spend money.

The page is called Specs, not Queue. That a queue orders the runs is an implementation detail — `QueueStore`,
`/api/queue`, `QUEUE_PROJECTS` and the rest keep the name; what a reader reads does not.

## The create line, and the pips

The first line is `create` — history, not a control. It reads done once `4-status.md` records it, which is
what the create step
writes into a new spec; a spec with a create job in the queue's history additionally shows that run (state, model, time,
cost, link), and a spec made by hand shows the line inert, the same way any phase run outside the
queue does. It has no checkbox. It has a pip like the other four, but not on their rule: `done` comes from the git
history, which counts only the runner's
own commits, so a spec written by hand has no create commit and would show grey. Create gets the LINE's rule instead,
and a spec that exists was created, so the pip is past unless a create job is queued or running right now.

Queued phases and queued group members use orange without motion, on both the letter and the bar.

**The running phase's own pip carries the motion.** The closed row is the whole interface for
the ordinary case, so "this is running" cannot live on a phase line that only exists once a row is expanded — a reader
watching the collapsed list would see no
motion at all. The signal is `.pip.now`, the running phase's marker: it already says WHICH phase without a word
(drawn in
`--accent`), so a lighter band skimming across it left to right, in the direction the four pips already run, adds "and
it is alive" in the same mark instead of a second element. A pulse was rejected — on a 14×4 bar it reads as an alert,
not as work in progress. Every running row animates on one shared timing rather than each starting when its row was
drawn, so several at once move together instead of shimmering at random. `phaseChip` has no `busy` option and
`css/index.ts` no `.phase.busy` — `SPINNER` is used by `btn()`'s busy variant and by `specs-client/press.ts`'s
in-flight-press spinner, a different fact with a different lifetime (see [what the script adds](#what-the-script-adds)).

`prefers-reduced-motion` is honoured here: `.pip.now` drops the animation and holds
`--accent` still, so a machine set to reduce motion still tells a running phase from a waiting one, just without the
movement.

A phase whose job the runner holds back has not started, so its pip reads as if no job were queued for it (grey for a
phase that has not run, with no motion), and the row's badge says it is held back (`phasePipKind`).

Filtering and sorting work on the spec's grouped jobs. "Active" means the spec has something in flight; sorting by
cost sorts on the sum. A spec's phase lines are the four and nothing else: a step outside them (`reopen`, `close`,
`explore`, `schedule`) draws no line, and the Logs tab on the spec page lists it. The spec's total time is
the sum over the four phases, so a step outside them adds nothing to it.

## A failed create

A refused Create says why beside the New spec form and keeps what was typed. It makes no provisional row or failed
create job because no job was queued.

## Historical failed creates

A create that ended without a spec (`failed`, or its own merge failed, still under its
provisional key, with no merge under way) is not a row in any project: it has no number and nothing to open. The top of
the list shows one message for it instead: the project, the title and the reason in the reader's language, with **Try
again** and **Dismiss**. A reason with no advice of its own is followed by what to press: **Try again**, then the
form's **Create**. A reason that says to press Create names the form's own button and says that **Try again** opens
the form; a reason with other advice, such as merging a spec that was made but not merged, gets nothing added. The
step's or the merge's raw output is kept on the record and shown behind the message's (?). Each failed create has its own message, newest first, and dismissing one leaves the others.

**Try again** opens New spec (`/new?retry=<job id>`) with the project, title and description filled in; the phases,
models and "Depends on" come up at the form's defaults. A project that is no longer offered is left unselected.
**Dismiss** hides the message; the record stays for the newest 50 dismissed, so an older notification still opens the
form. A message stays until dismissed, across page loads and restarts, because it is kept in `failed-creates.json` and not
on the queue job, which the queue drops after 200 jobs.

---

## Filtering and searching the list

Jobs and Specs initially show up to 100 matching top-level elements. Scrolling near the end loads up to 100 more;
Show more offers the same action without automatic loading. A Jobs group and all its members count as one element.
Search, filters, sorting and counts cover the complete eligible list, including older elements not loaded yet.
Changing the search, a filter or the sort starts with the first 100 matches again. A direct link can open an older
spec without loading every row before it.

The state filter is one axis, and `?state=` is where it lives. It is a dropdown of checkbox links. Ticking several
shows every row that matches any of them. `?state=` holds their keys separated by commas; one key still shows that
state alone. The button reads States whatever is ticked, as on the Jobs tab, and beside it stands the number of specs
the table shows, in brackets. On Jobs and Specs, a filter with a choice other than All has an accent-coloured dot and
border; choosing All clears them without changing the button's width. The phone's menu shows the dot beside the
filter's name. Counts reflect the rows the search lets through. The choices are:

- **All** — the default, checks every state and includes every row the search lets through.
- **None** — clears every state and shows an empty list.
- **Not archived** — everything not archived and not closed.
- **Active** — a job is queued or running, its branch is merging, or it belongs to an unfinished execution group.
- **Created**.
- **Idle**.
- **Reopened**.
- **Archived**.
- **Closed**.
- **Not verified**.

The default is `STATE_FILTERS[0]` and nothing else — moving an entry to the front changes the
default for every reader. Every entry, including All and None, carries its own `state=`
value explicitly, so choosing one always overrides whatever is remembered (see below).

**The ticked entries are remembered across visits, the same way the sort column is.** Choosing one sets the
`aide_state_<port>` cookie (`HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000`), port-suffixed so a test board and
the real one do not overwrite each other's memory; a request with no `state=` in the query string — the Specs tab's own
link, a bookmark, the back button — falls back to that cookie instead of always opening on "All". An explicit
`?state=` always wins and becomes the new memory. The search term (`?q=`) is never remembered this way.

**An archived spec is a row on this list**, and nowhere else — there is no separate archive page. Its row is a READER
row: its name as two links — the project to its page and the rest to its own `/specs/<project>/<spec>` page — under a two-line clamp, what its phases came to in
time, and Reopen. It draws no description — a locked row's description stays searchable but is not shown — and no
archive date: the Time column holds a duration and never a date. Reopen opens a dialog over the list that asks
whether to reset the analysis, the plan and the status as well; once the reopen has started the reader goes to the
Jobs tab, where the reopen is a row of its own. No model select, no tick box and no Run — the server
refuses every step but `reopen` for an archived spec (`ARCHIVE_ONLY_STEP`), and a control that would be refused is a
control that should not be drawn. The list shows no creation date on any row; the spec's page does, as the
Created line of its description's Tracking info.

**An archived spec whose code never merged offers Archive instead of Reopen.** When its own branch is still on
origin and not open for review (the "not merged" mark) — an archive whose code merge did not finish — the queue counts the spec as active: it refuses Reopen ("already active") and takes Archive again.
The Jobs row offers Archive again, with the Archive line's AI and model open to a pick and posted with it,
while every other phase line stays a record with its selects disabled (`offersArchiveAgain` and `lockedAsArchived`,
`render/pages/specs-list/data-model/filter-sort.ts`). While that archive runs, the job speaks for the row as it does
for a live one: the badge says what runs, the row offers Cancel, and the "not merged" line waits until the run is
over (`archivingAgain`, `row-state.ts`).

**What that row says a spec cost, in time,** is computed the same way whether the row is live or archived
(`totalDuration()`, `data-model/phases.ts`): a queue-measured span per phase — the worktree, the AI session, the commit
and the push, all of it — is preferred where the queue still remembers the job, and only where it does not (an archived
spec older than the queue's 200-job memory, or a phase no job ever ran) does the phase's own file stamp stand in, which
is the AI session's own duration alone. A total of `0` across every phase reads `0s`, the same as a live row's.

**Building archived rows is gated on the chosen filter** (`filterShowsArchived` in
`data-model/filter-sort.ts`, beside the filter table, so the gate and the entries cannot disagree). A row costs two
small file reads, Aide alone has archived well over a hundred specs, and this page rebuilds itself on every change
event on every open tab — so a view that cannot show an archived row builds nothing for one (a closed spec's folder
is under `archive/` too, so Closed opens the same walk). ONE exception: an archived spec whose own branch is still
on origin is built whatever the filter says, because it has NOT finished and the reading view is where that has to
be seen. That is also why there are two archived pseudo-states, `archived` and `archived-unlanded`. The second is:

- archived to the Archived entry;
- failed to the Failed entry;
- not-archived to the entry defined by excluding archived specs.

All three fall out of the filter tables rather than out of an exception inside the filter.

**`?q=` is a plain search**, a GET form carrying the rest of the view as hidden fields, matching the folder, the title
and the WHOLE description — including the part the clamp does not show, which the note under the field says out loud.
It reads live and archived rows alike, because they are rows on one list. With the page's script running, Search puts
the term in the address and draws the rows again in place, as the filter links do, on the Specs list and the Jobs tab
alike; a search for the term the rows already show, an empty one included, changes nothing.

## Changing a running job's tail

`POST /api/queue/<id>/steps`, posted from the Jobs tab's open row, edits a RUNNING job's tail: `step` plus a `checked` flag adds a phase the run has not
reached yet, or removes one it has not started. The running step and everything behind it are refused by name, as is
any job that is not running — the decision is made against the job as it stands when the request arrives, never
against what the page believed. This is deliberately NOT `POST /api/queue`: that route creates a job, and for a spec
with one in flight it answers with the clash refusal.

## The spec page

`/specs/<project>/<spec>` is the Specs list with that spec's row open, and the whole spec, as it stands now, drawn in the
row after its message rows: a banner and four document tabs: Description, Analysis, Solution and Status. Each file is
stamped with the commit that last changed it. The open
tab's file, its stamp and the banner's facts about the description are read off the spec's own `aide/<folder>`
branch where one is open, as of its last fetch, and off the specs checkout where none is. The Status tab
draws the acceptance criteria first, as real boxes with a Save of their own (each with its note and the tests that
name it), then the rest of `4-status.md` rendered read-only; an archived spec, or one with a job in flight, shows the
same criteria without boxes while a job is running or merging; a queued job does not lock the boxes, but the document tabs are drawn read-only while a job is queued too.
An old `?tab=checks` link opens the Status tab. What a spec runs on and
with — each phase's AI and model, its Depends on and the four settings it was created with — is chosen on its open row
on the Jobs tab, not here (see [The row's controls](#the-rows-controls)). The banner holds what belongs to the spec
rather than to one document: whether it is closed, the test server's state and any error. A spec created before a
choice was recorded runs with what a spec with nothing recorded runs with: AI formulated, checks Off, the approach not
chosen, ticking required. `createChoicesIn` reads the four off the description's Tracking info; `aide-run-spec` writes
the `Let AI formulate acceptance criteria:` line when a create completes.

The spec is built when its address is asked, never when the list is drawn: the rows answers (`?rows=1`) carry a cell
for it holding the state badge alone, and the page script puts the spec it holds back there after every redraw
(`src/specs-client/spec-detail/`), with the fresh badge taken into it, so the editor, a half-typed description and
ticks not yet saved survive. A tab and every dashboard link inside the spec put the new page in place through the
shared page-change mechanism; [Page changes](page-changes.md) describes what remains and what the browser handles.
The page script puts the row the address names at the top of the list's own box, under its headings, and leaves the
page at its top, wherever the row sits in the list.
The spec is shown whole: the editor and the viewer grow with their text at every width, and the list scrolls around
them. A direct load of the address (a reload, a link from the Jobs tab, Back or Forward) is streamed: the head and a loading line first,
the list and the spec when the spec's view is ready. A press on a shut row of the Specs list does not load the address
but asks for it with `?detail=1`, as "The row, open and shut" says.

Runs and logs are on the Jobs tab. While a job waits for Archive, its job row offers Archive; Specs does not.

**An opened step shows its numbers, then three tabs: Log, Changed files and Errors.** The numbers are the row's own
time, cost, tokens and result, and a step with no log says so. One tab shows at a time, in one box about a hundred
lines tall that opens at its end. The three tabs:

- **Log** — one scrolling log of the whole step in the order things happened: Aide's own lines (the lock, the fetch,
  the worktree, the tests, the commit) and the AI's, with a separator line where the writer changes ("Aide:
  preparing", "AI (Claude Sonnet)", "Aide: tests and commit"). It is complete: every line, from the first byte of
  the transcript, and every message of the AI's in full, line breaks and all. A command written over several lines shows each break as `⏎`. Each skill-step mark (`--- Step 1 of 9: … — started`) is a line of its own, and so
  are the marks of Aide's own parts around the AI (`--- Step Aide: preparing — started`, then `— done`, and
  a publication part naming spec files or code and spec files after the AI, ending `— done` or `— stopped: <why>`). The step's full final message is
  the last of the AI's lines, with no heading; a last line that only repeats it is replaced by it, so it reads once.
  A subagent the AI started is a part of its own, under the line of the call that started it, with the separator
  "Subagent: <name>": what it was asked, its own lines and what it answered, and the AI's lines go on under a new
  "AI" separator after it. For Claude the subagent's lines come from the transcript. For Codex, whose transcript has no
  line for the call, the call's line (`spawn_agent <name>`) and the subagent's work come from the thread's session
  file and the subagent's own, under `sessions/` in `CODEX_HOME` (else `~/.codex`); Codex keeps what it was asked
  encrypted, so the part names the task, and a file that cannot be read gives a part saying so.
- **Changed files** — lists what the step's own commit changed with lines added and removed, and the tab's name
  carries the count (none when the step recorded no commit range or is still running).
- **Errors** — holds the error lines of both writers, in one list with no separators: Aide's `error:` lines and the
  calls the tool itself reported as failed, one word for what each CLI names
  differently, decided where the transcript is read (`src/queue/parse-stream/`).

The tab is
`?steptab=log|files|errors` beside `?step=`, on the spec page's Logs tab:
a link rather than a widget, because the open row is part of the address, and pressing one keeps the step open.
An address with no `steptab`, or an unknown one, shows Log.

**An archived spec has this page too** — the scan records every spec's directory before it drops the archived ones
from the list. Its Description tab is read-only with no box to tick anywhere: the spec is a record.

**The Description tab** is `1-description.md` in a textarea with its own Save. It is the one of the four files a
user owns: the other three are written by a step, and a hand edit there is overwritten the next time that step
runs. Its text and its stamp are the branch's, where the spec has
one, so a Save shows at once and a second Save from the page starts from the first. A description over 10,000
characters is counted under the editor, with how many are too many, and a Save is refused until it is shortened — the
bound and what counts as the description are in [Writing a spec](spec-lifecycle.md#writing-a-spec).

**The checks on the Status tab** are `4-status.md`'s Tasks rows, every one of them — a list that only ever shrinks says
nothing about how far the spec got. The ones that are BOXES are the open rows of the CURRENT phase alone (the first
phase section still carrying an open mark, the same one the spec list's column shows): a row already ticked is a check
already made, and a row in a phase the workflow has not reached is a check nothing is waiting on. Both are shown,
neither presses. `4-status.md` is otherwise the runner's, and this is the narrow exception — one existing row's Status
mark, never its prose.

### Saving from the page

`POST /api/queue/specs/<project>/<spec>/save` writes, commits and pushes what the open document tab's own form
carried, and the page script loads that tab again; a save that committed nothing says so in the line under the banner
instead. ONE commit, ONE file. It writes to the spec's own `aide/<folder>` branch where
one is open, and to the specs repo's default branch where none is — the same branch-aware choice `/tick` makes. Save
and Tick both refuse while a job is running or merging, and both accept while a job is only queued.

`POST /api/queue/specs/<project>/<spec>/tracking` is the banner's own route: whether the spec requires acceptance
ticking, merged into `1-description.md`'s Tracking info in one commit, refused once `analyze` has already decided the
question, and refused with 409 while a job of the spec is queued, running or merging. A request that names `dependsOn` writes the Depends on line in the same commit, and an empty entry
(`dependsOn=`) beside the boxes is how the Jobs tab's picker with every box cleared removes it; one that names no
`dependsOn` at all, as the banner's form does not, leaves the line as it is. A refusal answers `{ error, spec }`, so the
Jobs tab writes it under the row the save was pressed on. The Description tab's `/save` keeps the line too: the tab shows the description without
it, and the save puts back the one in the copy it overwrites.

`POST /api/queue/specs/<project>/<spec>/tick` is the same for the checks form: `4-status.md` alone, its own
commit, the Status tab loaded again. It is a route of its own so that ticking a box does not mean opening the description's editor. A
tick's new text is computed on the server from the row it verified against the file on disk and never taken from the
body, so no byte of `4-status.md` outside a Status cell can move. Two guards, not one:

- `baseSha` — the file's, as it was read at.
- Each ticked row's own exact text, posted back — a row that no longer reads as it did is refused even when the sha
  still matches, which is what tells a second press apart from a first.

One bad row refuses every box in the
same press; a `text` field posted to `/tick` is read by nothing, and `tick` fields posted to `/save` are read by
nothing.

Both routes refuse, with nothing written, when the checkout is dirty, on another branch, diverged or unreachable; a
commit whose push fails is reset away, because an unpushed commit in the one shared specs checkout breaks the next
fast-forward for every project in it. Beyond that:

- `/save` — refuses an ARCHIVED spec, whose files are history — server-side, not by hiding a control. It accepts a
  body over 4096 bytes — a description is not an action post — up to 64 KiB.
- `/tick` — refuses a CLOSED spec whole, and an archived one row by row: the one move it allows there is settling a
  row that was marked Not verified.

The two routes these replaced, `GET /specs/<project>/<spec>/edit` and `POST .../status/tick`, answer 404: a retired
route is removed, not redirected.

## What the script adds

The page's own browser code does one thing to the controls: it keeps the reader where they are. Run is a real
`<form>` that works on its own, and the script only intercepts it; Cancel's OK is one too, posted the same way.

- **Every confirmation asks the one shared question, with no fallback page behind it.** One function draws the
  question and its answers (`askParts()`, `render/ui/components/confirm-dialog.ts`): the question, the sentence that
  says what the action does, any control of its own, and OK and Cancel. Cancel's is asked in a `dialog.confirmdialog`
  (`confirmDialog()`); Close's and Reopen's in the progress dialog
  (`progressDialog()`, `render/ui/components/progress-dialog.ts`), a `dialog.progressdialog` that also holds a
  refusal line and the word the loading cover shows while the press is sent. Close's control is its required Reason field (bounded and counted), Reopen's an
  unticked box that also resets the analysis, the plan and the status. Its button (`askButton()`) carries `data-ask="<dialog id>"`, and
  one click listener on `body` (`openAsk`, `specs-client/ask.ts`) opens whichever dialog a button names — on a row a
  later redraw drew too, and a Reopen beside a Failed criterion, inside the checks' own form, opens a dialog drawn
  outside it. Close is on the spec page; Reopen is on an archived spec's page, on the Jobs tab's row for an archived spec whose branch has not
  merged, and beside a Failed criterion under the › on either page; Cancel is on the Jobs tab's running row. Without script, or a browser without `<dialog>`, the
  buttons do nothing. The question before leaving a page with unsaved changes is the same dialog, opened by the
  unsaved-changes guard from the link that was clicked rather than from a button.
- **OK goes to the Jobs tab once the queue has the job.** The dialog's posting form carries `data-progress`, and
  one submit listener on `body` hands its OK on: the question closes and the page's loading cover shows "Reopening…"
  or "Closing…" (`coverWhile()`, `specs-client/progress-dialog/`), the form is posted, and once it is accepted the
  page goes to the Jobs tab scrolled to the job's own row, shut (`/#spec-<project>/<spec>:<step>@<job>`). Any new
  row a live redraw adds to the Jobs list is brought to the middle of what is in sight, unless it is in sight already
  (a row taller than half of it has its top brought to the top), so the rows above it show there is more. Every new
  row is marked with the accent on its card's edge and ground, held for two seconds and fading over three. A list
  reached by changing page, such as Jobs from Specs, marks no row on its first redraw: it has no earlier list of its own
  to compare with. While rows are scrolled up out of sight, a shade lies under the column
  headings, so the first row in sight does not read as the first job. Deploy and Remove
  project do the same with "Deploying…" and "Removing…". A refused post lifts the cover and opens the question again,
  with the reason in the dialog's own line and whatever was typed or ticked. While a Reopen dialog is open on the list, the live
  redraw waits, so the rows do not take it away.
- **A Close or Reopen is a row of its own on the Jobs tab**, as a scheduled job is, never its spec's. A job
  whose current step is `close` or `reopen` (`jobKind`, `queue/steps.ts`) has a row while it is queued,
  running or merging, and while it waits for a person after failing or stopping, until a newer job of the spec is
  created (`jobsShown`, `render/pages/jobs-page/rows.ts`). The row is named for the step and the spec ("Reopen
  534-…"), its key is `<project>/<spec>:<step>` so it never folds with the spec's own row, and it has no links under
  its title; when it fails or stops, a line under its state says why and ends with a Log link. It offers no
  Cancel: stopped part-way, the job would leave the spec between its two
  places. The spec's own row is left as it is, on this tab and on the Specs list alike (`listedSpecJobs`,
  `serve/routes/page-routes/spec-row-options.ts`): an archived or closed spec gets no row on the tab for it, and a
  live spec's row keeps its four phases, its own badge and its own notice. While the Close or Reopen is queued,
  running or merging, the tab draws the job's row alone and leaves out the spec's own row, so the spec is not on the
  tab twice (`specsStoodForByJobs`); a failed or stopped one has its row beside the spec's. The open job row has a line per step the job will run —
  Aide's own parts, the skill's steps and the merge into main, from the skill's `Step N of X` headings
  (`stepPlan()`) — in the row's own columns: the step's state as a badge under State/Action, from the job's log
  (`closeOrReopenSteps`, `serve/spec-views/job-marks.ts`), and Queued instead of Running while the shared queue holds
  the job's merge waiting for the repository's lock (`queuedWhileMergeWaits`, `queue/waiting/jobs.ts`), on a spec's
  phase steps as on a job's; its time under Time, off the run log's `+Ns` stamps
  (counting while it runs), for Aide's own steps and for the model's in a run whose runner recorded its marks; and
  the tokens the stream reported while it ran under Cost (`stepTokens`, `queue/parse-stream/step-tokens.ts`), a dash
  where none can be attributed to it, since a step has no dollar figure and the job's cost is the row's. A step's
  name starts where a spec's phase names do, and a step the log has marked unfolds with its › to its own part of
  the job's Log, as a phase does: from its first mark until it ended, with what came between two steps given to
  the next (`stepSlices`, `queue/parse-stream/step-marks.ts`). The unfolded steps are in `?phases=`, each as the
  row's key and the step's place (`aide/01-x:close.0`). A tab with
  the row open hears the log grow (its key in `?open=` on `/api/queue/events`), so the lines move as the job goes.
  A job row's › asks the event stream again with the address's new `open` (`foldOne`, `specs-client/navigation.ts`),
  so a row opened on a page already drawn is followed, and a row shut is let go; a spec row's › leaves the stream
  alone. A scheduled job's open row lists its declared plan, with unstarted steps waiting (`scheduleSteps`).
  Fixed prompt headings are declared before the model turn; a free-form prompt declares its plan before acting.
  Older logs without declarations show only marked steps. The stream listens on its running step's key (`scheduleStreamKey`,
  `render/pages/jobs-page/rows.ts`). A reopen that has gone on to the spec's next step is the spec's again.
- **A deploy is a row of its own on the Jobs tab** too, for the one project the board runs from. A job whose
  step is `deploy` (`jobKind`, `queue/steps.ts`) has a row named "Deploy <project>", with the key
  `<project>/deploy:deploy`; no spec row is drawn for its tracking key `deploy`, on the Jobs tab or the Specs list. It
  offers Cancel while queued and nothing once it runs. The open row has a line per step (`deploySteps`,
  `serve/spec-views/job-marks.ts`), and the row draws its hold, or why it failed, as one message
  line under its state, open or shut. A deploy held back for a merge reads Queued before it has started and as
  running once it has, with Cancel until its fetch begins. Queued, it shows its place, Queued n/N, wherever it
  stands in the queue, and the place opens the queue editor like any other row's. The line names one merge,
  one that is merging, testing or pushing before one waiting its turn, and counts the rest (`deployHold`,
  `serve/deploy-job/landing-hold.ts`).
- **A standalone Merge names its destination and source**, for example "Merge to trunk · feature/topic".
  The destination is the project's current default branch; an unreadable destination is shown as unknown.
  Merge is also the type filter and the retry action. Archive keeps its own step name.
  A hold that clears by itself reads Queued on cards and open rows, with the reason and queue position when
  available, and appears under Queued. A step waiting on its provider's usage limit reads Waiting and appears under
  Waiting. A wait that needs a person keeps its action message and is outside both filters.
  A Merge running its tests reads Testing; while merging it reads Merging. With no live task information it reads Running.
- **A press changes the button at once, without changing its width.**
  It disables, gains the `busy` look and a spinner ahead of its own label — the label itself stays put, only
  the `title` carries the pending word ("starting…", "cancelling…", "queueing…",
  "merging…", "creating…"), read from `data-pending` beside the label. On a row control the same
  press swaps that row's own `.phases` chips for the same spinner, holding their width with
  `style.minWidth` so the buttons beside them do not shift — freed again once the boxes come back. The `finally` block
  that undoes all of this runs under the same `isConnected` guard the button itself uses, which matters because
  `swapRows()` returns without touching
  `#jobrows` when the rows re-fetch itself fails: without that guard a row can get stuck holding a spinner for a request
  that is already over. The `.phases` boxes are Run's own form fields — the ticked checkboxes live there — so the swap
  only happens after `new
  FormData(form)` has already read them; writing the spinner in first would silently queue a job with no phases at all.
- **A press locks its spec until it answers.** Every button, select, text field and visible input on the spec's
  rows — its head row and every row after it up to the next spec, the open spec included — is disabled from the
  moment the press is sent, and none on another spec. A change made in the description's editor meanwhile does not
  offer Save again. When the answer comes each control is put back as it was found, or drawn afresh by the redraw
  that follows.
- **The answer arrives in place.** `#jobrows` is re-fetched and swapped; the page does not reload, does not scroll to the
  top, and does not wipe a control someone is half-way through setting.
- **A refusal does not navigate either.** The page script keeps the reason itself and writes it at once in a row of
  its own under the spec the answer names, copied from a `<template>` the page draws outside `#jobrows`
  (`specs-client/row-refusal/`). Every redraw of the rows puts it back, whether that spec's rows changed or not, and the
  next press clears it; a confirm dialog the refused form was posted from is closed first. A refusal naming no spec on
  the list goes into the list's own line above the rows. The address is left as it is, so the filter, the sort and the
  fold stay the reader's.
- **The New-spec form is the one exception, and it is not on this page.** It is the whole of `/new`, so it is bound
  directly rather than by delegation, and there is nothing on that page to keep. A refused create has no row to show it
  on — the spec it named was never made — so its reason is written beside the form; a successful one sends the
  browser to the list, where the new job is a row.

## The page changes when something changes

The list does not re-ask the server on a timer. The server says when something moved, and the rows redraw then and at
no other time.

`GET /api/queue/events` is held open and answers `text/event-stream`. The event is a bare `changed` signal with no
payload: the browser fetches a fresh `#jobrows`, so `renderSpecsRows` stays the one place a row is described. Two things
broadcast, because two independent stores feed a row:

- `QueueStore`'s `onChange` hook covers every write to a job: the runner's step transitions, the page's presses, the
  API's enqueues. A write that was REFUSED broadcasts nothing.
- `POST /api/aide-run` broadcasts separately, since cost, subagent count and live state arrive there and are invisible
  to the queue's store.

A `deploy` event carries what the board has to deploy, `{"project","commits"}` or `{}`, for the header's Deploy mark
(`projects.md`, "Deploy"). It is broadcast when the count changes, and sent once on connecting to a stream opened with
`?deploy=1`, which the page always asks for.

A step writes its transcript straight to a file, so nothing above fires while it runs. A tab that unfolded a phase
(`?phases=`) opens the stream with the same query, and on the runner's two-second tick the server compares the size of
each running step's transcript and run log with the last tick and sends `changed` only to the tabs whose keys name that
step. A tab with nothing unfolded is never
told, and while no tab has keys no file is measured.

On the browser's side:

- A `changed` event redraws the rows unless a press is in flight, since the server still shows the pre-press state until
  the press answers. The `open` event redraws too, so a reconnect heals itself.
- A dropped network reconnects on its own. A restarted server behind a proxy closes `EventSource` for good, so on
  `error` a source left `CLOSED` is reopened after a wait that grows on each failure up to a ceiling.
- A hidden tab closes its connection and opens a fresh one when it comes back. A tab that comes back fetches the rows at
  once, before the connection is up; a restore from the back/forward cache (`pageshow`) counts as coming back.
- The one timer is a one-second tick that rewrites the TEXT of the running-phase elapsed marks. It fetches nothing.

Two things this deliberately does NOT do:

- There is no periodic server-side broadcast to reconcile drift. A spec file hand-edited outside the dashboard leaves
  its staleness explanation behind until some real change happens nearby.
- The runner's own two-second poll is not made faster.

What arrives from elsewhere shows within five minutes, the interval at which the board fetches every project's
checkouts and asks which `aide/*` branches origin still has (`SPEC_CACHE_POLL_MS`). What the board does itself
refreshes at once. The Deploy tab's check of how far a checkout is behind origin runs every 30 seconds, and when the
tab is opened.

A `: ping` comment every 45 seconds keeps a quiet connection from being cut by `idleTimeout`.

**A row reads the spec's files and git history from a cache,** which catches up after the queue does. Each answer
carries when it was read (`SpecTarget.sourcesCheckedAt`: the oldest of the history's read, the branch copy's read
and, when the disk copy is the one compared, the disk scan's read). A phase whose latest run ended after that reads
as its run's own word, with no sentence about the files disagreeing, because they have not seen the run yet. A step
with no merge of its own (`implement`, a failed step) has those answers read again as soon as its result is
written (`stepDoneHandler`, `src/serve/runner-setup/step-done.ts`); a step with a merge has them read again by the merge.

**The list, the runner's holds and the Run route read a spec's phases and acceptance by one rule.** The branch copy of
the spec's files answers once it has been read and no write has marked it due, however long ago that read was; the copy
on main answers otherwise (`specCopy`, `src/git/branch-file-steps.ts`). That copy's state file names the completed
phases, git history does when it has none, and a step whose newest run leaves it undone is not done
(`completedPhasesOf`, `src/git/workflow-history.ts`). Whether an acceptance row is open, Not verified or Failed comes
from the same copy's `4-status.json` alone; a copy with no state file has no open row. `readSpecProgress`
(`src/serve/schedules/spec-progress.ts`) puts the two together for the holds and the Run route. While a branch answer
is due, main answers and the reader says the answer is not settled: the archive hold, which ends a job, acts only on a
settled answer.

**Every write to a spec's files drops every cached answer about it in one call,** `forgetSpec`
(`src/serve/schedules/index.ts`): the history, the branch copy, whether the description moved on, the created date and
each file's last commit are marked due, and the list's scan is dropped. The step's end, the merge, a fetch from
another machine and every save on the spec page go through it, and read the spec again straight after. How long an
answer stands is defined once, in `src/git/branch-status.ts`.

## A spec's date does not move, and a phase says how long it took

The **Created** heading, first in the heading row over the chevron and Spec columns, sorts the list by when the spec was
made, and a run does not move that date. The list shows no created date itself. Holding the most recently active job's
own start instead would throw a row to the top of a list sorted by it every time a phase started, so a spec made months
ago and re-run an hour ago would outrank one made this morning. The list opens sorted by this column, newest first.

The date comes from **git, never from the queue**. `QueueStore` is an LRU of 200 jobs, so a spec older than that has no
`Job` record of its own beginning left; the specs repo still has the first commit that touched the folder, years on.
`firstCommitAt` in
`src/git/description-freshness.ts` asks for it and
`SpecCreatedAtChecker` caches the answer, shaped like
`DescriptionFreshnessChecker` beside it — same key, same fail-to-nothing. The archived question keeps a cache of
its own, with its own TTL, since the two questions go stale at different rates. `withFreshness` attaches it to
each `SpecTarget`.

Two traps worth knowing before touching this:

- **The oldest commit is not `git log -1 --reverse`.** `-1` limits the commit SELECTION, which runs newest-first, and
  `--reverse` only turns the already-limited output round — the two together still answer with the newest. The oldest is
  the last line of the unlimited log.
- **A spec git cannot date sorts as the newest while it is live and as the oldest once it is finished, and deliberately
  has no fallback to a job's own time.** A `Job`-backed fallback
  would put the jumping straight back for exactly the specs that cannot be dated. The never-run tie-break in
  `sortGroups` therefore asks two things, not one: neither spec has a job AND neither has a date.
- **An archived spec's folder has moved, and a plain path-filtered log only sees the move.** Once `aide-archive-spec`
  has `git mv`'d a spec's folder into `archive/<folder>`, `git log -- .` on the new path only shows the move commit and
  anything after it — every earlier commit touched the old path and is invisible to that query. `--follow` crosses
  exactly this kind of rename, but only for a single-file pathspec, not a directory — so an archived row's creation date
  is read with `firstCommitAtFollowingRenames()` against `1-description.md`, not the plain directory lookup live
  rows use. The file has to be one whose CONTENT is unique per spec: `--follow` matches renames on content
  similarity, so `0-README.md` — the same fixed template in every spec — can be paired with an unrelated spec's
  deleted copy and answer with a stranger's date.

The other half is duration. A job carries a single `startedAt` however many steps it ran, so `finishedAt - startedAt`
is the whole job's span and belongs to no one step of it — reaching for that is the mistake `phaseDuration` exists to
prevent. Instead, **the queue stamps each step's own start** (`Job.stepStartedAt`, set fresh the instant the runner
actually spawns it) and carries it onto that step's own result once it ends (`StepResult.startedAt`) — a step's
duration is that result's own end minus its own recorded start. A job merely `queued` between two steps — held back
for a merge, a dependency, an open acceptance row, or a full concurrency slot — has not started its
next step yet and shows no duration for it at all, however long the previous step's own end sits in the past: none of
that waiting is ever inside the figure. A result that carries no `startedAt` falls back to the step before it
ending, or the job's own start for the first one.

Three things the column then says, by row type:

- A finished phase: its own settled duration, in the phase line's own time cell.
- A running phase: the same cell, carrying `data-elapsed` — the instant to count up from. The server writes a readable
  figure into it too, so the cell says something with script switched off.
- A spec with nothing left to run: its phases' durations **added together**, on the header row.
  A sum, never a span — a spec that waited three days between two phases did not take three days.

The live count is the one timer on this page, and it is deliberately the narrowest one there can be: a one-second
`setInterval` in
`src/specs-client/index.ts` that re-queries `[data-elapsed]` fresh each tick and rewrites `textContent`. Re-querying is what
lets it survive
`swapRows()` replacing `#jobrows` with no rebinding. It fetches nothing and touches no layout-affecting attribute, so
the redraw rule above holds.

**`formatElapsed` there is `durationLabel` from `src/format/duration.ts`** (`src/specs-client/elapsed.ts`), the
function the server words a duration with, so the wording rule exists once.
