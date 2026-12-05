---
name: aide-analyze
description: >-
  Analyze the codebase for a spec.
  Maps affected files with file:line references, grades the change's
  complexity (LOW/MEDIUM/HIGH) by its risk, and creates an implementation
  plan with TDD.
  Use when: analyzing the codebase for an existing task,
  filling in 2-analysis.md and 3-solution.md, needing an overview of
  affected files and API impact.
  Do NOT use for: creating a new task (use aide-create),
  implementation (use aide-implement).
effort: xhigh
---

Analyze the codebase for a spec.

**Input:** the argument the run's prompt gives

## The spec

The argument's first word is the spec: its number, its folder name, or an issue key its title began with —
`55` or `55-dark-mode`.

---

## How the analysis and the plan are written

A person reads `2-analysis.md` and `3-solution.md` and decides from them. Write their text by these rules, the
writing rules of Simplified Technical English (ASD-STE100) without its dictionary:

- One topic in each sentence. A sentence that says what to do has at most 20 words. A sentence that describes
  has at most 25.
- The active voice: the sentence names who or what does the action.
- One word for one thing, through both files. Use the word that the description or the code uses, and never a
  variation of it.
- Conditions, alternatives and lists of three or more items go in a bulleted list, not in one long sentence.
- Two statements are two sentences, not one joined by a semicolon or a dash.
- Ordinary English words: `once`, `so` and `happens` are correct.

The rules apply to the text only. Template headings, code, paths, commands and quoted text keep their form, and a
table cell can be a short phrase.

---

## Workflow

The steps below are this skill's own, inside the queue's `analyze` step.
Mark each one in the log, so a reader can follow the run: when it
starts, write one line `--- Step N of X: <title> — started`, and when
it ends, one line `--- Step N of X: <title> — done`. A step that ends
the run early says `— stopped: <why>` in place of `— done`, and one that does not apply to this run `— skipped: <why>`.

Step 11, the merge into the default branch, is Aide's, after this
session: Aide writes its marks, and the analyze is finished only when it is
done.

### Step 1 of 11: Read the description

First write `--- Step 1 of 11: Read the description — started`, and when this step ends, `--- Step 1 of 11: Read the description — done`.


- Read `specs/XX-slug/1-description.md`
- Identify: What should change? What is the scope? Migration or single fix?
- If `1-description.md` has a `## Acceptance criteria` section, extract
  its `AC-n` ids for Steps 5, 7 and 8 — see `references/requirements-tracing.md`.
- **Learn the acceptance criteria checks level** — `off`, `warn` or
  `stop`, for Steps 7, 8 and 10. The prompt states it
  (`criteriaChecks: <level>`). Absent or any other value is `off`.
- **Learn whether the spec asks to choose the approach**, for Steps 4,
  7 and 8. The prompt says so (`Let me choose the
  approach is on for this spec`) and says nothing when it is not.
- **Learn whether a short analysis is allowed**, for Steps 3, 5, 7, 8 and
  9. The prompt says so, in the line `A short analysis is allowed for this spec, per Step 3`
  followed by the runner's limits, and says nothing when it is not. The runner sets
  the limits and checks the analysis against them after the turn. A spec whose
  `1-description.md` has a `Sent back to a full
  analysis:` line in Tracking info is never given a short analysis:
  implement found it is not small.
- **Learn whether the spec may complete without changes**, for Steps 5,
  7, 8 and 9: its Tracking info reads `- **Completion without changes:**
  allowed`. Only then, and only when Step 2 finds that what the spec asks
  for already holds, does the analysis record "no change needed" — see
  Step 5.
- If `4-status.md` ALSO already carries that same section plus a
  `**Round boundary:**` stamp, this is a held-back spec taking another
  round on its open checks, not a first analysis — see
  `references/requirements-tracing.md`'s own "A held-back spec's second
  round" section for how Steps 4-9 below scope to it.

**This skill never modifies anything outside the spec's own four
documents** — not application source, not test files, nothing in the
project repo, by any tool (Edit, Write, Bash included). If Step 7's own
"Recommended solution" reads as obviously correct and ready to apply,
stop anyway: applying it is the implement step's job, in its own turn, not
something this skill does on its behalf because it happens to be
possible in the same session.

### Step 2 of 11: Analyze the codebase

First write `--- Step 2 of 11: Analyze the codebase — started`, and when this step ends, `--- Step 2 of 11: Analyze the codebase — done`.


