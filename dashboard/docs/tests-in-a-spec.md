# Tests in a spec

## Table of contents

- [When the tests run](#when-the-tests-run)
- [Which tests run](#which-tests-run)
- [What the AI is told about tests](#what-the-ai-is-told-about-tests)
- [What you see on the board](#what-you-see-on-the-board)
- [Looking at the pages](#looking-at-the-pages)
- [Aide's own suite](#aides-own-suite)

---

This page tells when the board runs a project's tests, who runs them, and what occurs when they fail.
The same rules apply to every project on the board. The last section is about Aide's own suite.


## When the tests run

Each step has two parts. The AI does the work. The runner starts the AI and checks the result. Both can run tests.

| Step            | The AI runs                                                                          | The runner runs                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| create, analyze | no tests                                                                             | no tests                                                                                                                                          |
| implement       | the test files that it wrote, and the tests for the files that it changed            | the changed-code tests, after the AI ends. Without a selector, the full suite                                                                     |
| archive         | only the tests for the files that it changed to resolve a merge conflict             | the changed-code tests once, in the merge, on the exact code that the default branch will get. Not when implement passed on that exact code       |
| close, reopen   | no tests                                                                             | no tests                                                                                                                                          |

The AI never runs the full suite.

When the tests fail:

- **In implement:** the runner sends the failing tests back to the same AI. The AI fixes them, and the runner runs
  the tests again. This occurs at most two times, within the step's time limit. If the tests still fail, the step
  fails. The board then offers Implement again.
- **In archive:** if the merge broke tests that pass on main, the AI gets at most two repairs on the source branch.
  The runner merges each repair again with the current main and tests it again. Other failures stop the job.

The step's time limit counts only the AI's turns, not the test runs. Each test run has its own limit: one hour, or
the value of `AIDE_TEST_RUN_LIMIT_SEC`. At that limit, the runner stops the test run. The step then ends, and the
runner commits the work so far. [Branches and merging](landing.md) describes the merge in full.

---

## Which tests run

If a project sets `AIDE_TEST_CHANGED_CMD`, Implement, Merge and Archive use that command. They give the default
branch as its last argument. Merge and Archive run it on the merged result, before they update the default branch.
If the command cannot safely classify a change, it must run the full suite. If a project does not set
`AIDE_TEST_CHANGED_CMD`, every step uses `AIDE_TEST_CMD`. If a change has only Markdown files, the runner runs
`scripts/check-docs`, if the project has it.

Aide's own selector works like this:

- A change only under `dashboard/` runs the dashboard tests and the Python cross-language checks.
- A change to `core/`, or a change that the selector cannot classify, runs the full suite.
- Every night, a scheduled job runs the full suite on main (`docs/prompts/run-full-test-suite.md`). It finds the
  failures that a selection misses.

Only a full run can tick the spec's "Run the full test suite" row.

If a merge test fails and you press Implement again, that implement runs the full suite, so it includes the tests
that failed before.

Merge and Archive repair a failure only when all of these conditions are true:

- The failure names its tests.
- The merge caused the failure.
- The tests pass on main alone.

The repair session uses the job's Implement model and provider. A standalone Merge uses their current defaults. The
session gets the tested commit and the full test output. The runner then runs the failed files itself, with
`AIDE_TEST_FILES_CMD`. These conditions stop the merge:

- the project has no file command
- a timeout
- a provider failure
- an unknown failure
- the tests fail on main

The runner saves at most two repairs to the source branch, without force. After each repair, it merges again and
runs the tests again. Cancel also stops a repair. The runner keeps each repair transcript beside the job's stream, as
a `.repair.jsonl` file.

The board tells each test run how many workers it can use, in `AIDE_TEST_WORKERS`. The number is the host's cores
divided by the live test recorders at that time. The board rounds it down, to a minimum of one. Implement, Merge and
Archive register their tests with `aide-record-test-run`, beside the board's queue mirror. They take their share when
the tests start. AI turns and lock waits do not count. The board removes finished recorders and ignores dead
processes. A test process that already runs keeps its worker count.

Aide's own suites use this number. pytest starts that many workers. The dashboard's `scripts/run-tests.sh` starts
that many test processes. A project's own test command can read `AIDE_TEST_WORKERS` too. Outside the board, the
variable has no value. Then pytest starts one worker per core, and `run-tests.sh` keeps two cores free.

The test run of a Merge or Archive starts under `nice -n 10`. The board and the tests share the machine, so the
board answers the pages first, and the tests get the remaining time.

If a project has no `AIDE_TEST_CMD`, no tests run, and the run passes. The project's page says that it has no test
command.

---

## What the AI is told about tests

The AI follows the rules in `core/rules/testing.md`. Aide installs these rules for each AI tool that it supports. The
AI reads them in every project. The main rules:

- Each change includes its test. A bug fix includes a test for that bug. The AI reverts the fix once, to see
  that exactly that test fails.
- A test proves a rule, not how a page looks. Each rule has its test in one place. No unit or browser test checks
  the layout. No test checks the exact words of a text. One language is enough to test a translated word.
- When a change replaces a behaviour, it also deletes the tests for the old behaviour.
- If the full suite fails, the AI fixes one file at a time and runs only that file. When all files pass, it runs the
  full suite again, once. A test can fail in the full run and pass alone. The cause is then the load on the
  machine, not a fault in the test.
- In implement, the AI runs the tests that it wrote and the tests for its change. It never runs the full suite. The
  runner runs the project's tests once on the result. Only a full run that passes ticks the spec's "Run the full
  test suite" row.

The implement step adds its own rules. Each acceptance criterion gets at least one test, with the criterion's AC-id
in the test name. If an existing test already proves a criterion, the AI writes no new test. It adds the AC-id to the
name of the existing test.

---

## What you see on the board

- **While the tests run:** when the runner runs the tests, after implement and in the merge, the step's Log shows
  the progress live. Each line starts with `tests:`. The Log shows:
  - the command that started
  - pytest's percentage at each 10%, and its summary
  - each worker of a split suite when it ends, and the total

  The runner keeps the full output beside the step's run log, as `<job id>.<step>.tests.log`. When the AI runs tests
  itself, the Log shows them only after they end.
- **Implement tests fail:** the step fails, and the spec's row names the tests that still fail. If the project has
  `AIDE_TEST_FILES_CMD`, the runner runs each failed file again, alone, before it decides. The row calls a test
  possibly unstable only when that second run passes. In all other cases, the row says nothing about the cause. The
  (?) shows the test output.
- **Implement tests did not start:** the tests need a server or service, and it did not start. No test ran, and the
  AI used no turn on it. The row names the cause:
  - a port that is in use, and the spec or process that holds it
  - a server that did not answer in time, or that stopped
  - Docker does not run on the board's machine
  - nothing answers on a port that the tests connect to on that machine

  Correct the cause, then press Implement again.
- **Merge tests fail:** the message is amber, not red. The runner built and merged the change locally, but the
  suite did not pass. The row names the failing tests. If the same tests fail on both runs and pass on main alone,
  the merge broke them. Make them pass on the branch, then press Archive. If different tests fail on the two runs,
  the tests are unstable or the machine is busy. The row then says so. Press Archive again when the machine is less
  busy.
- **The next implement after the merge broke tests:** the merge broke tests in two cases. The same tests fail on
  both runs, or tests fail on the merge but not on main. The next implement of the spec then gets a list of the failed
  tests, with the file and the error of each test. It must make them pass on the branch. A later failed merge
  replaces the list. A merge that passes, an archive or a close of the spec removes it. After other merge failures,
  the implement gets no list.
- **Tests fail on main too:** the merge ran the same tests on the default branch without the spec, and they failed
  there too. The fault is in main, and the spec needs no change. Press Archive again when main passes.

If the first test run of a merge fails and the second passes, the archived row shows no notice. The job keeps the
failing lines of the first run, and the log keeps the test output.

Acceptance criteria are not tests. They are the boxes that you tick on the Status tab or under the row. Usually you
tick them after you try the change on a [test server](test-server.md).

---

## Looking at the pages

Tests must not check how a page looks, and the review reads only the diff, so neither of them sees the page. For
this reason, in Aide's own repository, an implement that changes a page looks at it before the step ends. Only a
repository with `dashboard/scripts/look-at-pages.ts` does this. Other projects do not change.

- **When:** the spec's branch changes a file under `dashboard/src/render/` or a stylesheet (`.css`), compared with
  the default branch. If the branch changes neither, the session takes no screenshots.
- **How:** the session writes a scene: the spec, queue and settings data that shows the changed part on the page.
  The scene uses a very long title or name, and an empty list where the part shows a list. Then the session runs
  `bun dashboard/scripts/look-at-pages.ts --scene <scene.json> --out <folder> <path>...`. The script serves this
  checkout's own code, the same code as `make serve-local`, on temporary data and with no runner. It does not run
  `make serve-local`, because that board uses the live board's queue in `~/.aide/dashboard/`. The script takes a
  screenshot of each path at 1440 px and at 390 px wide, named `<NN>-<slug>-<width>.png`. The live spec's folder is
  always `81-queue-and-runner`. The top of the script lists the scene's fields.
- **What the session does:** the session compares each screenshot with the spec's description and
  [the design system](design-system.md). It corrects the errors and takes the screenshots again. The folder keeps
  the last round.
- **Where the runner keeps them:** the runner gives the folder name in the prompt: `<job id>.<step>.screenshots`,
  beside the step's run log. It empties the folder before the turn. After the turn, it writes
  `screenshots: <n> of the changed pages, kept with the step's logs` to the log. The review gets the folder with the
  diff, and reports a visual error as a defect. The step's Log tab links each screenshot.
- **When the session cannot take them:** the script writes one sentence about the cause to `not-taken.txt` in the
  folder, and exits with 1. The runner logs it as an error line: `the changed pages were not looked at: <why>`. The
  step then continues as it does without screenshots.

---

## Aide's own suite

For people who change Aide itself.

- `make test` under `dashboard/` first checks the types. Then it divides the test files among several bun processes
  (`scripts/run-tests.sh`). If a signal stops a process and no test failed, the script runs that process again,
  once. If a file has a failing test, the script runs that file again alone, once. The suite fails only if the
  second attempt also fails. The output keeps the lines of both attempts, and marks the first ones
  `[first attempt]`.
- Aide's test command runs the root's pytest suite through `scripts/test-python`. That script also runs the failed
  tests again alone, once (`--lf`). A test that failed because the host was busy costs only seconds. The
  merge runs the full command a second time only when a failure occurs on both attempts.
- Each `bun test` process and each pytest process uses its own temporary directory, and removes it at the end, so
  a test that forgets its directory leaves nothing in the machine's shared temporary directory.
- Both suites start with the same environment everywhere: in a session, in a step and in the merge. They remove all
  inherited `AIDE_*`, `CLAUDE*` and `GIT_*` variables. They also replace mise's shims on PATH with the directories
  that the shims point to, so a suite that passes in a session also passes on the board
  (`core/tests/same_env.py`, `test/helpers/preload/same-env.ts`).
- `test/round/run` starts a temporary board with the round's own sample specs. `make test` does not run it;
  `make test-slow` does. A new round removes the directories of earlier rounds that no running board uses.
