# AGENTS.md - Aide

Aide is a configuration and tooling repo for AI-assisted development.
It is NOT an application in itself.

This file is the rules for working on this repo, read by every AI tool
(`CLAUDE.md` imports it). It is not `core/AGENTS.md`, which is generated
and installed into other projects.

**Rules for one part of the code live in their own files.** Claude Code
loads each one when a file it names is read; any other tool reads the one
for the code it changes before changing it:

- `.claude/rules/writing-docs.md` — the development documentation: the
  READMEs, `docs/`, `dashboard/docs/` and these rule files.
- `dashboard/AGENTS.md` — everything under `dashboard/`, and the runner,
  `core/scripts/aide-run-spec`, which it drives.

---

## Four ways to break the live board

The board on the serving host runs the specs of every project while you
work. These four mistakes break the board, or the work that it runs:

1. **Killing a process by name or pattern.** Never use `pkill`,
   `killall`, or `kill` on a PID that you found by matching a name or a
   path. The serving host also runs the board, the steps that it starts
   and other sessions, and the pattern matches them too. Kill only a PID
   that you started. Signal a process group as
   `dashboard/.claude/rules/process-groups.md` says.
2. **Changing the board's own data by hand.** `~/.aide/dashboard/` holds
   the queue, the worktrees of the steps and the project checkouts. Read
   it, but do not edit or delete anything in it. Change it through the
   board or the `aide` command.
3. **Going past Merge.** A session never merges into `main` and never
   pushes `main`. It pushes its working branch and runs
   `aide merge aide <branch>`, as `core/rules/git.md` says. The only
   exception is in `dashboard/AGENTS.md`, "When a session's own change has
   taken the board down".
4. **Restarting the board by hand.** Deploy on the board installs the
   board and restarts it. A restart without Deploy goes through launchd
   (`launchctl kickstart -k`). A process that you start by hand with
   `bun run` is not the service.

---

## Every place a change has to reach

A change can work where it was tested and still be missing in another
place that needs it. Before you report a change as done, go through this list,
and say in the report which entries applied:

- **Bash and TypeScript.** `core/scripts/aide-run-spec` and the dashboard
  make some decisions twice. `dashboard/docs/bash-typescript-decisions.md`
  lists them. Change both sides.
- **What a step writes and what reads it.** The runner and the board read
  some lines that a step writes, for example the `**Findings:**` line of
  the plan review. A change to such a line changes its reader too.
- **The five AI tools.** A change to what Aide installs needs a decision
  for each tool in `core/implementations/`, also when the decision is
  "not supported". A change in `core/rules/` rebuilds `core/AGENTS.md`
  with `core/scripts/build-agents-md.sh`.
- **The languages.** A new text on the board is written in all five
  languages: the files in `dashboard/src/i18n/`, and the entry in
  `dashboard/src/messages/catalog.ts` for a board message.
- **The documentation.** The page in "Reading the documentation" below
  that describes the changed behaviour.

This list is for the person or the session that makes the change. A
review compares the change with what the spec or the request asks for. An
entry on this list is not a reason to make a change larger.

---

## Important: Two roles — keep them apart

**Role 1 — Development environment:** This repo is worked on with Claude
Code, and the board's steps on it run on Claude Code or Codex. The Claude
Code config for this repo lives in `.claude/`.

**Role 2 — Product:** `core/implementations/` contains source code we build
and install into other projects. There are implementations
for Claude Code, Codex, OpenCode, Antigravity and Copilot.

**Implementation priority:**
1. **Claude Code** — most important
2. **Codex** — second
3. **OpenCode** — third. It brings no model of its own: every model is a
   provider's, named `provider/model`, and none is reachable until a
   provider is logged in or set up in its config. Its implementation is thin because it scans
   `~/.agents/skills` and `~/.claude/skills` for skills itself.
4. **Antigravity** — fourth. Google's `agy`, for the Gemini models, signed
   in with one Google account per machine. Its implementation is thin: it
   reads `~/.agents/skills` itself, and gets Aide's rules split into files
   under 24,000 bytes, its limit per rule file.
5. **Copilot** — fifth.

---

## Commands

Two toolchains, and each has its own gate. Neither is guessed: `core/`
is pytest, run from the repo root, and `dashboard/` is bun + TypeScript (see
"Two toolchains, deliberately separate" below).