Search the code for what the change touches. For each
function, format or interface the change modifies, ask once what depends
on it — how many callers, in how many parts — and keep the count with the
files it names. Step 3 grades the change from that count; how far to read
those files is the grade's to say.

**Look for what the project already has.** List every part the change
needs that it does not have yet: a component, a dialog, a form, a
helper, a script, a parser, a style rule, a test fixture. For each,
search the code for one that
already does the same, or would with a small change. Keep what you find,
with file:line, for the plan's Parts (Step 7).

**Where a symbol is used or defined, ask the language server first.**
When an `LSP` tool is listed, it is usually deferred: load it once with
`ToolSearch` (`select:LSP`) before the first search, then make the FIRST
search for where a function, type or constant is used or defined a
`findReferences` or `goToDefinition` call — never `grep`. It answers with
the real references, not every line that happens to contain the name.
Fall back to `grep` only when the language server gives no answer (it
errors, or the file's language has none), and for text that is not a
symbol — a message, a config key, a CSS class.

### Step 3 of 11: Grade the complexity

First write `--- Step 3 of 11: Grade the complexity — started`, and when this step ends, `--- Step 3 of 11: Grade the complexity — done`.


Grade the change LOW, MEDIUM or HIGH by its risk, from what Step 2 found,
with the criteria and the two worked examples in
`references/complexity-and-analysis.md`, the one place they are written.
Keep each factor with the files that show it, for Step 7's Scope.

Scale the analysis to the grade: how far to read for each level is in
`references/complexity-and-analysis.md`, "Analysis per level".

**Choose the analysis.** Write a SHORT analysis only when Step 1 found the
prompt line, this is not a held-back or reopened round, the description
has no `Sent back to a full analysis:` line, and the grade and
the number of source files among the paths the change will create, change
or delete (tests and Markdown pages are listed, as Step 5 says, but not
counted; see `references/spec-files.md`) are both within that line's limits. Otherwise write the
full analysis. In doubt about a count on the limit, write the full one.
A short analysis is the files to change and where the tests sit, under a
plain mark that there is no plan and no plan review; its shape is in
`references/spec-files.md`. The runner fails a short analysis over a
limit, so the choice is never worth stretching.

### Step 4 of 11: Check for work already begun

First write `--- Step 4 of 11: Check for work already begun — started`, and when this step ends, `--- Step 4 of 11: Check for work already begun — done`.


An earlier run stopped by its time limit merges what it wrote, so the
three files may already hold its answers. Read `specs/XX-slug/2-analysis.md`,
`3-solution.md` and `4-status.md` as they stand before writing anything.

A section is UNWRITTEN when it still holds its template's bracketed
placeholder text: `[not analyzed yet]`, `[filled in by analysis]`,
`[How the analysis was performed...]`, `[not started]`, and any other
bracketed stand-in the templates put there. Anything else is written,
whether an earlier run wrote it or this one did. The placeholder is the
only signal: a half-written section has its heading too.

Fill in the sections that still hold their placeholder. Leave every
section that already has real content exactly as it stands.

The `### Overlapping specs` subsection under Findings is never unwritten,
and is copied word for word, in a rewrite too: only `aide-spec-overlap
--record` (Step 6) writes it.

Four cases rewrite the three files instead, and
`references/work-already-begun.md` says what each keeps and what it
writes afresh. Run `aide-spec-overlap --specs-root <root> --spec XX-slug`,
then read that reference before writing anything when one of these holds:

- `2-analysis.md`'s Tracking info reads `Result: stopped
  (acceptance-criteria)` or `Result: stopped (short-analysis-over-limit)`
- the description's Tracking info has a `Sent back to a full analysis:`
  line, and `2-analysis.md` reads `Analysis: short`
- the newest round of `3-solution.md` records a `**Chosen approach:**`
  line under its Approaches heading
- the command lists a spec under `landed`

A held-back round (Step 1) is a different case from the above, not a
variant of it: `2-analysis.md`/`3-solution.md` are already fully
written from an earlier round, holding no placeholder at all, and this
round APPENDS a new `## Round N` subsection to each instead of leaving
them untouched — see `references/requirements-tracing.md`.

### Step 5 of 11: Update 2-analysis.md

First write `--- Step 5 of 11: Update 2-analysis.md — started`, and when this step ends, `--- Step 5 of 11: Update 2-analysis.md — done`.


Assemble the complete new text of `2-analysis.md` (sections already
filled in per Step 4 copied verbatim; placeholder sections replaced with
real content), then write it with:

    aide-write-spec --specs-root <specs-root> --folder XX-slug \
      --file 2-analysis.md <<'SPEC_EOF'
    <the complete file text>
    SPEC_EOF

Never use the Write or Edit tool on a spec file — `aide-write-spec` is
the only legitimate path. Follow the spec structure §
2-analysis, and write the text by "How the analysis and the plan are written". Include: Tracking info, mapping, affected files with
file:line, API impact, test coverage.

Under Findings, write `### Files to change`: one line for every file the
change will create, change or delete, the path from the project root in
backticks and nothing after it. A file the change only reads is not listed.
A held-back round's `## Round N` carries its own `### Files to change`.

    ### Files to change

    - `dashboard/src/queue/steps.ts`
    - `core/scripts/aide-spec-overlap`

Sections already filled in per Step 4 are left untouched.

**No change needed.** When Step 1 found the spec may complete without
changes and Step 2 finds that what it asks for already holds, show it
with a check run in this session — a command, a test, or a read of the
named file — and write the no-change shape `references/spec-files.md`
gives: `### Files to change` with no path, and `### No change needed`
with the check, its result and why. The runner accepts it only with the
Tracking info line, a check, `Result: passed`, a reason and no files;
then the job ends after Analyze and Implement never starts. A check
that did not pass, or a spec without the line, gets an ordinary
analysis.

In Tracking info, on every run and a held-back round's included, write
`- **Analysis:** short` or `- **Analysis:** full`: the analysis Step 3
chose, the latest one this file holds. A short analysis writes only the
sections `references/spec-files.md` names for it.

**Decide whether the spec touches security**: credentials or secrets,
network access, permissions or sandboxing, file access outside the
project, or input from outside. When it touches one or more, write
`### Threats` under Findings, short:

- **Exposed:** what the change exposes or protects, with file:line
- **To whom:** who could reach it — another user, a page on the network,
  a model session, a file it reads
- **What the change does to it:** widens, narrows or leaves it, and how
- **Fixes:** the flaw, when the spec is a security fix; else `no`
- **Left out:** what this section did not look at
- **Deferred:** what it found and left for later, or `nothing`

When it touches none of them, write no `### Threats` section. A held-back
round writes its own under its `## Round N`, in full, whenever the spec
still touches security: the implement review reads the newest one, under
exactly this heading.

Nothing that judges the solution goes here — complexity, estimate and risk
analysis belong to 3-solution.md (spec structure § Separation of content).

When AC-n ids exist, see `references/requirements-tracing.md` for how
findings are prefixed with the AC-id(s) they support.

### Step 6 of 11: Compare with the other open specs

First write `--- Step 6 of 11: Compare with the other open specs — started`, and when this step ends, `--- Step 6 of 11: Compare with the other open specs — done`.


Run, with the specs root Step 1 found:

    aide-spec-overlap --specs-root <specs-root> --spec XX-slug --record

It reads the `### Files to change` Step 5 wrote, compares it with the
other analyzed specs of the project that are not archived, and answers
one JSON line.

A shared file is a candidate, not proof of a dependency. Read
[overlap-decisions.md](references/overlap-decisions.md) and assess the
actual changes against the other specs' analyses and plans. Record a
reasoned `depends` or `independent` decision for each current overlap in
`### Overlap decisions`, using `aide-write-spec`.

Finish the plan and its review instead of stopping here. The runner
checks the decisions after the turn. The board adds required dependencies
only when the complete chain stays free of cycles, explains what it
added, and queues the remaining work to wait for them. An overlap without
a valid decision authorizes no automatic change.

### Step 7 of 11: Create the implementation plan (3-solution.md)

First write `--- Step 7 of 11: Create the implementation plan (3-solution.md) — started`, and when this step ends, `--- Step 7 of 11: Create the implementation plan (3-solution.md) — done`.


Assemble the complete new text of `3-solution.md` the same way as Step 5,
then write it with `aide-write-spec --file 3-solution.md` (never
Write/Edit). Follow the spec structure § 3-solution, and write the text by
"How the analysis and the plan are written".

Sections already filled in per Step 4 are left untouched.

In Tracking info, on every run, write `- **Grade:** LOW` (or `MEDIUM`,
`HIGH`: Step 3's grade) and `- **Acceptance criteria:** <n>`, the number of
`- **AC-n:**` lines in `1-description.md`. The runner reads both.

**An analysis that found no change needed** (Step 5) writes its own
shape, as `references/spec-files.md` gives it, and the rest of this step
does not apply to it; Step 8 is skipped, since there is no plan to review.

**A short analysis writes the short shape and nothing more** — the
`## Short analysis` sentence, Scope, and Testing with Where the tests sit,
as `references/spec-files.md` gives it — and the rest of this step does not
apply to it. A full analysis writes everything
`references/implementation-plan.md` gives: Scope, Approaches, Behavior
delta, Decisions costly to change, Parts, Risk analysis, Acceptance criteria, the test command, Where
the tests sit and the TDD tasks. Read it before writing a full
`3-solution.md`.

### Step 8 of 11: Review the plan

First write `--- Step 8 of 11: Review the plan — started`, and when this step ends, `--- Step 8 of 11: Review the plan — done`.


Attack the plan while the mistake is still cheap, before any test is
written: reviewers with distinct perspectives (feasibility, scope,
coherence) attack `3-solution.md`, findings become must-fix/should-fix,
and the plan is REVISED — not just annotated. The review also checks the
Overlap decisions against the final plan: a shared filename alone is not
a reason to require another spec first, a rule one spec changes for every
entry in a file is a reason when the other adds entries that use it, and a
decision that no longer matches the plan must be corrected in the analysis. See
`references/plan-review.md` for the full routine (three reviewers at
every complexity, consolidation, and what gets written where). Hand the Feasibility and
Coherence reviewers the acceptance criteria checks level from Step 1:
Feasibility makes the cannot-be-built check at that level, Coherence the
other four, and the Plan review section's `**Criteria check:**` line
names what still stands of both. Tell the Coherence reviewer, too,
whether the spec asks to choose the approach. The Scope guardian holds
the plan to the description's `## Out of scope` section, when it has
one, at every level.

Skip this step when `3-solution.md` is still an empty template —
nothing was written in Step 7 to review — and for a short analysis, which
has no plan to review: `--- Step 8 of 11: Review the plan — skipped: a
short analysis has no plan to review`.

A prompt line saying the plan review runs in a session of its own hands
this step over: see "Handing the review over" in `references/plan-review.md`.

When AC-n ids exist, see `references/requirements-tracing.md` for the
must-fix check on missing coverage.

### Step 9 of 11: Update 4-status.md

First write `--- Step 9 of 11: Update 4-status.md — started`, and when this step ends, `--- Step 9 of 11: Update 4-status.md — done`.


Assemble the complete new text of `4-status.md` the same way as Step 5,
then write it with `aide-write-spec --file 4-status.md` (never
Write/Edit). Follow the spec structure § 4-status.
- A short analysis: the template's four phase tables, one row each, the
  last one `Run the full test suite`, and no `## Plan review` section
- LOW: a simple checklist
- MEDIUM/HIGH: phase-based tracking

Sections already filled in per Step 4 are left untouched.

When AC-n ids exist, see `references/requirements-tracing.md` Step 9
for the `## Acceptance criteria` section this file gains — one row per
AC-n id, unticked, for the user the spec is for to judge and tick,
never for this step or the implement step to tick themselves.

Leave `Workflow steps completed:` and this phase's `Repo`/`Model`/
`Result`/`Time spent`/`Cost` lines in `2-analysis.md` as you found them:
`aide-run-spec` writes them. This session does not run `git commit` or
`git push`: the runner commits the files and pushes them.

### Step 10 of 11: Confirm

First write `--- Step 10 of 11: Confirm — started`, and when this step ends, `--- Step 10 of 11: Confirm — done`.

Nothing of this is on the default branch yet: the
analyze is finished only once Step 11, the merge of spec files into main, is done. So the
report's first line ends `— not finished, the merge of spec files into main is next
(Step 11)`, and the report never calls the analyze done or complete.


Show a summary with complexity, which analysis was written (short or
full), number of affected files, the plan
review's verdict (a short analysis has none) (counts of must-fix/should-fix, what was revised), the
Criteria check line, and the next step.

At `stop` with a fault on that line, the run is ended stopped by
Aide after this session, and the next step is to put the description
right and run Analyze again.

### Step 11 of 11: Merge spec files into main

Aide writes `--- Step 11 of 11: Merge spec files into main — started` itself, after this session, and ends it `— done` or `— stopped: <why>`.

Not this session's step, and it writes no mark for it. Aide merges the
spec files committed on the spec's branch into the specs repository's
default branch once the session has ended, and the analyze is finished
when that merge is, not before.

---

## Next step

Implement, which the board runs next.
