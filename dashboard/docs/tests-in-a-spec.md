# Tests in a spec

## Table of contents

- [When the tests run](#when-the-tests-run)
- [Which tests run](#which-tests-run)
- [What the AI is told about tests](#what-the-ai-is-told-about-tests)
- [What you see on the board](#what-you-see-on-the-board)
- [Looking at the pages](#looking-at-the-pages)
- [Aide's own suite](#aides-own-suite)

---

When a project's tests run while a spec goes through the board, who runs them, and what happens when they are red.
The same holds for every project the board runs; the last section is about Aide's own suite.


## When the tests run

A phase has two parts: the AI, which does the work, and Aide itself, which starts the AI and checks what it left.
Both can run the tests.

| Phase           | The AI                                                                                   | Aide itself                                                                                                                                                | When it is red                                                                                                                                                                                              |
| --------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| create, analyze | none                                                                                     | none                                                                                                                                                       | —                                                                                                                                                                                                           |
| implement       | the test files it wrote and the ones covering the files it changed; never the full suite | the configured changed-code tests after the AI is done; without a selector, the full suite                                                                 | the failing tests go back to the same AI, which fixes them, and Aide runs the suite again: at most two such rounds, within the step's time limit. Still red: the step fails, and Implement is offered again |
| archive         | only the tests covering files it touched while resolving a merge conflict                | the changed-code tests once, in the merge, on exactly what the default branch is about to become — not when implement's green run covers exactly that code | a confirmed regression against green main gets up to two AI repairs on the source branch; every repair is rebuilt against current main and tested again. Other failures stop the job                        |
| close, reopen   | none                                                                                     | none                                                                                                                                                       | —                                                                                                                                                                                                           |

The step's time limit counts the AI's turns, not these runs: each run has a limit of its own, an hour unless
`AIDE_TEST_RUN_LIMIT_SEC` says otherwise. A run still going at that limit is stopped, and the step ends there with the
work so far committed. The merge is described in full in [Branches and merging](landing.md).

---

## Which tests run

Implement, Merge and Archive use `AIDE_TEST_CHANGED_CMD` when configured, with the default branch as its last
argument; Merge and Archive run it on the merged result before updating the default branch. The command must fall
back to the full suite for changes it cannot classify safely. Without it, every step uses `AIDE_TEST_CMD`. A
Markdown-only change runs `scripts/check-docs` when present. In Aide's own project, a scheduled nightly run of the
whole suite on main (`docs/prompts/run-full-test-suite.md`) catches what a selection misses.
Aide's selector runs dashboard tests and Python cross-language checks for dashboard-only changes; core or unknown
changes keep the full suite. Only a full run may tick the spec's "Run the full test suite" row.

A repeated Implement after a merge test failure keeps the full suite so it covers the previously failed tests.

Merge and Archive repair only named failures confirmed to be introduced by the merge when main alone passes. The
repair session uses the job's Implement model and provider, or their current defaults for a standalone Merge. It
receives the tested commit and complete output, and the runner checks the failed files independently using
`AIDE_TEST_FILES_CMD`. Missing file commands, timeouts, provider failures, unknown failures and red main stop the
merge. At most two repairs are saved to the source branch, without force, followed by a fresh merge and test run.
Cancel ends the repair too. Repair transcripts are kept beside the job's stream as `.repair.jsonl` files.

Every test run the board starts is told how many workers it may use, as `AIDE_TEST_WORKERS`: the host's cores
divided by the live test recorders at that moment, rounded down and at least one. Implement, Merge and Archive use
`aide-record-test-run` to register their tests beside the board's queue mirror and take their share as the tests
start. AI turns and lock waits do not count. Finished recorders are removed, and dead processes are ignored.
Already running test processes keep their original worker count.
Aide's own suites keep to it: pytest starts that many workers, and the dashboard's `scripts/run-tests.sh` that many
test processes. A project's own test command may read `AIDE_TEST_WORKERS` to do the same. Run outside the board,
with nothing set, pytest starts one worker per core and `run-tests.sh` leaves two cores free.

The test run of a Merge or Archive starts under `nice -n 10`. It shares the machine with the board, so the pages are
answered before the tests get the time that is left.

A project without `AIDE_TEST_CMD` has nothing to run, and passes. Its page says there is no test command.

---

## What the AI is told about tests

The rules the AI follows are in `core/rules/testing.md`, installed for every AI tool Aide supports and read in every
project. In short:

- Every change ships with its test, and a bug fix with a test for that bug; the fix is reverted once to see that
  exactly that test goes red.
- A test proves a rule, not the rendering: one place per rule, no layout test in unit or browser tests, no test that pins the wording of a text, one language for a translated word.
- A change that replaces behaviour deletes the tests for what it replaced.
- A red full run is fixed file by file, running only the file at hand, and the full suite runs again once, when
  every file is green. A test that fails in the full run and passes on its own is the machine's load, not a fault.
- In implement the AI runs the tests it wrote and the tests covering its change, never the whole suite. The runner
  runs the project's tests once on the result, and only a green full run ticks the spec's "Run the full test suite"
  row.

The implement step adds its own: at least one test per acceptance criterion, with the criterion's AC-id in the test's
name, and none for a criterion an existing test already proves — that test gets the id in its name instead.

---

## What you see on the board

- **While the tests run:** when Aide runs them, after implement and in the merge, the step's Log shows how far
  they have come as it happens, each line starting `tests:`:
  - the command that started
  - pytest's percentage every tenth, and its summary
  - each worker of a spread suite as it ends, and the total

  The whole output is kept beside the step's run log as `<job id>.<step>.tests.log`. A run the AI makes itself
  shows in the Log only when it has ended.
- **Implement red:** the step has failed, and the spec's row names the tests that still fail. When the project has
  `AIDE_TEST_FILES_CMD`, every red file is run once more alone before the verdict. A test is described as possibly
  unstable only when that check passes; otherwise the row makes no claim about the cause. The test output is behind
  the (?).
- **Implement tests not started:** the server or service the tests need could not start, so no test ran, and no AI
  turn is spent on it. The row names the cause:
  - a port in use, and the spec or process holding it
  - a server that did not answer in time, or one that stopped
  - Docker not running on the machine that runs the board
  - nothing answering on a port the tests connect to on that machine

  Put that right, then press Implement again.
- **Merge red:** an amber message, not a red one — the change was built and merged locally, and what is missing is
  a green suite. The row names the failing tests. The same tests failing on both runs, and passing on main alone, is
  the merge breaking them: make them pass on the branch, then Archive. Different tests on the two runs point to
  unstable tests or a busy machine, and the row says so: press Archive again when the machine is quieter.
- **The next implement after a merge red on the merge:** when the merge broke the tests (the same tests on both
  runs, or tests that fail on the merge and not on main), the next implement of the spec is told which tests failed,
  with each test's file and error, and that it is to make them pass on the branch. A later red merging replaces the
  list; a green merge, an archive or a close of the spec removes it. After any other red merging the implement is
  told nothing about it.
- **Red on main as well:** the merge ran the same tests on the default branch without the spec, and they were red
  there too. The failure is main's; nothing about the spec needs changing. Press Archive again once main is green.

A merge whose first test run was red and whose second was green adds no notice to the archived row. The job
keeps the first run's failing lines, and the test output stays in the log.

Acceptance criteria are a separate thing from the tests: those are the boxes you tick on the Status tab or under the
row, usually after trying the change on a [test server](test-server.md).

---

## Looking at the pages

A test may not pin how a page looks, and the review reads the diff, so neither sees the page. In Aide's own
repository an implement that changes a page therefore looks at it before the step ends. Only a repository that has
`dashboard/scripts/look-at-pages.ts` is asked to; every other project is left as it is.

- **When:** the spec's branch, compared with the default branch, changes a file under `dashboard/src/render/` or a
  stylesheet (`.css`). A branch that changes neither takes no screenshots.
- **How:** the session writes a scene, the spec, queue and settings data that brings the changed part onto the page,
  with a very long title or name and an empty list where the part shows them, and runs `bun dashboard/scripts/look-at-pages.ts --scene <scene.json> --out <folder> <path>...`. The script
  serves this checkout's own code, what `make serve-local` serves, on throwaway data with no runner. It does not run
  `make serve-local` itself, because that board uses the live board's queue in `~/.aide/dashboard/`. It takes each
  path at 1440 px and at 390 px wide, as `<NN>-<slug>-<width>.png`. The live spec's folder is always
  `81-queue-and-runner`; the scene's fields are listed at the top of the script.
- **What the session does:** it looks at every picture against the spec's description and
  [the design system](design-system.md), fixes what is wrong, and takes them again. The folder keeps the last round.
- **Where they are kept:** the runner names the folder in the prompt, `<job id>.<step>.screenshots` beside the step's
  run log, and empties it before the turn. After the turn it logs `screenshots: <n> of the changed pages, kept with
  the step's logs`. The review is given the folder beside the diff and reports what looks wrong as a defect. The
  step's Log tab links each picture.
- **When it cannot:** the script writes one sentence saying why to `not-taken.txt` in the folder and exits 1. The
  runner logs it as an error line, `the changed pages were not looked at: <why>`, and the step goes on as it would
  without screenshots.

---

## Aide's own suite

For whoever changes Aide itself.

- `make test` under `dashboard/` type-checks first, then deals the test files out over several bun processes
  (`scripts/run-tests.sh`). A process stopped by a signal with no failing test is run once more, and a file with a
  failing test is run once more on its own; only a second failure turns the suite red. The output keeps the first
  attempt's lines as well as the retry's, marked `[first attempt]`.
- The root's pytest suite runs through `scripts/test-python` in Aide's test command, which runs the failing tests
  once more on their own (`--lf`) in the same way. A test that lost to a busy host then costs seconds, and the
  merge runs the whole command a second time only for a failure that held twice.
- Every `bun test` process and every pytest process works in a temp directory of its own, removed when it ends, so
  a test that forgets its directory leaves nothing in the machine's shared one.
- Both suites start from the same environment wherever they run: in a session, in a step or in the merge. They drop
  every inherited `AIDE_*`, `CLAUDE*` and `GIT_*` variable, and replace mise's shims on PATH with the directories
  they point to, so a suite that is green in a session is green on the board too (`core/tests/same_env.py`,
  `test/helpers/preload/same-env.ts`).
- `test/round/run` starts a throwaway board from the round's own sample specs. It stays out of `make test`
  (`make test-slow` runs it), and a new round removes earlier rounds' directories that no running board uses.