```bash
.venv/bin/pytest                    # core's gate, run from the root — the scripts,
                                    # the templates, the rules, the skills, the installers
cd dashboard && make test           # the dashboard's gate: tsc --noEmit, then bun test
cd dashboard && bun test test/queue/schedule-store.test.ts   # one suite
npx markdownlint-cli2 '**/*.md'     # markdown, from the repo ROOT (the config lives there)
scripts/check-bash                  # shellcheck over every bash script git tracks — run it when a bash script changed
scripts/check-agents                # agnix over skills, rules, CLAUDE.md, agents and hooks — run it when one of those changed
scripts/check-docs                  # the tests that read the documentation, about ten seconds — run it when a page changed
```

**`bun test` transpiles; it does not type-check.** A green `bun test` says
nothing about types, and `make test` exists to stop that being mistaken for
a green build — it runs `bunx tsc --noEmit` first and fails there. Report
the dashboard as green only once `make test` is, since `bun test` alone
says nothing about types.

`scripts/check-bash` needs shellcheck (`brew install shellcheck`); CI (on a
pull request only) runs the same script, so a bash change that passes it
locally passes there.

Interactive sessions run only the test files covering the change, plus
relevant type, lint or documentation checks. Do not run the full suites
before commit or push: push the working branch and use `aide merge aide <branch>`
when asked to put the change on main. The board tests the merged result and
updates main. See `core/rules/git.md` and `core/rules/testing.md` for the
shared Merge instructions.

The dashboard on the serving host runs as a launchd job
(`com.aide-dashboard.serve`), and code reaching `main` changes nothing
there until it is installed: that is what `dashboard/deploy/install-after-merge.sh`
does (`AIDE_INSTALL_CMD`), and Deploy on the board runs it, then restarts. An
`archive` merge in Aide installs nothing, so the runner and the served page
change together.

---

## Reading the documentation

**Grep the long pages; do not read one whole.** `docs/AI_NEWS_LOG.md` runs to several hundred lines and
the dashboard's docs pages to 550; they are written to be searched. Where to look:

| Question                                                  | Page                                          | Who it's for      |
| --------------------------------------------------------- | --------------------------------------------- | ----------------- |
| What the dashboard is, its URLs, live runs                | `dashboard/README.md`                         | Both              |
| How the queue runs specs, and what it tells you           | `dashboard/docs/running-specs.md`             | Both              |
| What a run does to the repositories and its checkouts     | `dashboard/docs/the-runner.md`                | Changing the code |
| What a row on the specs list says, the spec page          | `dashboard/docs/the-specs-list.md`            | Changing the code |
| How dashboard pages change in place                       | `dashboard/docs/page-changes.md`              | Changing the code |
| Adding a project, whether a run can start there           | `dashboard/docs/projects.md`                  | Both              |
| A job's states and every transition between them          | `dashboard/docs/job-states.md`                | Changing the code |
| Writing a spec, the four phases, what stops one           | `dashboard/docs/spec-lifecycle.md`            | Using the board   |
| How each move between phases is decided and recorded      | `dashboard/docs/spec-transitions.md`          | Changing the code |
| How a step's branch is merged, conflicts, unmerged work   | `dashboard/docs/landing.md`                   | Changing the code |
| The TLA+ model of the merge lock, and running it          | `dashboard/docs/merge-lock-model.md`          | Changing the code |
| The one rule every error the board shows follows          | `dashboard/docs/error-sentences.md`           | Changing the code |
| Tokens, components and the CSS class vocabulary           | `dashboard/docs/design-system.md`             | Changing the code |
| Every HTTP route: method, read or action, what it takes   | `dashboard/docs/http-routes.md`               | Changing the code |
| The decisions made twice, in bash and TypeScript          | `dashboard/docs/bash-typescript-decisions.md` | Changing the code |
| The dashboard's own tests, and running it from a checkout | `dashboard/docs/developing.md`                | Changing the code |
| Serving it, HTTPS, moving it to another host              | `dashboard/docs/hosting.md`                   | Running the board |
| Reaching the board from a phone or another computer       | `dashboard/docs/tailscale.md`                 | Running the board |
| The test server a held-back spec offers                   | `dashboard/docs/test-server.md`               | Using the board   |
| When the tests run in a spec, and what red means          | `dashboard/docs/tests-in-a-spec.md`           | Both              |
| Installation layout, what goes where, the gotchas         | This file, "What gets installed where"        | Changing the code |
| What a word means: phase, step, merge, round, held back   | `docs/GLOSSARY.md`                            | Both              |
| Ideas being considered for Aide, and where they stand     | `docs/ROADMAP.md`                             | Both              |
| How Aide uses agents, subagents and loops in each step    | `docs/AGENTS_AND_LOOPS.md`                    | Both              |
| How Aide compares with spec tools and agent runners       | `docs/COMPARISON.md`                          | Both              |
| The apps for running coding agents beside the board       | `docs/AGENT_APPS.md`                          | Both              |
| Replaying archived specs to choose a step's model         | `docs/REPLAY.md`                              | Changing the code |
| Sources on writing specs for AI agents, to be analysed    | `docs/SPEC_WRITING_SOURCES.md`                | Changing the code |
| Every key in `.aide/config` and `.aide/project.yaml`      | `docs/CONFIGURATION.md`                       | Both              |
| What each AI tool supports, verified                      | `docs/AI_SUPPORT_MATRIX.md`                   | Changing the code |
| How to write a skill                                      | `docs/SKILL_GUIDE.md`                         | Changing the code |
| Installing Aide on a machine, checking the install        | `docs/INSTALLATION.md`                        | Both              |
| What changed in the AI tools Aide installs for            | `docs/AI_NEWS_LOG.md`                         | Both              |

