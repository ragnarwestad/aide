# Running specs

## Table of contents

- [Making a spec from the page](#making-a-spec-from-the-page)
  - [Execution group records](#execution-group-records)
- [Queueing from a terminal](#queueing-from-a-terminal)
- [Which requests the dashboard answers](#which-requests-the-dashboard-answers)
- [The queue config](#the-queue-config)
- [Which AI runs a step](#which-ai-runs-a-step)
- [How the board finds a CLI](#how-the-board-finds-a-cli)
- [Which effort level a step runs at](#which-effort-level-a-step-runs-at)
- [Global defaults for the AI and model](#global-defaults-for-the-ai-and-model)
- [Running a job on a schedule](#running-a-job-on-a-schedule)
- [How many run at once](#how-many-run-at-once)
- [When an AI's usage limit is used up](#when-an-ais-usage-limit-is-used-up)
- [Providers](#providers)
- [Notifications](#notifications)
    - [Push notifications on a phone or laptop](#push-notifications-on-a-phone-or-laptop)
- [The Jobs tab](#the-jobs-tab)
- [Live runs](#live-runs)

---

How a spec becomes a run: the form that makes one, who the dashboard answers, what decides a step's time limit, AI
and model, how many run at once, and what it tells you while they do.

Seven pages sit beside this one:

- [The runner and its checkouts](the-runner.md) — what a run does to the repositories it touches
- [A spec's lifecycle](spec-lifecycle.md) — writing a spec, the four phases, and what stops one
- [How a spec moves between phases](spec-transitions.md) — how each move is decided and recorded
- [A job's states](job-states.md) — the job's state machine, in one place
- [The specs list and the spec page](the-specs-list.md) — what a row says, and what its controls do
- [Projects](projects.md) — adding one, and whether a run can start there
- [Branches and merging](landing.md) — how each step's branch is merged, and what stops one from merging


The spec list runs Aide's workflow steps headless on this machine: each step is an AI CLI process (Claude Code, Codex,
OpenCode or Antigravity) started by Aide's `aide-run-spec`, told to read the step's `lib/steps/aide-<step>/SKILL.md`. A job is an ordered list of steps; a
step that ends either advances the job or ends it, and several jobs run at once ([How many run at once](#how-many-run-at-once)).

## Making a spec from the page

Every active spec is a row on the list, and every row can be run. A spec that does not exist yet has no row, so
there is a **New spec** button, a link to `/new`, at the right-hand end of the search field's row on the Specs list.
It is not offered when no project on the board may have a spec made in it. The page is the form and nothing else, with
Create above it: a project, a title, the acceptance and approach settings, a description and a **Depends on** field
naming a spec this one has to wait for. Create posts to `POST /api/queue/create`, writes and pushes the numbered
spec folder without starting a job, and opens its row on Specs (`/specs/<project>/<spec folder>`). A refused submission says why
beside the form, where what was typed can be corrected. The browser holds Create at an empty project, title or
description.

**The new spec is on the Specs list as soon as Create succeeds.** The row shows the spec, its settings and its short
state. Run opens a dialog with the remaining phases and the board's default AI and model for each. Starting it opens
the Jobs tab, where every round has its own row with phase information, steps, logs and Archive when it is ready.

- **The project list is the allowlist without its hidden projects**, `queue-config.json`'s `projects`, seeded from `QUEUE_PROJECTS`: a project
  whose FIRST spec does not exist yet appears here and in no other list. `/api/queue` still refuses a project with no
  discovered spec.
**The number and slug are assigned while Create holds the specs checkout lock.** The dashboard writes with
`aide-create-spec`, commits and pushes before it answers. Two simultaneous creates are serialized and receive different
numbers.

A merge holds back two things and nothing else: the job being merged and another `archive` or Merge job in the same project
([Branches and merging](landing.md)).

**The list holds specs, not the machine's whole run history.** An archived spec stays on the list under the default
**All** filter, and **Not archived** leaves it out. `/api/queue` still returns every job. A
project whose specs the server cannot read this time keeps the rows it already had.

A job survives a restart: the result file is the contract, and a job left `running` is reconciled from the pid and the
file. A step that hits its own time limit is `failed`; one a usage limit ended is `waiting` ([A job's states](job-states.md)).

A group is one collapsed card on the Jobs tab, with its members inside it in saved order. Start queues the first group member
that is not done, on the Analyze and Implement ticked on its row, or, with neither ticked, on the ones it has not done;
a member whose analysis is done starts on Implement. A member that finishes Implement queues the next one. A group
made from Run writes that dialog's AI and model choices for Analyze, Implement, plan review, Review and Verify to
every member's own row; the rows show those choices, and Start uses them. A group made on Jobs uses the choices on
each member's own row. Every
member uses the branch named for the group's first member. Cancel ends the current job and keeps later members
waiting until Start resumes the same execution. An earlier member through Implement satisfies a dependency inside
the same group; it need not be archived separately.

What a member has done is known only once the board has read every spec after it starts, which takes a few seconds
after each start or Deploy. Until then Start on a group is refused with "The board is still reading the specs: press
Start again in a moment.", and a group moving on to its next member, after a member's Implement or after an edit,
waits and moves on once the specs are read. While it waits, the group's card reads stopped.
A member whose Implement the group recorded counts as implemented, so the card offers Archive rather than Start,
even while the board still reads that member's files from the default branch, which gets its Implement only with the
group's Archive.

A spec that belongs to an unfinished group has no Run on its own row. Start, Cancel and Archive for the members are on
the group's card. A member's own queued or running job keeps its ordinary controls on the spec row.

Run on a spec lists the other specs that can join a group under **Run together in a group**. Ticking one or more shows a
required **Group name** field above those checkboxes. Run saves that name and starts the group in selection order, with dependencies placed before
the specs that need them. With nothing ticked, Run starts only the pressed spec and needs no group name.

**New group**, at the right-hand end of the Jobs tab's search row, opens a dialog: a project and a display name on
one line, and under them the project's eligible specs, of which at least two are ticked. There is no order field:
selected specs keep the order they were added, with dependencies placed before the specs that need them. Save and
Start check the dependencies; circular dependencies are refused with the affected specs named. The dialog offers only
projects with at least two eligible specs, and New group is off, with a hover line saying why, while no project has
two. Save creates a prepared card and does
not start work; Cancel closes the dialog and saves nothing.
A refused Save says why in the dialog, which stays open with what was typed. The group's … menu keeps **Edit** and **Remove** visible while it has work in flight, but both are disabled.
Edit is available only while the group and its members have no queued, running or merging job. Edit opens the New group dialog filled with the group's name and members. The display
name can be changed after members have started; the group's branch and the members' stored group identity stay the same. A spec
that has run or has a queued or running job is locked in its current place. Specs that have not run can be removed,
and any spec New group would offer can be added after the locked members. A new dependency can move before an
unstarted member. Save checks the dependencies and writes the new membership together.

Grouped member rows offer no Archive. An open group has one shared Archive line immediately below its header. The line
uses the same AI and model choices, state, time, usage and log fold as a spec phase. Its state and the members' Archive
pips follow only attempts that have reached Archive; a later Archive selected in an Analyze or Implement job is not an attempt. Its saved choice belongs to the
group; before one is saved, it uses the first member's Archive choice. The line remains after retries and completion.
Once the last member has finished Implement, the card waits for Archive. When every member has finished Implement and
every required acceptance row is ticked, the group header offers Archive. That press validates and moves every member
together, runs the project's test gate once and merges the shared branch once. A member already archived counts as done,
and Archive moves the rest. The card follows the shared job until merging finishes and counts its time and usage once.
While Archive is queued, the collapsed card shows Queued with its queue position. All member pips carry A and follow
the shared Archive: orange while queued, moving red while running or merging, and green once the group completes.
A stopped or failed attempt keeps its reason and the Archive retry action on the group.
An archived member waiting for the group's shared Archive is not reported as an individual merge failure merely because the branch is still open.
Cancel on the group cancels all its queued and running jobs, including a member whose branch is still being tested and merged.
Cancel also stops a merge's comparison test run on main. An interrupted individual Archive in an old member job is not resumed after a restart.

The … menu offers Remove for prepared, stopped, waiting-for-acceptance and completed groups, while no member job is queued, running or merging. It asks in the shared progress dialog, blocks input
while removing and refreshes the list before lifting the cover. Remove takes the card off the Jobs tab and draws the
group's specs as ordinary rows there. It keeps the group's record — members, branch, dates, jobs and pull-request
link — and deletes no spec or code branch. For an unfinished group, it removes the Group and Group position lines
from the active members' descriptions, so they can run separately. A completed group's spec files stay unchanged.

### Execution group records

An execution group has its own durable identity beside the queue history. The record keeps its ordered members,
shared branch, creation time, optional first-start time, current state, progress, jobs, log references and pull
request. Creating or displaying a group does not set its first-start time. The runner sets that time once, when the
first process actually starts, and later starts reuse both the identity and the original time.

Creation and editing use the record's identity, not its display name. The save checks the current project, membership,
queue state and that every dependency inside the group comes earlier in the execution order before it writes any
member. A removed member keeps its spec and work and returns to the ordinary Jobs and Specs actions.

The lifecycle is `prepared`, `queued`, `running`, `stopped`, `waiting-acceptance`, `archiving` and `completed`.
A group paused by a provider limit with an automatic retry shows Waiting and the same retry time as its stopped member.
A manual stop remains Stopped.
Archive or pull-request failures leave the group unfinished so the same execution can continue. Completion means
the one group Archive merged successfully and, under pull-request merge, the shared pull request exists; merging
that request later is ordinary spec history, not unfinished group execution. Older records may have no creation or
start date. Reading them never substitutes the current scan time.

An implement on a short analysis that finds its spec is not small ends `failed` with the reason `sent-back`. The board
merges the step's specs branch when it pushed no code (where the specs live inside the code repository, the spec's own
folder alone), then queues one job for the same spec with the steps Analyze and Implement, on the models and effort the
stopped job ran with. The steps the stopped job still had after Implement are not carried over. The description keeps
the requirement, so analyze writes a full analysis and implement cannot send the spec back a second time: one that tries
ends `failed` with `sent-back-refused`, and nothing is queued.

An analyze that writes a short analysis over one of its limits ends `failed` with `short-analysis-over-limit`. The
runner records the same requirement in the description, the board merges the step's specs branch, and queues one job for
the same spec with Analyze and every step the stopped job had not run, on its models and effort. This happens once per
spec.

## Queueing from a terminal

`aide` is a command installed in `~/.local/bin` with Aide's other commands. It makes the same requests as the page's
buttons, from a terminal or an AI session, and answers in one sentence with no link.

| Command                                                 | What it does                                                       |
|---------------------------------------------------------|--------------------------------------------------------------------|
| `aide create <project> "<title>"`                       | Writes a spec, as the New spec form does                           |
| `aide analyze`, `implement`, `archive`, `reopen <spec>` | That step, as the button on the spec's row does                    |
| `aide close <spec> --reason "<why>"`                    | Close, as the Close button does                                    |
| `aide status <spec>`                                    | Nothing: it says the spec's phase and what its newest job is doing |
| `aide cleanup`                                          | Cleans up left-behind test processes and folders, and lists them   |

- **The description of a create** comes from `--file`, else from standard input, else from `$VISUAL` or `$EDITOR`.
  `--depends-on <spec>` (repeatable), `--criteria-checks off|warn|stop`, `--choose-approach` and
  `--acceptance-not-required` are the form's other settings. The command writes the spec and starts no job.
- **The model** is the phase's model from Models per phase. `--model <name>` runs a queued step on that model instead.
- **A spec** is named by its number or its folder. A number for `aide status` is looked up in the fetched default branch
  of the specs repository before the project's jobs on the board. A successful refresh with no match means the spec
  is missing; when the refresh is unavailable and no job matches, the command says that existence is not known. Other
  commands look in the specs root of the checkout the command runs in, or of the board host's checkout of the project
  named with `--project`, then fall back to the project's jobs. The project is `--project`, else the one the current
  directory belongs to.
- **The board** is `AIDE_BOARD_URL` in `~/.aide/config` ([Configuration](../../docs/CONFIGURATION.md)). The command
  asks the board to fetch the project's specs first.
- **An accepted request** is answered by what was queued, on which model (and provider, when the job has one), and
  whether it starts now or what it waits for. The AI behind a model is named when this machine holds the board's queue
  config (`~/.aide/dashboard/queue-config.json`), as on the board's host.
- **A refused request** prints the board's own reason on stderr and exits 1. A call made wrongly exits 2.
- **Without `AIDE_BOARD_URL`, or with a board that does not know the project,** nothing is queued: the command says so
  and exits 3. A board that cannot be reached, or does not answer in time, is said so with exit 1; a request that got
  no answer may still have been queued.
- **A spec's steps run only on the board.** Their instructions are installed beside the runner
  (`~/.local/bin/lib/steps/`), not as skills, so no AI session offers `/aide-analyze` or the other steps. An AI session
  queues a step the way a terminal does, with `aide`.
- **`aide status`** fetches origin once and uses that result for both a numeric lookup and the phase it reports. It says
  when it had to use this machine's copy for the phase. For a project with no checkout here it says only what the job
  is doing.

Another program called `aide` earlier on `PATH` hides this one.

## Which requests the dashboard answers

The dashboard asks for no sign-in. It refuses requests from other sites instead, with one check in front of every
route:

- **The `Host` must be one of its own names:** `localhost`, `127.0.0.1`, `[::1]`, the machine's own Tailscale name when
  it has one, and any name listed in `allowedHosts` in `queue-config.json`. The port is ignored. Anything else answers
  403 with the refused host in the body.
- **A request that changes something must come from the dashboard's own address.** That is any method but GET, HEAD
  and OPTIONS, and the one GET that starts a test board (`?startTestServer=1`). Its `Origin`, when it has one, must
  equal its own `Host` (the scheme is ignored, because a proxy in front of it ends TLS), and its `Sec-Fetch-Site`, when
  it has one, must be `same-origin` or `none`. Anything else answers 403.
- **An absent `Origin` or `Sec-Fetch-Site` passes; an absent `Host` is refused.** `curl`, the run emitter and the round script send no `Origin`.

`headerAuth` in `queue-config.json` is read, and refused unless the server binds loopback.

**The rule stops web pages, not another machine.** A machine that can reach the port and sends `Host: localhost` is
admitted. Bind loopback (`--bind 127.0.0.1`), which the install does by default.

## The queue config

One file (`--queue-config`) holds the time limit, the permission mode, the model, the push mode, how many jobs run
at once, the project allowlist and the notify command. A wrong value costs a config edit and a restart. The time limit
is checked BEFORE a step starts:

```json
{
  "timeoutSec": {
    "implement": 5400,
    "analyze": 2400,
    "default": 1200
  },
  "permissionMode": {
    "implement": "bypassPermissions",
    "default": "acceptEdits"
  },
  "model": {
    "implement": "opus"
  },
  "push": "branch",
  "concurrency": 2,
  "projects": [
    "aide",
    "<another-project>"
  ],
  "notifyCommand": [
    "/Users/<you>/aide-dashboard/notify-slack.sh"
  ]
}
```

A job may only TIGHTEN the timeout, and cannot set the permission mode at all. A timed-out step reports its cost as
unmeasured (`0`, and `(unmeasured)` in the step's phase file), never assumed.

`timeoutSec` is a table per step; a step the table does not name falls to `default`. `analyze` has a ceiling of its own,
2400s, because the three-reviewer routine runs inside it. A tightening override is checked against each step's OWN
ceiling. A file still carrying the old flat `"timeoutSec": 1200` is ignored and the built-in defaults stand.

`model` takes two keys besides the steps, read for an implement only: `review` names the choice implement's review runs
on, and `verify` the choice that checks each defect the review finds. Settings writes these keys; a spec's own Review
and Verify lines win over them
([The runner](the-runner.md#what-counts-as-a-step-having-run)). Each may name any configured Claude Code, Codex or
OpenCode model, independently of Implement's AI. Each resolves like a phase: the spec's choice, then its Models per
phase choice, then the default model. Every completed implement runs Review, and Review finding defects runs Verify;
both are read-only. If the chosen model cannot start or complete, Implement stops with Review or Verify, the model and
the reason in its result; it never falls back.

`model` also takes `plan-review`, read for an analyze only: the choice Analyze's plan review runs on, with its provider
under `provider.plan-review`. It has no default. Without it, and without a spec's own Review line under Analyze, the
analyze session reviews its plan itself, on Analyze's model. With it, the three reviewers run read-only in a session of
their own on that model, and their findings go back to the analyze session, which consolidates them and revises the
plan ([The runner](the-runner.md#what-counts-as-a-step-having-run)). If that session cannot run or gives no findings,
Analyze stops with Review, the model and the reason; it never falls back.

`resumeAnalysis: true` lets an implement continue its analysis's own AI session. It applies only when both steps run
with the same AI (the model may differ) and the analysis ended within the hour, and the two providers share sessions:
the same provider, or two Codex providers with one `CODEX_HOME`. Off unless set.

The server WRITES some of that file's keys as well as reading them, each from one page: `projects` from the Add and
Remove buttons on `/projects`, `schedules` from a project's Schedule tab, and `model`, `timeoutSec`, `concurrency`,
`modelChoices`, `providers` and `provider` from Settings. A write keeps the file's comments and every other key. Where the file
has a `projects` array, it wins over the `--queue-projects` flag, which seeds a first install. A malformed file is
ignored and the flag is kept.

## Which AI runs a step

Every step runs on Claude Code unless a `modelChoices` entry says otherwise. That table is what the per-phase model
picker offers, and each entry may name a `tool` and a `model` of its own:

```json
{
  "modelChoices": {
    "Sonnet": {
      "model": "sonnet"
    },
    "Opus": {
      "model": "opus"
    },
    "gpt-5.6-luna": {
      "tool": "codex",
      "model": "gpt-5.6-luna"
    },
    "gemini-3.1-pro": {
      "tool": "opencode",
      "model": "opencode/gemini-3.1-pro"
    }
  }
}
```

`tool` is `claude` (the default), `codex`, `opencode` or `antigravity`. `model` is the literal value handed to the CLI when it differs
from the entry's own key; the key is what the picker shows and what a request posts, so it can be the name the tool
itself shows for the model. Each option sits under a group named after its tool.

**An OpenCode model carries its provider.** Every model belongs to a provider and is named `provider/model`, and that
whole string is what `model` holds (`opencode/gemini-3.1-pro`). Nothing OpenCode offers is reachable until a provider is
logged in (`opencode auth login`); the page of an OpenCode provider answers whether one is.

**An Antigravity provider is signed in once per machine**, with a Google account, as
`SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' AGY_CLI_DISABLE_AUTO_UPDATE=true agy acp --login`: with `SSH_CONNECTION` set,
agy keeps the sign-in in a file a step may read rather than in the keychain. Its page answers whether it is signed in
that way, and the board has one Antigravity provider.

**A provider's page has four tabs under its heading: Config, Usage, Models and Installation**, and opens on
Config. Config holds the form with the display name and the runtime fields, with Save and Cancel, and nothing else;
both come back to Config. Usage holds the login and the usage; the version is in the heading. Models holds the
models reading and the choices it is set against. Installation holds the table of where Aide is installed for the tool.
The address names the open tab
(`/providers?provider=Claude&aitab=installation`), so a reload or a link opens the same tab; `aitab` takes
`config`, `usage`, `models` and `installation`, and anything else opens Config.

**Models and Installation read their own answer when the tab is opened,** with no press, before the page
answers. While the page waits, the click shows the same Loading cover as any other link on the board. A reading that
fails or runs out of time says so in the tab. The models are read with the provider's own folders in the environment. Each opening reads again and
records what it read: the models feed Add, the pickers and the notice about models no longer offered, and the
installation check feeds the notice about a login. The installation check also runs at start and before a waiting job,
for Claude Code, Codex, OpenCode and Antigravity, which is what that notice at the top of every page reads. Each time the
Providers page opens, Check again included, a login it reads replaces the one stored for that provider, so the notice
follows what the list shows; a login it could not read leaves the stored one. The notice has one
line per AI, and each thing wrong is said with its own fix:

- **Not installed:** install the AI on the machine the board runs on.
- **Not logged in:** the provider's own login command, to run on that machine.
- **A stored login of another account:** the command that removes it, before logging in again.
- **No answer the board can read:** the check's command, to run on that machine and see what it says.

An installation check that did not finish in time keeps the last answer and says nothing. Only when the AI's checks
have gone unanswered for 15 minutes does the notice say the machine is too busy to answer them.

**The notice about models no longer offered** at the top of every page names the choices of an AI that its last Models
reading does not offer, as a problem line and a solution line: press Remove beside each of them on the Models tab of
the provider that reading was made for, which the line links to. Removing a choice clears the notice on the next page
load. An AI whose Models tab has not been opened since the board started, and one
whose last reading failed, get no such notice. The Models reading is kept per tool and names the provider whose folders it was
read with.

**A scheduled job the board cannot start** is named at the top of every page, linking to its Settings tab: an
enabled entry whose AI is not configured, whose model is not a model choice, or whose AI cannot run its model. Its
fire is refused for the same reason, so it never starts on a configuration known to be wrong. The notice reads the
configuration on each page, so a fixed entry clears it on the next one.

**A picker offers one Codex model per family** (sol, astra, terra, luna): the newest configured version. An older
version stays offered while a step's default, a phase picked before it runs, or a scheduled job is set to it, so that
picker shows it under its own AI. Remove refuses a choice that one of those is set to and names them.

**The board reads the usage of every Claude Code and Codex provider in the background**, with the provider's
folders: once when it starts, then every minute, and a provider again at once when it is saved. No page reads it. A
reading is kept until the next reading of the same provider replaces it, and a provider whose reading is still under
way when the next one is due is not read a second time. Claude Code's comes from `claude -p /usage`, and Codex's from
`codex app-server`'s `account/rateLimits/read`, and Antigravity's from `agy usage --json`, whose weekly and five-hour
windows are Gemini's; none runs a model, so a reading costs none of the subscription.
OpenCode and Copilot report no usage windows and are not read.

**The Usage tab shows the chosen provider's kept reading** and answers without reading first: each usage window with
the share used, when it starts over, and when it was read. When Claude's text has no line the board can read as a
window, the tab shows the text as it came. An OpenCode provider's tab says that it reports no usage windows.

**The Usage control beside Theme opens all providers in a header panel.** Codex appears first, then Claude Code,
with one row for each window and one bar for each provider. Each bar shows the share left and when the window starts
over. The panel comes complete with the page, from the kept readings, and opening it fetches them once more, so a
page left open shows current numbers. On a phone the "…" menu's Usage row opens the same panel.

**The panel and the tab say that a provider's usage is being read** only between the board's start and that
provider's first finished reading.

**The Installation tab is a table of where Aide is installed for the tool**: one row per place in
`core/scripts/lib/install-targets.txt`, with what the place holds (instructions, rules, skills, scripts or hooks) and its
path. Under the table a line appears only when something is wrong: a place that is not on the host, with the advice to
press Deploy; installed files behind the repository, with the same advice; the tool's command line not found; or a check
that could not run or whose answer the board could not read. When nothing is wrong, nothing is under the table. The facts
come from `aide-preflight --facts <tool>`, and the login is not on the tab: the Usage tab shows it.

**The Models tab lists the models under three headings.** "Currently supported by Aide" is every model choice of that
AI. "Available" is the models the AI offers that are not choices, each with Add. "No longer available" is the choices it
no longer offers, each with Remove; such a choice can still be picked until it is removed. Nothing is added or removed
without a press, a model is added only when the last Models reading read it, and a choice that is a step's
default model is refused until another model is picked for that step. Claude Code is asked one model at a time with
`claude -p --model <m> "/model"`, which runs no model: the four families `opus`, `sonnet`, `fable` and `haiku`, each
with the version it gives today, and every Claude choice. Of the choices, only a full id Claude Code names is offered:
the other names it takes (`best`, `default`, `opusplan`, the `[1m]` names) are listed as no longer offered. A fixed
Claude version, such as `claude-opus-4-8`, is a choice written into `queue-config.json`. Codex's models come from `codex
debug models`, without the ones it marks hidden, OpenCode's from `opencode models` and Antigravity's from `agy models`. The lists are gone after a
restart until the Models tab is opened again.

**A Claude choice shows the version it gives** in every model picker and on a Claude provider's Models tab. The model id it resolves to
is kept in `model-ids.json`, beside the queue's own file: a run records the id it ran on, and opening the Models tab or an Add
records the id Claude Code names. `model-names.json` keeps the name Claude Code gave the choice for that id
(`Opus 5.5 (1M context)` for `opus[1m]`). A choice written into `queue-config.json` by hand shows the bare name until
the Models tab is opened.

**The tool is a choice per PHASE, not per row.** Every phase's dropdown lists every configured model, grouped per CLI,
`Claude Code` first, then `Codex`, `OpenCode` and `Antigravity`; a tool with nothing configured draws no group. A row can run analyze on one CLI and
implement on another (`runnerArgv`, `src/serve/serve-helpers/runner-argv.ts` derives `--model` and `--tool` from that
one entry). There is no row-wide AI select.

**Every phase line has an AI picker beside its model picker.** Picking an AI fills in the model for THAT phase, and no
other: the step's own `model` default when that default belongs to the tool, else the first entry `modelChoices` lists
for it. The picker posts nothing itself; what a phase runs on stays one value on the job, and the tool is derived from
it. The model select it fills is recorded the instant it changes ("A model picked for a phase", below). The picker is
drawn whenever ANY tool has a model configured, one included. There is no `Set all…` control.

The pre-filled model for a phase with no run behind it, no recorded pick and no `model` default of its own is the first
entry `modelChoices` lists. A phase that HAS run shows the model it ran on, which wins over everything else; a recorded
pick wins over the per-step `model` default, which wins over the first-entry fallback.

**A model picked for a phase survives leaving the page.** The instant a reader picks a model or an AI for a phase that
has not run yet, the dashboard records the pick, per spec and per phase. Reloading the page or opening the spec in a
different browser shows the recorded pick, and a run started afterwards uses it. A phase that has since run shows what it
ran on instead. While a job runs, a pick for a phase the job can still take is written to that job; a phase the job was
not queued with is recorded for the spec as well, so the next run of that phase uses it.

The queue, the worktrees, the wall-clock timeout and all the git handling are one path for every tool. **The wall clock
(`timeoutSec`) is the only thing that stops a runaway step**, and it is mandatory for every step. Where they differ:

- **A Codex step reports tokens, never dollars.** The Cost column shows the token count and a dash where the money would
  be, never `$0.00`. A job mixing both tools has a `spentUsd` covering its Claude steps only.

A step's log works for every tool. Safety modes are stored as Claude's own names, per step, and
`aide-run-spec` translates them. Every Codex, OpenCode and Antigravity turn runs inside srt, whose settings say what each mode may
write. Codex's own sandbox cannot start there, so every mode becomes `--dangerously-bypass-approvals-and-sandbox`.
For OpenCode, `bypassPermissions` becomes `--agent build --auto`, `acceptEdits` becomes `--agent build`, and `plan`
and `default` become `--agent plan` with editing, shell and subagents denied. Antigravity gets
`--dangerously-skip-permissions` in every mode, as Codex is let past its approvals: srt is the boundary. A mode with no entry in that table
refuses the run.

## How the board finds a CLI

The board STARTS the CLI from outside, as a launchd job, with a short `PATH` that carries neither `~/.local/bin` (where
the installer puts aide's own scripts, and Claude Code itself) nor mise's shims (the only place Codex, Copilot and
OpenCode are found when installed through mise). So the board puts those two directories back in front of the `PATH`
before it spawns anything (`pathWithToolDirs`, `src/serve/tool-path.ts`), for a step's spawn and for the Settings page's
tool checks alike. A directory that does not exist is not added.

`AIDE_CLAUDE_BIN`, `AIDE_CODEX_BIN` and `AIDE_OPENCODE_BIN` point a run at a particular binary instead, and win over the
`PATH` search. All three are read from the environment. `AIDE_CLAUDE_BIN` is also read from the project's `.aide/config`,
which is how a project points its runs at a stand-in binary; a value written there for the other two does nothing.
`AIDE_SRT_BIN`, read from the environment alone, does the same for srt, which every Codex and OpenCode turn runs in.

The tool checks run when the board starts, when a provider's Installation tab is opened, and for the tool a queued job's next step will run on,
at most once a minute per tool. A check that finds something wrong puts a line at the top of every page, but only for a
tool some model is configured for. The login check at start and before a job reads every switched-on provider of the
tool, each with its own folder, so the line names the provider whose login is wrong ("Claude Code: Claude-2 not logged
in"). A provider's Installation tab asks that provider's login alone, switched on or not, through its binary path when it
has one, even when the tool's own CLI is not found; the other providers' last answers stay as they were. A Claude Code login that names one account with an organization plan it cannot have is
reported as the login in use being another account's. All of this happens only on a board started with
`checkToolsOnStart`.

## Which effort level a step runs at

A step runs at the effort level its own job request named, and at no level when it named none. Nothing on the board sets
one: a level reaches a job through `POST /api/queue` only.

The levels are `low`, `medium`, `high`, `xhigh` and `max`, as listed in `core/scripts/lib/effort-levels.json`.
`ultracode` is deliberately not among them: it turns on multi-agent orchestration, and a routine step must not be able to
opt into a much larger run. The level reaches `aide-run-spec` as `--effort <level>` on the `claude -p` invocation only;
a level chosen for a step that runs on Codex or OpenCode is accepted and dropped. The level a step ran at is recorded in
its phase file as a `- **Effort:**` line.

## Global defaults for the AI and model

`/settings` holds the default AI and model per step, on its Models per phase tab. A step with no provider saved there runs on the first provider that runs its model, which is the provider its row shows. Review and Verify sit directly under Implement, without timeouts, and each list contains every configured model independently of Implement's AI. The same two lines on a spec override these defaults for that spec; without an override, the line shows and uses its Models per phase choice, or the default model when it has none. Every completed implement runs Review, and Review finding defects runs Verify, both read-only. If either chosen model cannot run, Implement stops with the part, model and reason and does not fall back to another model. A Review row sits directly under Analyze too, without a timeout: with nothing saved for it, it shows the AI and model Analyze runs on, and a save that leaves it showing them saves no choice. The other rows are the
six that act on a spec (Create, Analyze, Implement, Archive, Close and Reopen) and Schedule. A step nothing has been saved
for runs on Claude Code's Opus, and its row shows that; a `model.default` in the config file is a saved choice for every
step without one of its own. On a host whose choices hold no Opus, the row shows the first listed choice while the runner
hands `--model opus` to Claude Code. Beside the models the page holds a `timeoutSec` table, in minutes. Saving posts to
`POST /api/queue/settings`, which validates every model name against `modelChoices` and updates `queue-config.json`
atomically. Later jobs use the new values at once; jobs already accepted keep their stored choices.

A project can set its own AI and model per step on its Config tab ([Projects](projects.md#a-projects-own-page)), so
a step's model is chosen in this order:

1. the spec's own choice, including the names a Run press posts for its lines;
2. the project's choice;
3. the board's Models per phase;
4. the default model.

The project's choices sit in `queue-config.json` under `projectModels.<project>`, beside the board's own `model` and
`provider`, and nothing in the project's repository changes. Review under Analyze with no choice of its own in either
place follows Analyze as the project runs it. The Run dialog and a spec's AI/model lines pre-fill from the same order, and
a line resting on the project's choice says "project's choice" beside it until another model is picked there. A model
choice or provider a project's choice names cannot be removed until it is changed there, and removing a project removes
its choices.

## Running a job on a schedule

The serving host keeps each project's recurring work — a periodic analysis or report — in its own `queue-config.json`,
under a `schedules` key keyed by project name:

```json
{
  "schedules": {
    "aide": [
      { "name": "nightly-report", "cron": "0 3 * * *", "prompt": "docs/nightly-report.md", "model": "claude-opus-5" }
    ]
  }
}
```

An entry may also carry:

- `"notify": "never" | "failure" | "always"`, read as `failure` when absent
  ([Push notifications](#push-notifications-on-a-phone-or-laptop)).
- `"chrome": true`, set as Browser: each run starts Claude with the browser of the logged-in Chrome on the serving host
  (`aide-run-spec --chrome`), for a prompt that reads a page behind a login. It needs Chrome running there with the
  Claude extension signed in to the same account as Claude Code, and a model run by Claude.
- `"sandbox": false`, set as Sandbox: each run starts Claude without its sandbox (`aide-run-spec --no-sandbox`), for a
  prompt whose commands start a browser or list processes ([What a step can reach](the-runner.md#what-a-step-can-reach)).
  The form shows the choice for a Claude Code model only, and a save of Off with any other model is refused: Codex and
  OpenCode always run in their sandbox.

A fresh install has no scheduled jobs. A project's own files never carry a schedule; a job belongs to the installation
that fires it.

Each entry is:

- `name` — becomes the job's `schedule-<name>` tracking key, never a spec folder.
- `cron` — a standard five-field cron expression, evaluated in the SERVING HOST's local timezone.
- `prompt` — a prompt file's path, relative to the project's own root. A run reads the file as committed in the
  dashboard's checkout, after pulling it, so a change takes effect once it is pushed. A save refuses a path that is not a
  file in the checkout, and stores it normalised.
- `model` — one of the queue's `modelChoices`, for the whole entry. It is picked the way a spec's model is, with the AI
  beside it deriving from it; a name the queue config does not grant is refused at the form. A name that differs from a
  listed one only in case is stored as the listed spelling; one matching several such spellings is refused. An entry
  with no model is enqueued without one and the queue config's `schedule` default decides.

A background poll enqueues a `schedule` step through the same queue and runner whenever an entry is due and nothing is
already queued or running for it. **A scheduled job may commit to the project repository and the specs root.** Its report
is written separately (below). Once the run ends, the board merges what it pushed: the project repository's commit only
once that repository's own test command is green on the merge, the specs root directly. A scheduled job can run
alongside a spec's steps when the queue has a free slot. Each run uses its own worktrees; repository locks serialize
shared checkout changes and merges. Usage limits and an existing run of the same schedule still hold it back.

`/schedule` lists every allowed project's entries (`?q=`, `?sort=` and `?dir=` filter and sort it). It changes nothing:
a click on a row opens the project's Schedule tab, which lists its entries by Name, Next run, the Enabled switch, Run now
and Delete, with New above the list. `/schedule/<project>/<name>` is one entry's page, with two tabs: Report and Settings.
Settings shows every field of the entry with the Enabled switch, Edit and Delete. The prompt file's path links to
`/schedule/<project>/<name>/prompt`, which shows the file as the default branch of the board's checkout last fetched it,
or one sentence saying it cannot be read. Edit (`?tab=settings&edit=1`) draws the fields as inputs with Save and Cancel;
New is `/schedule/new?project=<project>`. A save goes back to the page it was opened from (`back`), and a refused save
stays on the page with the reason and what was typed. The pages post to:

- `POST /api/queue/schedule` — create.
- `POST /api/queue/schedule/<project>/<name>` — edit.
- `POST .../enabled` — toggle.
- `POST .../run` — fire now, optionally with choices for this attempt.
- `POST .../delete` — remove.

`GET /api/queue/schedule/cron-next` previews a cron expression's next fire time for the form.

An entry whose model the queue config does not offer is flagged in its Name cell, linking to its Settings tab. Its runs
are refused: Run now writes the queue's reason above the project's Schedule tab list, and the timer logs the refusal once
per fire window and reason. The step sends the named file's contents to the model verbatim, with no Aide skill or spec
folder involved.

**Cancel and Run on Jobs.** Open a scheduled job's row to Cancel a queued attempt or one waiting for quota.
Cancel asks for confirmation, keeps the attempt as Cancelled and ends its automatic restart. A cancelled attempt
offers Start, which runs the same job again with the AI and model it had, and Remove in its menu. A failed attempt
offers Remove; it is run again with Run now on the project's Schedule tab. When the next enabled occurrence becomes
due, an attempt still waiting for quota, or still queued because a usage limit holds it back, ends as Failed: the
attempt did not run, and nobody cancelled it. The ordinary schedule handles the new occurrence, without backfilling
missed runs.

**A run's steps.** A prompt can define its complete plan with `## Step N of X: Title` headings. The runner
announces these steps before the AI turn so the expanded row shows them waiting from the outset. Without fixed
headings, the AI is asked to declare every step as `--- Step N of X: Title — planned` before its first action.
Declarations name waiting steps; only a `started` mark starts timing or token accounting. The same numbers and
titles are used for started, done, skipped and stopped marks. Older logs without a plan keep their marked-only view.

**A run's report.** Each `schedule` run writes into `<output root>/<project>/<key>/runs/<jobId>/`, named in
`AIDE_SCHEDULE_OUTPUT_DIR`. The report is its `index.html` there; a missing file, an empty one, or one with neither text nor an `<img>` counts as no report.
An entry's Report tab lists every run by Started, State and Duration, newest first, and a click on a run opens the same
page with that run's report above the list (`?run=<jobId>`). The report stands in a sandboxed frame, so nothing in it
runs and its links open in a new tab, headed by the run's outcome and how long ago it started, with that run's proposed
specs under it. A run that wrote no report shows a sentence with how it ended. The report's own styling, scripts and
event attributes are removed and the board's tokens put in their place. The file is served under
`/schedule-output/<project>/<key>/runs/<jobId>/index.html`.

**A program's result.** A scheduled program can write `job-result.json` in `AIDE_SCHEDULE_OUTPUT_DIR` with
`{"ok": true}`, or `{"ok": false, "error": "reason"}`. The runner checks this file after a normally completed AI
session. A negative or malformed result ends the job as failed (`no-progress`), even if the AI says it is done.
With no such file, the session's result decides as before. Programs should write a negative result before starting
work and replace it with a positive result only after their output is complete.

**A run's proposed specs.** A run may leave `proposed-specs.json` beside its report: a JSON list of objects with a
`title` and a `description`. When the run ends green, and only then, the board queues one Create job per proposal for the
entry's own project, with no step after Create. A proposal is skipped, with the reason on the run's page, when its title
equals (after trimming, collapsing spaces and lowercasing) a spec of the project (active, archived or closed) or of a
Create job already queued, running or done; when its title is empty, runs over one line or is longer than 120
characters; or when its description does not fit in 10,000 characters together with the source paragraph the board adds.
Closing a proposed spec with a reason is how it is declined; its title keeps it from being created again. The board
writes what it did to `proposed-specs-result.json` beside the report, and the entry's Report tab lists it under the run's report. A list that
cannot be read, or a project whose specs the board cannot read, creates nothing and says so there.

**Due is computed from the most recent fire time alone; there is no backfill.** If the dashboard is down across a
scheduled window, that occurrence does not happen. An entry saved from a form records a `since` timestamp, and a fire at
or before it counts as used, so its first run is its next fire after the save. An entry with no `since`, written by hand,
fires on its first eligible window. A window whose fire the queue refused made no job, so it is still due for an entry
with no `since`; an entry saved from a form does not fire for it.

**Where jobs are stored.** Creating, editing, enabling or deleting an entry writes the `schedules` key of the
`--queue-config` file, keeps the rest of the file as it was, and commits nothing. The file is read again on every poll
and page, so a hand edit takes effect at the next poll. A save is refused, with the file untouched, when the server has no
`--queue-config` file or it is not valid JSON; while it cannot be read, no scheduled job starts. A `prompt` path that
resolves outside the project root is dropped when the file is read, and a malformed `cron` drops that one entry.

## How many run at once

Press the Queued n/N button on any waiting job on the Jobs tab to edit the full waiting queue. Only that job can move: drag by its handle or use Move up and Move down, then Save. It can move up or down past the work that was waiting when the editor opened, but not behind work that arrived since. Other jobs keep their order and show their queue position and reason. Cancel or Escape leaves the saved order unchanged. New work appears at the end; completed or cancelled work disappears. A step a provider's usage limit stopped stays in the queue until it starts again, unless its spec has had a newer job for that step: the board then ends it as cancelled and never starts it again.

Only the next selected step gets a queue position, after its preceding work has finished, including review and any required merge. It joins behind the work already waiting. Later selected steps and later group members have no reserved position or editor row. A phase with no recorded attempt shows the existing dash; earlier attempts keep their status.

An Archive waiting for acceptance has no queue position. Tick the required acceptance checks and press Archive through the existing action to continue.


Only one tab can edit at a time. While it edits, waiting work cannot start, including a merge waiting for its repository. Work already started continues, and ordinary repository edits remain available. The editing lock expires after 30 seconds without renewal; refreshing or restarting the server never restores it.

Saved priority survives refresh and server restart. Prerequisites, provider limits, concurrency and repository locks still apply. A blocked ordinary entry does not stop eligible work below it; following work cannot overtake a queued Deploy.

In a project, Merge jobs and archives merge into main one at a time, in the queue's order:

- A Merge job has its place in the queue from the moment it is queued, and keeps it after it starts until it merges.
- An Archive's own work runs from its place in the queue. When it reaches its merge, the merge joins the end of the
  queue.
- A merge never goes before a Merge job or another merge that stands ahead of it and is waiting for its turn.
- A merge waits for no other kind of work ahead of it. The merges of a spec's other steps, such as an analysis, are
  not part of this order.
- A scheduled job's merge is not part of this order either. It waits only for the repository to be free.
- A merge waiting for its turn says which merge it waits for, on its row and in the queue editor: the Merge job or
  archive ahead of it in the queue, or the one merging now.

Where a job stands in the queue and where a claim on the merge lock stands are two XState machines,
`src/queue/waiting/machine.ts`. A queued job is listed, a group's Archive is listed once its acceptance criteria are
checked, and a started job keeps its place until it ends. A claim is pending until it is admitted, or rejected when its
work is cancelled.

The queue editor's lease is a machine too, `src/queue/waiting/lease-machine.ts`: opening takes it, renewing keeps it,
and Save, Cancel or the time limit give it up. So are a step's automatic retry, `src/queue/retry/machine.ts` (one retry
per press, at once or after a pause on a model at capacity, exhausted after the second attempt), and why a queued job
does not start, `src/queue/holds/machine.ts` (held with a sentence on its row, held quietly, or free).

`concurrency`, two by default. **1 to 8 is accepted and anything else — missing, non-numeric, out of range — falls back
to two**; it does not clamp.

The Process tab on Settings shows the number the queue is using, with the machine's number of cores beside it, and saves
a new one into the queue config. A number outside 1 to 8 is refused. A saved number is used from the next step the queue
starts. Lowering it stops no step that is running. `1` runs one job at a time.

Creating a spec does not use `concurrency`: it is a direct repository write, not a queued job. Analyze, Implement and
Archive each take a slot after Run is pressed.

Two jobs for the same spec are never started at the same time, nor two `archive` steps in the same project: the second is
held `queued` with the reason on its row until the first has merged. Beyond that the jobs are independent: each run works
in `git worktree` checkouts of its own.

## When an AI's usage limit is used up

A step that stops because its AI's usage limit is used up (`provider-limit`: Claude Code or Codex) is started again by
the board itself once the limit has reset. Nobody presses anything.

- **The hold.** From the stop until the reset time the newest stop on that provider recorded, the board starts no
  queued step on that provider. A newer stop is the AI's latest word, so it moves the time for every stopped step on
  that provider, earlier or later. A step on that provider that started after a stop and completed shows the limit has
  reset, and every stop made before it ends there, whatever time it was given.
  Those jobs stay `queued` and say so on their row. Steps on other providers start as before, and
  OpenCode, which reports no usage limit, behaves as always.
- **Starting again.** At the reset time the stopped step is queued again — the same job, in its place in the queue —
  and the steps held behind it start as the slots allow. A step that hits the limit again is held and started again
  the same way, with no limit on how many times.
- **No reset time.** When the AI did not say when its limit resets, the board waits one hour. Then it starts one
  step, the oldest stopped one. If that step runs, the rest follow; if it hits the limit again, the board waits again,
  until the new reset time when the stop gives one and one hour when it does not.
- **A press starts at once.** Choosing another provider in the phase's AI choice and pressing a stopped job's step
  button (Implement, Analyze and so on) queues the step on that provider, and it starts at once, past the hold. The row
  offers no button of its own for this. A held job's row offers Cancel; once it is cancelled the step button
  starts the step at once. When the stopped job's own time comes it is not started a second time.
- **A scheduled run** whose AI is held waits like any other step and starts when that provider's steps start again.
- **A restart of the board.** The hold and the time to start again are stored on the jobs, so a restart keeps them.
  A stop recorded before the wait existed has no time and is never started by the board.

The stopped job's row and page say which provider's limit is used up, which window (five-hour or weekly) when the AI named
one, that the step starts again by itself, and the time. With no reset time they say that the AI did not say when its
limit resets, and the time the board tries again. A held job says that it waits for that provider's usage limit and the
time it starts; while the step sent ahead is running, it says when the board tried again and that it starts once that
step has run. [A job's states](job-states.md) has the fields and the transition behind it.

## Providers

A provider is one named AI login: a tool (Claude Code, Codex or OpenCode) and the folders that tool keeps its login in.
Every AI choice on the board lists providers by name ("Claude", "Claude-Capra", "Codex"), with the model choice under
the provider.

- **The short name.** Every provider has a short name of two characters. A new provider gets one made from its name:
  the first letters of its first two words ("Claude Personal" → CP, "Claude-Capra" → CC), where a space, hyphen,
  underscore, dot or slash divides words, or the first two letters of a one-word name
  ("Codex" → CO), in capitals. When another provider already has those letters, a digit takes the second character's
  place, from 2 to 9 and then 0 and 1 ("C2"). A provider saved without one gets one made the same way each time the
  settings are read, after every saved short name has kept its own, and it is written the first time the provider is
  saved. No two providers have the same short name, in any case.
- **What a picker shows.** A closed provider picker, on the phase lines of the Specs list and the Jobs tab and on the
  Review and Verify lines, shows the provider's tool icon and short name; its open list shows
  every provider's full name, and the full name is shown when the pointer rests on it. The phone's compact button for
  a line leads with the same icon and short name, with the model after it where the button has room. The selects on
  Settings → Models per phase and the schedule form show the full name.

- **A page of its own.** Providers opens from the "…" menu, beside Settings. Settings has four tabs on one row: Models
  per phase, Process, Notifications and Appearance. Appearance holds the browser's color scheme and theme choices. A
  link that names the AI tab the row once had (`?tab=ai`) opens Models per phase. A link that names the Providers tab
  or a tool tab (`?tab=providers`, `claude`, `codex`, `copilot`, `opencode`) opens the Providers page, on the provider
  and the tab the link names. Copilot is offered nowhere on either page.
- **The list.** The Providers page shows the providers in a list, with the chosen provider beside it (under it on a
  narrow screen). Each row has the tool's icon, the name, the short name, the tool's version, the login and the plan (Claude Code's
  subscription, or the way Codex is logged in), and the provider's on/off switch. Above the list is **+**, which adds a
  provider, and when the status was read, with Check again. **Add provider** ends the list. Pressing a row chooses
  that provider in place, without loading the page again (as do the tabs of its page and Check again); the address
  names it (`/providers?provider=Claude`), and with none named the first is
  chosen. The tool of a provider does not change; to change it, add a provider. No provider is special: the ones the
  board made on its first start can be renamed and removed like the rest.
- **Add.** **+** and **Add provider** open the Add dialog, in three steps. Next moves on only when the step's fields are
  filled in right.
  1. **Provider:** one card each for Claude Code, Codex and OpenCode.
  2. **Identity:** the display name and the ID. The ID is made from the name as it is typed, until it is typed in
     itself.
  3. **Config:** the chosen tool's runtime fields, and the command that logs the provider in on the machine the board
     runs on, written out with the folder and binary path as they are typed
     (`CLAUDE_CONFIG_DIR=~/.claude-2 claude auth login`). The board does not log a provider in: the command is run
     there, and Status shows when it is logged in.

  Add saves the provider and shows it beside the list. A refusal stays in the dialog with the reason; Cancel closes
  it, and it opens empty at the first step again.
- **The chosen provider.** Beside the list: the name with the version and **Remove**, which asks first; then the
  four tabs. Config has one form with the display name, the short name and the runtime fields, with Save and Cancel; Usage has the
  login (see Status) and the usage; Models and Installation have the readings made when they are opened. Save shows its pending label while it saves; a refusal is written in the
  form's own line and leaves every field as it was typed; Cancel puts back what was saved. Renaming a provider updates
  nothing else: phase defaults, schedule entries and jobs store the provider's key.
- **The fields.** Claude Code: a config folder, handed over as `CLAUDE_CONFIG_DIR`; empty means Claude Code's own
  `~/.claude`. Codex: a `CODEX_HOME` folder, empty meaning `~/.codex`, and an optional shadow home. OpenCode: none. A
  folder is written from `/` or `~/`. A folder that is not there yet is made on save; a path that is a file is refused.
- **Binary path.** Every provider may name the program its tool runs as, written from `/` or `~/`. Empty means the one
  found on `PATH`. A path that is not there, is a folder or cannot be run is refused. The status, the login check and
  every step and Review or Verify turn on the provider use that program.
- **Auto-compact after.** A Claude Code provider may give a number of tokens, from 100000 to 1000000, after which
  Claude Code compacts the conversation (`claude --autocompact`). Empty leaves Claude Code's own setting. Review and
  Verify turns are not given it.
- **The name and the ID.** The name is what the board shows: one line of up to 64 characters, spaces included. The ID
  is the key the provider is stored under: letters, digits, `-` or `_`, given on Add or made from the name, and never
  changed afterwards.
- **On and off.** A provider can be switched off. A switched-off provider is not offered on an AI choice, except on one
  where it is already the provider chosen, and is not taken when a phase with no provider of its own falls back to the
  first one that runs its model. A step whose own
  provider, or whose phase default, is switched off is held back on the queue with a sentence saying which provider
  to switch on, and starts once it is on. Review and Verify pass a switched-off provider over for the first one that is
  on. The login check does not read it.
- **Adding and saving.** Add and Save run the same rules in this order: the name (empty, invalid or taken in any case
  is refused with a sentence saying which), the fields, the binary path and auto-compact, the login not being another provider's, and the tool being
  installed on the machine serving the board (refused naming the tool, asked with `--version` alone). A provider that is
  not logged in is saved.
- **The status.** A provider's page shows whether its tool is installed and its version, the account it is logged in as
  (the e-mail and the plan where the tool reports them) or that it is not logged in, and, where the tool reports it,
  the date the login ends (Claude Code does). For a provider that is not logged in the page gives the command that logs
  it in, with its folder filled in (`CLAUDE_CONFIG_DIR=~/.claude-2 claude auth login`, `CODEX_HOME=~/.codex-p codex
  login`, `opencode auth login`). A login that could not be read says so and asks to open the page again; it is never
  shown as not logged in.
- **Read as a step would meet it.** The status is read when the Providers page opens (for the rows) and when
  a provider's page opens, and no Settings tab reads anything. The board's own process reads it, with the provider's folder in the environment, so it is what a
  step on that provider would meet, which a terminal's own login need not be: a login kept in the macOS keychain can be
  readable from a terminal and not from the board's service. The login check at start and before a waiting job reads
  every provider the same way, and the Installation tab reads its own provider so. The Models tab reads the models
  through the provider's binary path when it has one, with its folder in the environment.
- **One login each.** Save refuses a provider whose login another provider of the same tool already uses: the same
  Claude config folder, the same Codex folder (the shadow home when there is one), or a second OpenCode provider.
- **Stored under a key.** The `providers` table of `queue-config.json` holds each provider under a key that never
  changes, with its `name`, `tool` and fields, and `enabled: false` when it is switched off; the `provider` table gives each phase's provider by key, and has no `default`: a
  phase with no entry runs on the first provider that runs its model. A
  rename changes the name alone, so jobs, schedules and phase defaults need no rewriting. A finished step keeps the
  name it ran under.
- **The first start.** On the first start with no `providers` key, the board makes `Claude`, `Codex` and `OpenCode` for
  the tools' own logins and one provider for each entry that was under `claudeAccounts`, points every phase default,
  schedule entry and job at the provider that is the same login, and removes `claudeAccounts`. A `provider.default` left
  in the file is deleted on start. A `providers` table emptied by Remove stays empty.
- **Remove.** A provider that a phase default, a schedule entry or a job that will still run (queued, running, or
  stopped waiting for a reset) uses is not removed; the refusal names what uses it.
- **Choosing.** The AI choice on a phase line, on the Settings phases table and on the Schedule form lists
  the providers that run at least one model choice. Choosing a provider narrows the model choice to the models its tool
  runs. A job, a pending pick and a schedule entry store the provider beside the model.
- **Where it shows.** The phase line names the provider ("Claude-Capra · opus"), and the Jobs tab names it while the job runs and once it has ended ("Implement ran
  on Claude-Capra").
- **The hold.** A usage limit holds one provider: a step on Claude-Capra waits for Claude-Capra's limit only. The
  stopped step names the provider and the reset time, and is queued again on the same provider when it resets.
  See [When an AI's usage limit is used up](#when-an-ais-usage-limit-is-used-up).
- **What runs on the provider.** Every Claude turn runs with its chosen provider's config folder as
  `CLAUDE_CONFIG_DIR`; Review and Verify use the providers selected on their own lines. Every Codex turn runs with its
  chosen provider's shadow home, else its `CODEX_HOME`, as `CODEX_HOME`. A step that continues an earlier session of the spec (an implement continuing its
  analysis) does so only when both ran on providers that share sessions.
- **The sandbox.** A Claude step may not write the settings, hooks, skills, agents, rules or plugins in any provider's
  Claude folder, nor anything in a Codex folder, nor read a Codex folder's `auth.json`
  ([What a step can reach](the-runner.md#what-a-step-can-reach)).

In this page "provider" means this login. It is not the `provider-limit` stop, and not the `provider/model` an OpenCode
model name starts with.

**Setting up a second Claude login on the serving host** is done by hand, once, in a terminal:

1. Make the directory: `mkdir ~/.claude-2`.
2. Link what the two logins share from `~/.claude`: `settings.json`, `CLAUDE.md`, `hooks`, `skills`, `agents`,
   `rules`, `plugins` and `projects`. For each, `ln -s ~/.claude/<name> ~/.claude-2/<name>`. Without `projects` a
   step cannot continue a session another login made, and without the rest it runs without the skills.
3. Log in: `CLAUDE_CONFIG_DIR=~/.claude-2 claude auth login`.
4. Add it on the Providers page, with the name to show and `~/.claude-2`.

**Setting up a second Codex login** is a folder of its own, with its own login, in one of two ways. With a `CODEX_HOME`
of its own and no shadow home the provider keeps its sessions apart. With a shadow home the provider shares its
`CODEX_HOME`'s sessions and settings and keeps its own login, so one provider can continue a session another started:

1. Make an empty folder, such as `~/.codex-personal`, and log in there: `CODEX_HOME=~/.codex-personal codex login`.
2. Add the provider on the Providers page with the shared folder as `CODEX_HOME` and the new folder as the
   shadow home. Save links everything in the `CODEX_HOME` except `auth.json` into the shadow home, and again before each
   Codex step, so an entry added since is linked. A shadow home that already has a `sessions` folder or a `config.toml`
   of its own is refused; start from an empty folder and log in there again.

A step on a provider that is not logged in ends with the tool's own error.

## Notifications

`notifyCommand` is an argv ARRAY, run with **no shell**, given one line of JSON on stdin (claude-usage's contract,
copied so one wrapper can serve both). It is spawn-and-forget, SIGTERM at 10 s and SIGKILL a second later, and absent
unless configured. `deploy/notify-slack.sh` is the wrapper we use: it reads the payload and posts one line to a Slack
incoming webhook, whose URL lives in `~/aide-dashboard/slack-webhook`, or in the file `AIDE_SLACK_WEBHOOK_FILE` names
(a secret — never in either repo).

The line reads, for example:

```text
aide · 81-queue-and-runner · analyze done · $2.1 · https://github.com/…/compare/main...aide/81-queue-and-runner
```

### Push notifications on a phone or laptop

The dashboard also sends a push notification to each device that turned them on, when a spec needs a person:

- a step **failed**, ran out of **time**, found its model **at capacity**, or was **cut off** (its process vanished, or the
  server restarted under it) — the job entered `failed`; a tap opens the Jobs tab with
  that spec's row unfolded and scrolled to, where its state and the buttons that act on it are. A stop on shared files names, by
  number, the specs it added to the analysis's record;
- a step finished and its merge into main **did not finish**, or its **tests went red** on the merge — a tap opens the
  Jobs tab with that spec's row unfolded and scrolled to;
- an **archive is held back** on unticked acceptance criteria — a tap opens the Jobs tab with that spec's criteria
  unfolded and scrolled to, where they are ticked;
- a **create ends without a spec**: it failed, or its own merge failed.

Nothing is sent for a step that finishes normally, an archive that merges, a job someone cancels, or a step waiting
on a usage limit. A create that is
still under way, including one whose merge is running, sends nothing until it is over.

A **scheduled job** notifies by its own choice, not by the rules above: when a run ends, the entry's `notify` says
whether to send:

- `never` — sends nothing.
- `failure` — sends when the run ended `failed`. An entry that names none is read as
  `failure`, so a job that already exists notifies when a run does not succeed.
- `always` — sends for every run, including one that succeeded.

A run someone cancels sends nothing whatever the choice, and neither
does a run whose entry has since been deleted or renamed. The choice is read when the run ends, so an edit made while it
runs applies to it. The title names the project and the job, the sentence says how the run ended, and a tap opens
that run's report on `/schedule/<project>/<name>`.

A failed create names the project and the title it was given, says why in the device's own language (cut at 500
characters), and a tap opens New spec at `/new?retry=<job id>` with project, title and description filled in. The same
moment writes a message at the top of the Specs list; see [the specs list](the-specs-list.md#a-failed-create).

**Turning it on.** Settings, the Notifications tab, the switch. Pressing it subscribes or unsubscribes this device, and it moves only once the answer is in. The device asks for its own permission first. The setting
belongs to that device alone. On an iPhone or iPad it works only in the installed app, from iOS 16.4; a browser with no
push support says so beside a switch that stays off, and so does a site the browser blocks. A device whose owner withdrew the permission is removed the next
time the Notifications tab is opened, and one whose push service reports it gone (404 or 410) is removed at the next
send.

**What is sent.**

- A title — with the project and the spec folder; for a failed create, its title.
- One sentence — in the language the device had chosen when it turned notifications on (it keeps that language until
  it is turned off and on again); for a failed create, its reason.
- The Jobs tab with the spec's row unfolded and scrolled to (or, for a held-back archive, its criteria) — which a tap
  opens; for a failed create, New spec filled in.

It leaves the machine as an encrypted message to the device's own push service (Google, Apple, Mozilla or
Microsoft) and is never in the clear there.

**What is kept.** Three files under `~/.aide/dashboard/`, neither in a repo:

- `push-subscriptions.json` — one entry per device.
- `push-key.json` — the server's own key pair, mode 0600, made the first time it is needed. If the key file is lost a
  new pair is made, and every device turns notifications on again.
- `failed-creates.json` — the creates that ended without a spec: project, title, description, reason; a dismissed one
  stays for the newest 50 so an old notification still opens the form.

The Slack `notifyCommand` above is separate and unchanged.

## The Jobs tab

The Jobs tab is the board's first page, at `/`. It keeps running and finished work in one place: one row for every
round of a spec, scheduled jobs, Close and Reopen jobs, the board's own deploys and execution groups.
The Jobs tab shows how many jobs are running or need the reader, as `Jobs (3)`, including zero, and the number
updates live. Only the newest job of each spec, branch or schedule counts, and it counts when:

- it is queued, running, merging or waiting on a usage limit;
- it failed, or it is a cancelled Merge or a cancelled step on a spec that is still open;
- it waits for an approach to be chosen;
- its archive is held back on unticked acceptance criteria;
- it ran a spec that is still open through Analyze or Implement and stopped short of Archive, so the next step
  waits for a press;
- its execution group is not completed and has a member that is still open, which counts once for the whole group.

A member of a group counts only through its group. On a phone the number stays beside the Jobs icon.

A standalone spec appears on Jobs when its first job is queued. A spec with only its creation record stays on
Specs, where Run starts its first job. Past work stays on Jobs even after the queue has forgotten its job records.
In the seconds after the board starts, before it has read every spec, Jobs shows every active spec; the ones with
no work leave once the specs are read.
Prepared group cards and their members remain on Jobs so the group can be started there.

The first view draws 100 cards. **Show more** adds the next 100 without reloading the page. Search and filters use
the entire history, including cards not yet loaded. A card opened by its address is always drawn.

A Merge job has its own Types entry and an icon showing two branches joining. Its title names the exact source branch,
such as `Merge to main · fix/example`. Cancel stops a queued Merge, or interrupts merge or testing and keeps the source branch;
after push begins Cancel is unavailable.

Every row starts with an icon for its kind: a spec, a Merge, a deploy, a scheduled job or an execution group.
Close and Reopen jobs use the spec icon. The icon stays grey whatever the row's state, and hovering it shows the kind's name.

When the board starts with nothing running, the first page a browser tab loads, if it is the Jobs tab with no row left
by its saved filter, replaces itself with the Specs list. Once the board has started in a tab, the Jobs tab shows,
empty or not, on a click, a link or a reload. [Installing it as an app](hosting.md#installing-it-as-an-app) has the
installed app's part.

The tab makes groups, not specs: **New group**, at the right-hand end of its search row, opens the New group dialog,
and a spec is made from the Specs list ([Making a spec from the page](#making-a-spec-from-the-page)).

With no rows, the search field, State filter and column headings stay visible, and the table has one row saying "Nothing
is running." Failed-create messages stay above the search row. The first job appears without a page reload.

A grouped spec appears inside its execution group's card instead of as a second ordinary Jobs row. The card shows
the group's creation date, its progress and the one action allowed by its current state. Its top line ends with a …
menu: Edit and Remove while the group is unfinished, each disabled while it is not allowed, and Remove alone once it is completed.
The card opens with its own ›, when a member's spec is opened from its address, or when a state is chosen in the State
dropdown; one shut by hand stays shut until the chosen state changes. Shut, it shows the group's name, and under
it the creation date, one pip per member labelled with its spec number without the project, in the group's order, and the group's state. While the current member runs, is queued or waits for an automatic usage-limit retry, its number is followed by the phase's first letter, such as `825 I` for Implement. Each pip has the colour
of its member's own state: done, running, failed, stopped or held back, or not started. Open, a third line holds the
action, and each member is drawn below as its own spec card. The State/Action place holds at most one button.
While the group waits for Archive, the card carries a message under its two lines, open or shut: that every spec is
implemented and Archive on the card merges them together, or which members are still running, or which members have
acceptance rows left to tick, each member a link to its spec page.
When a group is stopped, its card names the member that stopped, with a link to that spec, even while the group
is shut. The detailed reason stays on the spec. A stop with no member failure carries a general stopped message.
When the user presses Cancel on the group, the message says so instead of attributing the cancelled member job as the cause.
A group waiting for a provider's usage limit shows Waiting and keeps its phase checkboxes locked. AI and model choices
remain available. Choosing another provider resumes the same job and phases; choosing another model on the same provider
keeps that provider's reset time. Cancel ends automatic restart and unlocks the phase choices. The next Start follows
the choices for each member, including explicitly chosen reruns of completed work. Untouched members do not repeat
completed phases.
The same notice covers failed and cancelled member jobs, and a failed Archive merging even when the
group still reads Archiving. A recovered group without a current member uses its saved jobs to identify the member,
but only while that job is still the spec's current one.
Completed groups stay on Jobs with their archived specs, logs and pull-request marks available, until
Remove takes the card off. A stopped group whose specs are all archived reads as completed: Done, with Remove.

An ordinary spec has one Jobs row for each round. The first round starts on the day the spec was made, and every later
round starts when Reopen finished. Earlier rows stay when the spec is reopened, archived or closed. Each round has its
own fold and redraw key, so opening one round does not open another round of the same spec. Search treats every round as
its own row, so a search such as `aide:144` returns every retained round of that spec.

A spec's row is the Specs list's row, drawn by the same builder: the same columns and buttons shut. Opened here it
unfolds to the phase lines, the Depends on picker, steps, logs and acceptance criteria, where the Specs list's open row
shows the spec. A spec's title leads to `/specs/<project>/<spec>#spec-<project>/<spec>`: the Specs list with that row open
and scrolled to it. The folds lead to `/`, not `/specs`.

An opened phase follows the phase's current attempt, or the latest attempt that produced a log. It names the phase,
attempt and execution time. Each opened work step is an excerpt from that same attempt and uses the same log display as
the Logs tab. The entire phase-attempt log is a separate closed choice; it covers that phase attempt, not the spec's
whole history. The Logs tab keeps every attempt in the current work round, including retries within one job.

A create that ended without a spec has no row. It shows as the Specs list's message for it, above the table, with Try
again and Dismiss, until Dismiss is pressed on either page.

A job row shows one button at a time; any other action it has is in the card's menu at its top right. What a
scheduled job's, a deploy's and a Merge's row offers is one table the page and the server share
(`queue/job-rules/job-actions.ts`):

| Job           | Queued, running                                                    | Cancelled                                                                    | Failed                                                                       |
| ------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Scheduled job | Cancel, also while it waits on its usage limit                     | Start, with Remove in the menu                                               | Remove                                                                       |
| Deploy        | Cancel while queued or held back, nothing once its fetch has begun | Remove                                                                       | Remove                                                                       |
| Merge         | Cancel until its push begins                                       | Start, with Remove in the menu; Remove alone once its branch has left origin | Start, with Remove in the menu; Remove alone once its branch has left origin |

A failed scheduled job is run again with Run now on its project's Schedule tab, not from its row. Start on a cancelled
scheduled job queues the same job again, with the AI and model it had. Start on a failed or cancelled Merge
queues the same job again, with the branch as it is on origin then. Remove takes the row off Jobs and out of the
count of jobs needing the user; the job stays in the queue's history. Nothing leaves Jobs on its own: every Merge
attempt keeps its row until it is removed.

A failed scheduled run counts as waiting for the user until it is removed, a newer job for the same schedule entry
exists, or the entry is deleted. A failed create is a separate message and has its own Dismiss. The queue keeps the
newest 1000 jobs, and always each scheduled entry's latest one, which says whether the entry is due.

The board's own deploy is a job under the tracking key `deploy`, a step the server runs itself, so it takes no slot
(`takesSlot`, `queue/steps.ts`). The Deploy button on the board's own project queues it
(`POST /api/queue/projects/<project>/deploy`). Its row reads "<project>:Deploy", followed by the short sha its fetch
reached once it has one, and it has a row while it is queued,
held back or running, and once it has failed until a newer deploy of the project is queued. A second
deploy is refused while one is queued or running. During that time, the header Deploy mark and the Deploy tab’s
start button are disabled; they become available again when the job ends if deployment is still needed. It offers Cancel while queued or held back waiting for merges, until the restart is committed. Cancel ends only
the Deploy and its planned restart; Archive and Merge continue. Fetching and installing cannot be cancelled part-way. The open row lists five steps: fetch from origin, install, restart
the service, wait for the service to answer, and check that the newest commit runs. Under them it lists the commits the
deploy took in: from the one the previous done deploy reached, or for a project's first deploy the one the checkout
stood at before the fetch, to the one the fetch reached. Each shows its short sha, a link to the commit on GitHub when
origin is there, and its subject; "No new commits" when there were none. Its cost is a dash. A new Deploy joins the end of the ordinary waiting queue. Its Queued n/N button lets the user move it ahead of
waiting work and save that position. A merge already started finishes all its repositories before Deploy starts,
even if it started after Deploy was queued and even while it waits for its repository: Deploy restarts the server,
which would cut it short. The saved order decides only between Deploy and work not yet started, so the queue editor
does not let Deploy move up past a merge already started: that row says Deploy waits for it whatever the order
(`pinnedFor`, `src/queue/waiting/movement.ts`), and a save that tries is refused.
Once Deploy starts, new merges wait outside the repository lock until Deploy finishes, fails or is cancelled.
Detached analysis and implementation runs can continue.
Fetch and install share
the checkout lock. After a restart wait it fetches main again and reinstalls if the commit changed, before restarting.

A scheduled job's row (`src/render/pages/jobs-page/job-row.ts`) has the same columns and two-line shape. Its title leads
with the project: "<project>:<name>". Every job row's second line holds when the job last changed (made, started or finished, what the tab orders by) and
one pip per step, the step's first letter above it, coloured done, running, failed or not started. It is shut by default, and its › opens it to show Cancel and a line per
step its log has marked (Aide's preparing, the steps the model marks, Aide's commit of spec files or code and spec files, with Implement's tests), each with its state, its
time and a › that unfolds the step's part of the log. A job that failed or stopped says why in a line
under its state, ending with a Log link. A queued, running or merging job offers Cancel, asking first. Which scheduled jobs show is decided in
`src/render/pages/jobs-page/rows.ts`.

Running and merging rows come first. Then come the rows with a place in the queue, in the order the queue starts
them, as their Queued n/N reads, including a finished step waiting for its turn to merge. Then come the rows waiting for
you, and last the rest. Within each part except the queue, the most recent change comes first.

The tab has the Specs list's search box, a Types dropdown, a States dropdown and, in brackets beside them, the number of rows the table shows. The States dropdown lists All, Running,
Queued, Done, Waiting, Failed and Cancelled, and the Types dropdown lists All, Specs, Merge, Deploys,
Scheduled and Groups. All is the default in both filters and checks every option. None clears the selection and shows an empty list. Ticking several entries in one filter shows every row that matches any of
them; when both parts are narrowed, a row has to match both. Close and Reopen count as Specs. Done holds an archived or
closed spec, and any other job that ended done. Queued holds everything the shared queue holds: a job with a place in
it, whatever its row reads (one waiting for a usage limit to reset, or an Archive waiting for its criteria to be
checked), and a started group's member before its own job exists. Waiting holds a job in the `waiting` state, and a
spec that is still open and whose last job ended done with no next phase queued, such as one implemented and not yet
archived: it waits for a person to start its next phase.
Group members count under their own states. Each state entry counts the specs and jobs the rows the search lets through stand for, each by its own state:
a grouped spec counts under its own state, and a group adds nothing of its own. A chosen state shows a group's card,
with all its members, when at least one member has that state. The button shows when either part narrows the view.
An old address naming Archived, Closed or Not archived gets All. There is no Project dropdown: typing a project's
name, or `name:`, narrows the tab to it. The second heading reads "Title". The headings do not sort: the tab keeps the
order above. A view that hides every row says "Nothing on this tab matches this filter."

The tab remembers its search and filters in a cookie of its own, apart from the Specs list's. An address that
names any of `state`, `kind`, `sort`, `dir` or `q` is the whole view and becomes the memory; one that names none gets the view
last chosen.

The rows sit in `#jobrows` and redraw as the Specs list's do: the page script asks the page's own address with `?rows=1`
when the server says something moved, and every press posts and redraws in place. The code keeps the page's old name: the
folder `src/render/pages/jobs-page/`, the `jobs.*` words and the `aide_jobs_view_<port>` cookie.

## Live runs

A spec's row shows a live indicator (session id, liveness and cost so far) while a step runs against it.
The queue side works with nothing configured.

**The queue's own runner reports a run's phases.** When it spawns a step, it hands the child `AIDE_RUN_URL` pointing at
this server's own `POST /api/aide-run`, and the implement step's instructions call `aide-emit-run --phase red|green|verify` at each
TDD phase boundary, so a headless run's phases reach the row. A step started from a terminal or an AI session is queued
with `aide` (see Queueing from a terminal).

**`GET /api/aide-runs` is these runs in flight, as JSON.** No page renders it directly. Runs are kept in memory (LRU 512) and
mirrored to `~/.aide/dashboard/aide-runs.json` so restarts keep them.
`aide merge <project> <branch>` queues a Merge job for a branch that already exists on origin. Merge uses no AI slot. Its
row shows merge, tests, push and source-branch deletion. The branch merges as one commit, and its copy in the
board's own checkout is removed afterwards when it is exactly the tip that merged ([A merged branch is deleted](landing.md#a-merged-branch-is-deleted)).
Deploy remains a separate press after Merge has finished.

