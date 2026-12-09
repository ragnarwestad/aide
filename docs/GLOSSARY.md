# Glossary

## Table of contents

- [The spec](#the-spec)
- [The board](#the-board)
- [When something does not go on](#when-something-does-not-go-on)

---

The words Aide's documentation, rules and skills use, one meaning each.
Each entry says what the word is and links the page that has the rest.

## The spec

- **Spec** — one piece of work: a folder of four files in the project's
  specs root, `NN-slug/`, and the records the runner writes beside them,
  such as `4-status.json` and `test-run.json`.
  [Spec structure](../core/rules/spec-structure.md).
  Other tools use the word for something larger: the
  [AI Coding Dictionary](https://www.aicodingdictionary.com/?term=spec)
  calls a spec a piece of work over several sessions, made of
  [tickets](https://www.aicodingdictionary.com/?term=ticket) that each fit
  one session. An Aide spec is closer to their ticket; Aide has no word for
  the larger piece, which is a chain of specs joined by Depends on.
- **Description** — `1-description.md`: the problem as the author gave it,
  with optional acceptance criteria and an optional `## Out of scope`
  section. Never rewritten by a step.
- **Acceptance criterion** (`AC-n`) — one requirement in the description,
  one sentence in an EARS pattern. The user ticks its row in `4-status.md`,
  marks it Not verified when it can only be checked later, or Failed when
  it does not hold; no AI step ever does. A spec created with acceptance ticking not required has every
  row marked Not verified by the runner instead, so its archive is not held
  back and the rows wait in the Not verified filter.
- **EARS** — the five sentence patterns a criterion is written in (always,
  WHEN, WHILE, IF … THEN, WHERE), condition first.
- **Criteria checks** — how strictly the analysis holds the criteria to
  account: `off`, `warn` or `stop`, chosen when the spec is created.
- **Plan review** — the last part of an analysis: three reviewers attack
  the plan, and it is revised before any test is written.
- **Code review** — the check after an implement, before its tests run:
  a new session reads the description and the branch's changes and lists
  defects, a third session may drop the false ones, and the implement
  session fixes the rest in one more turn. Not the plan review.
  [Implement](AGENTS_AND_LOOPS.md#implement).
- **Short analysis** — the analysis a small spec gets: the files to change
  and where the tests sit, with no plan and no plan review. The runner
  states the limits in the analyze prompt (set in
  `core/scripts/lib/run-spec/setup/arguments.sh`) and fails a short analysis
  over any of them. [Spec files](../core/scripts/lib/steps/aide-analyze/references/spec-files.md).
- **Sent back** — a spec whose short analysis turned out too small: either
  its implement found it so, or its analyze wrote a short analysis over a
  limit. The step stops, the description keeps a `Sent back to a full
  analysis:` line, and the board queues Analyze (with a full analysis) and the
  steps after it. It is queued at most once per spec.
  [The sent-back check](../dashboard/docs/the-runner.md).
- **Phase** — one of the four steps a spec passes through: create,
  analyze, implement, archive. Two other things in the code are also
  called phases: a section of `4-status.md` (Phase, Checklist,
  Acceptance), and the TDD phases red, green and verify.
- **State** — where a spec stands, in the past tense: created, analyzed,
  implemented, archived, closed. Read from `4-status.md` and the
  `4-status.json` the runner writes beside it.
  [How a spec moves between phases](../dashboard/docs/spec-transitions.md).
- **Round** — another analysis or implementation on a spec that is held
  back on its criteria, or reopened with its files kept, without starting
  over. [A spec's lifecycle](../dashboard/docs/spec-lifecycle.md#another-round-on-the-same-spec).
  A test board's run of fixture specs and a replay are also called rounds.
- **Reopen** — take an archived or closed spec back into the active list,
  keeping its files or resetting the analysis, the plan and the status.
- **Close** — end a spec that will not work: its reason is stamped, the
  folder moves to `archive/`, and its code branch is deleted unmerged.
- **Depends on** — a Tracking info line naming specs this one waits for:
  its analyze, implement and archive wait until they have merged.
- **Approach choice** — a spec created with `Let me choose the approach:
  yes` waits before implement until the person picks one of the
  approaches its analysis offers.
  [Held-back jobs](../dashboard/docs/job-states.md).

## The board

- **Board** — the dashboard: the web pages that queue, run and show the
  steps. [The dashboard](../dashboard/README.md).
- **Job** — one run of one or more steps for one spec, a scheduled task,
  a Deploy or a Merge of a branch, with its own state: queued, running, done, waiting, failed
  or cancelled.
  [A job's states](../dashboard/docs/job-states.md).
- **Step** — anything a job runs: the four phases, and explore,
  schedule, reopen, close, deploy and land (a Merge job's one step).
- **Attempt** — one run of a phase. A phase run again, after a failure
  or in another round, has several.
- **Slot** — one place in the number of jobs the board runs at once.
  Most steps take one; a job that finds none free waits, held back.
- **Skill step** — a numbered section of the skill a step runs,
  `Step N of X`, marked in the step's log. The code calls these step marks.
- **Runner** — `aide-run-spec`, the script that runs one step: checks out
  a worktree, starts the AI tool, records what happened.
  [The runner](../dashboard/docs/the-runner.md).
- **Worktree** — the throwaway checkout a step works in, on the spec's own
  branch `aide/<folder>`.
- **Worktree links** — the gitignored folders, such as `node_modules` or
  `.venv`, linked into a worktree from the main checkout; named by
  `worktreeLinks:` in the project's manifest.
- **Merge** — merging a step's branch into the default branch, after
  the step itself. A step is not finished until it has merged, except
  implement, which merges nothing: its code waits on its branch for
  archive. An archive's merge runs the project's tests on the merge first.
  The code calls a merge a landing. A **Merge job** (`aide merge`) tests
  and merges a branch that no spec made, with no AI step.
  [Merge](../dashboard/docs/landing.md).
- **Merge spec files into main** — the last step of Create, Analyze, Reopen and Close.
  Only the spec files reach the default branch, and no tests run. Archive instead says
  **Test and merge code and spec files into main**, since it also merges the project changes and runs the project's
  tests on the merge first.
- **Execution group** — specs of one project run one after another on one
  shared branch, `aide/group-<first member>`, and merged by one Archive; made
  with New group on the Jobs tab.
  [Execution group records](../dashboard/docs/running-specs.md#execution-group-records).
- **Member** — one spec in an execution group. Members run in the group's
  order, each dependency before the spec that depends on it. Not the
  specs list's `SpecGroup`, which is one spec's row with its jobs, nor a
  process group, which is the operating system's.
- **Test server** — a running copy of the project built from a spec's
  branch, offered between implement and archive.
  [Test server](../dashboard/docs/test-server.md).
- **Try a branch** — the project setting that says how a spec's branch is
  tried before it merges: not at all, a test server from the project's
  preview command, or a Cloudflare Pages preview.
  [Adding a project](../dashboard/docs/projects.md).
- **Test board** — a second board started from fixture specs, with a
  scripted stand-in model, to try the board's own changes before Merge.
- **Deploy** — installing the board's own project from what has reached
  its default branch (`AIDE_INSTALL_CMD`) and restarting the board;
  pressed by hand. Another project's install command runs by itself when
  its code merges.
- **Schedule** — a task the board runs at set times. A run may leave
  **proposed specs**, which the board creates.
  [A run's proposed specs](../dashboard/docs/running-specs.md).
- **Specs root** — the folder holding a project's specs; `AIDE_SPECS_PATH`
  points Aide's own at `aide-specs/aide/`. The project's own repository is
  its code root.
- **Manifest** — `.aide/project.yaml`, the project's settings committed
  with its code. A project that tracks none has them in the board's own
  `settings.yaml`. [Adding a project](../dashboard/docs/projects.md).
- **Code merge** — how a spec's code reaches the default branch: merged
  directly, or through a pull request (`codeLanding: merge` or `pr`).
- **Provider** — one AI login the board runs steps with: a tool, such as
  Claude Code or Codex, and its login folders. A Codex provider can have
  a shadow home, its own login that shares sessions with the main one.
- **Serving host** — the machine the board runs on, where its steps run.

## When something does not go on

Two words are used for two different things each, and the context says
which:

- **Held back** — (1) a **job** held back: still queued, for a reason
  its row names, such as a dependency not merged yet, another job on the
  same spec, a usage limit, no free slot, a merge ahead of it, or an
  approach not chosen yet; nothing failed. (2) an **archive** held back: the spec's acceptance criteria are
  not all ticked, so archive declines until they are.
- **Stopped** — a **step** that ended without finishing, for a reason it
  names: `timeout`, `tests-red`, `no-progress`, `scope-violation`, and
  others. Its job is `failed`, or `waiting` on a usage limit.
- **Conflict** — the spec's branch does not merge cleanly with the
  default branch; archive resolves it.