---

## Important rules

**A `git push` waits while an archive merges on the board.** A hook in
`.claude/settings.json` (and `dashboard/.claude/settings.json`) runs
`scripts/guard-push` before every Bash call, and blocks a push to a repo
while the board merges a project whose code or specs repo has the same
origin, or when the queue or those origins cannot be read. A merge in
another project does not block it, and nor does a push of a branch other
than the default one: each push in the command is read on its own, and
one naming no branch is read as where git itself would push it. Off the
machine that serves the board it reads the queue over ssh from
`AIDE_BOARD_HOST`, set under `"env"` in that folder's
`.claude/settings.local.json`.

**A fix to Aide's own machinery is proposed for a session, not as a
spec.** The runner and helper scripts (`core/scripts/`), the board
(`dashboard/`), the step instructions and the scheduled prompts
(`docs/prompts/`) run every spec: a spec that changes them runs on the
code it changes, and two of them land in the same code and break each
other. A session makes the change in a worktree of its own and sends it
through Merge. The rule governs what is proposed: a spec on this
machinery that already exists is the user's choice, and its steps run
as for any other spec.

**A spec's steps run only on the board, not as skills.** The instructions
for create, analyze, implement, archive, close and reopen live in
`core/scripts/lib/steps/` and are read by the runner; a person starts a step
from the board or with `aide <step>`. `core/scripts/` holds the helper
scripts (`aide-*`) the steps and the runner call.

**A change to what a step writes is measured before its Merge.**
`docs/REPLAY.md`, "When a change is measured", says which change and with
which tool.

The sections below hold the installation overview, the layout gotchas and
how to add new functionality. The `/ai-tools-reference` skill holds
the verified config reference for Claude Code, Codex and Copilot (not OpenCode); `/ai-tools-upgrade` holds the
daily-upgrade setup for a machine.

See `docs/ROADMAP.md` for the ideas being considered for Aide, and
"Decisions that shape the repo" below for the decisions that shape it.

---

## Repo layout

**Two parts side by side: `core/` is the method, `dashboard/` the board.**
`core/` holds the skills, rules, templates and scripts, the installers in
`core/implementations/` and their pytest suite in `core/tests/`; its
skills and rules work without the dashboard, a spec's steps do not.
`dashboard/` uses `core/`, never the other way round. The runner,
`core/scripts/aide-run-spec`, is the board's engine but stays in
`core/scripts/` with the scripts it calls, since it is installed beside
them in `~/.local/bin/`.

**`dashboard/` came in with `git subtree add`, and its history is only
reachable through `git blame`.** `git log --follow -- dashboard/<file>`
and plain `git log -- dashboard/<file>` stop at the import commit and
show nothing older — that is how subtree boundaries work, not a sign the
move went wrong. `git blame dashboard/src/discover.ts` does attribute
every line to its original pre-merge commit and author. The
standalone `aide-dashboard` repo is kept as a fallback but no longer
carries a manifest, so it is not a project in its own right anymore.

**Two toolchains, deliberately separate.** `core/` is pytest, run from
the repo root (`pytest.ini`, no lockfile); `dashboard/` is bun + TypeScript
(`dashboard/bun.lock`). Aide's test command is its `AIDE_TEST_CMD`, which
runs both suites and the browser tests. Lint/build detection reads the
ROOT only — a `package.json` at the root would silently redirect it, which
`core/tests/specs/unit/core/validation/dashboard/test_dashboard_merge.py` guards
against. Run the dashboard's own suite from inside `dashboard/` with `make test`:
it type-checks first, then spreads the test files over one bun process per
core (`dashboard/scripts/run-tests.sh`). A bare `bun test` runs them in one
process and takes several times as long.

**The queue/worktree/merge/archive internals live under `dashboard/`,**
not here — that content only matters to a session actually working in
`dashboard/`. `dashboard/AGENTS.md` holds what every such session needs,
and `dashboard/.claude/rules/` holds the rules for one part of the code
(the merge, archive and close; signalling a process group; the design
rules). Both also document `core/scripts/aide-run-spec`, so a change to
the runner reads them too.

**`specs/` is gitignored, and `specs/README.md` alone is force-tracked.**
A project's specs are its own, not this repo's; `AIDE_SPECS_PATH` points
Aide's own at `aide-specs/aide/`.

## What gets installed where

Everything is installed **globally** — not per project. `./install-all.sh`
(repo root) reads `core/scripts/lib/ai-tools/tools.txt` and runs the matching
`core/implementations/<ai>/install.sh`. Each installer calls the common steps
in `core/scripts/_install-steps.sh`, then runs its own AI-specific setup.
The list also drives preflight, version stamping and upgrades. `aide-emit-run`
and `aide-run-spec` are opt-in and inert until something invokes them.

- **Individual uninstallers never remove the shared scripts**, nor the
  skills in `~/.agents/skills/` — other tools and the cron job depend on
  them. Skill manifests record exactly what each install wrote; uninstall
  removes only those names. Only `uninstall-all.sh` removes the shared scripts
  and the skills under `~/.agents/skills/`, and only when every tool's own
  uninstaller removed it: a no exits with `AIDE_UNINSTALL_DECLINED`
  (`core/scripts/_uninstall-confirm.sh`), and a kept or failed tool keeps them.
- **The PATH block in `~/.zshenv` and `~/.bashrc`** (`install_shell_path`
  in `core/scripts/_install-bin.sh`) follows the same contract, and exists
  because `ssh host 'command'` is a non-interactive shell that reads
  neither `.zprofile`, `.zshrc` nor `.bash_profile`. It carries STABLE
  directories only, and is PREPENDED to `~/.bashrc` — most templates
  return early for a non-interactive shell — while appended to `~/.zshenv`.

## Decisions that shape the repo

- **`core/` is the product.** Skills, rules, scripts and templates live
  there once; `core/implementations/` holds only thin install scripts. No
  per-tool adapters: hand-maintained adapters were the main maintenance
  cost, which is why Gemini and the per-tool extras were dropped.
- **Four tools through shared standards.** Claude Code reads the skills in
  `~/.claude/skills/`; Copilot and Codex read them in `~/.agents/skills/`,
  and OpenCode scans both. Copilot, Codex and OpenCode read the generated
  `core/AGENTS.md`, installed as `~/.copilot/copilot-instructions.md`,
  `~/.codex/AGENTS.md` and `~/.config/opencode/AGENTS.md`.
- **`core/AGENTS.md` is generated** by `core/scripts/build-agents-md.sh`
  from `core/agents-intro.md` and `core/rules/`; never edit it by hand.
- **Skill frontmatter is additive only.** Beyond the Agent Skills spec's
  fields, only Claude Code extras whose absence costs a nicety (`effort`,
  `argument-hint`), enforced by an allowlist test. A field that changes
  behaviour in one tool and is ignored by the others is not allowed.
- **claude-usage is consumed, never modified.** `~/develop/claude-usage` is
  a clean clone of someone else's tool; the dashboard keeps its own
  receivers rather than patching it, and makes no request to its HTTP API.
- **The original customer workspace is reference only.** A frozen copy
  exists locally; nothing is developed there.

## Code health

Divide and conquer, everywhere: a file does one thing and stays short, a
folder holds a handful of files about one subject, and a part that grows
becomes a folder of its own. These rules hold for the whole repository —
TypeScript, bash, Python and CSS alike; Markdown is left out of the limits,
since a page is as long as what it says.

1. **A source file stays at or under 500 lines, a test file at or under
   800.**
2. **A folder holds at most 15 source or test files directly inside it.**
   One that would go past 15 is split into subfolders named for what their
   files are about — `test/e2e/specs-list/`, `test/serve/schedule/`.
3. **A module split across several files is a folder named after the
   module** — never a file sitting beside a folder of the same name.
4. **A test lives under the path that matches what it tests**: the test
   for `dashboard/src/queue/store/index.ts` under `dashboard/test/queue/`,
   the tests for `core/scripts/lib/run-spec/` under
   `core/tests/specs/unit/core/scripts/run_spec/`. A small, tightly-coupled file
   may keep its test beside it, as the dashboard's message catalogues do.
5. **Where a language or framework has an established pattern, it is
   followed, and it wins over the rules above where they meet:**
   - TypeScript: a module in several files is a folder with an `index.ts`
     that says what it exports.
   - Python and pytest: packages carry `__init__.py`, test files are named
     `test_*.py`, shared fixtures live in `conftest.py`, and folder names
     use underscores (`run_spec`, not `run-spec`).
   - Bash and Unix: the commands a user runs sit flat in one folder that is
     installed onto PATH, and what they source sits in `lib/`. That is why
     `core/scripts/` holds every `aide-*` command in one folder, past 15.
   - CSS: the stylesheets load in a fixed order, and the order is part of
     what they mean; a split keeps it (`dashboard/src/render/ui/css/index.ts`).

A file or folder already over its limit is held at what it has until it is
split, so it can only shrink, and a new one cannot cross the limit. A part
nearing a limit is split by responsibility, not by size: pull out the part
that has its own name, not an arbitrary half.

- `core/tests/specs/unit/core/validation/test_code_health.py` checks everything
  outside `dashboard/`, with what it holds in `OVER_LINE_LIMIT` and
  `OVER_FOLDER_LIMIT`.
- `dashboard/test/design/code-health-limits.test.ts` checks `dashboard/`,
  with its own held files and the message catalogues it exempts by name.
  `dashboard/AGENTS.md`, "Code health", has what is particular to the
  dashboard.

**Inside a file, three more checks, for source and test files alike:**

- **Function length: at most 60 lines,** header to last line. Past a
  screenful a function nearly always does more than one job.
- **Nesting depth: at most 4 control blocks** (`if`, `for`, `while`,
  `try`, `with`, `case`/`switch`, `match`) inside one function; `elif`,
  `else` and `catch` sit at their `if`'s or `try`'s level. A fifth level
  means a reader holds five conditions at once, and an early return or a
  helper always brings it back.
- **Repeated block: no 8 consecutive lines repeated,** in the same file or
  another of the same language. Below 8, repeats are mostly idiom
  (imports, argument parsing, guard lines); at 8 what repeats is a copied
  block. Blank lines, comments and lines that only close a block do not
  count.

A function or file already over a threshold is held in a `held.json` at
the level measured, and fails only when it gets worse; better or equal
passes, so lower or remove its entry when you improve it. The dashboard's
check also fails on an entry above what is measured, since the code could
grow back to it unseen. A repeated
block counts in every file it appears in, so a new copy fails both the
file it came from and the one it went to: move it into one shared
helper. Anything over a threshold with no entry fails.

A decision two callers make from the same input, such as a default tab
read from `?tab=`, is made in one function both call. Two copies of it
drift apart as soon as one is changed, and nothing fails.

- `core/tests/specs/unit/core/validation/code_health/` checks Python and
  bash: everything outside `dashboard/` and the bash scripts inside it.
- `dashboard/test/design/complexity/` checks the dashboard's TypeScript,
  under `src/` and `test/`. A `describe(` callback only groups tests, so
  its own length is not measured.

## Adding new functionality

Adding a skill, updating a shared rule, or changing the spec structure
is covered by the `aide-repo-maintenance` skill — invoke it when you
need it.
